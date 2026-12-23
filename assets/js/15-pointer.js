"use strict";
/* ===== Pointer: drag a page, click a margin, tap an ayah ===== */
let pd=null;
const spineX=()=>{const r=stage.getBoundingClientRect();return r.left+r.width/2+(G.single?G.W/2*cam.z:0)};
stage.addEventListener('pointerdown',e=>{
  if(e.button||e.target.closest('.sidebtn,.welcome'))return;
  if(!open){if(!busy){spinId++;pd={cover:true,x:e.clientX,y:e.clientY,yaw,pitch,on:!!e.target.closest('.book')}}return}
  const rib=e.target.closest('.ribbon');if(rib){pd={rib:+rib.dataset.rib};return}
  const u=G.W*cam.z,x=(e.clientX-spineX())/u,r=stage.getBoundingClientRect();if(!$('#pop').hidden){hidePop();pd=null;return}
  if(busy)return;pd={x:e.clientX,y:e.clientY,x0:x,off:Math.abs(x)>1.05||(G.single&&x>.05),y0:(e.clientY-r.top)/r.height-.5,v:e.target.closest('.slot [data-v]'),id:e.pointerId,ly:e.clientY,lt:e.timeStamp,vy:0,side:x<0?'l':'r'};glide=0;
});
let glide=0,pan=0;
function inertia(side){cancelAnimationFrame(pan);let l=performance.now();const f=n=>{const d=n-l;l=n;if(Math.abs(glide)<.02||!open)return;if(!scrollBy_(-glide*d,side))return;glide*=Math.pow(.996,d);pan=requestAnimationFrame(f)};pan=requestAnimationFrame(f)}
addEventListener('pointermove',e=>{
  if(!open){if(pd&&pd.cover&&!busy){const dx=e.clientX-pd.x,dy=e.clientY-pd.y;if(pd.moved||Math.hypot(dx,dy)>6){pd.moved=true;tiltX=tiltY=0;yaw=pd.yaw+dx*.5;pitch=Math.max(-34,Math.min(30,pd.pitch-dy*.25));setCover(0,1)}return}
    if(!busy&&e.pointerType==='mouse'&&!calm.matches&&!$(PANEL_ON)){tiltX=-(e.clientX/innerWidth-.5)*10;tiltY=(e.clientY/innerHeight-.5)*-6;setCover(0,1)}return}
  if(!pd){peek(e);return}
  if(pd.x===undefined||pd.cover||pd.off)return;const dx=e.clientX-pd.x,dy=e.clientY-pd.y;
  if(!pd.drag&&!pd.pan){if(Math.hypot(dx,dy)<7)return;
    if(Math.abs(dy)>Math.abs(dx)*1.15){pd.pan=true;stage.setPointerCapture?.(pd.id)}
    else{const dir=dx>0?1:-1;if(!G.single&&((dir>0&&pd.x0>0)||(dir<0&&pd.x0<0))){pd=null;return}
      if(calm.matches){pd=null;flip(dir);return}
      const h=Turn.list().find(t=>t.peek);let t;if(h&&h.dir===dir){t=h;t.peek=false}else{if(Turn.busy())Turn.finish();const to=step(dir);if(!to){pd=null;closeBook(dir>0);return}t=Turn.start(dir,to)}
      t.mode='drag';t.goal=t.T;t.cg=t.c;pd.drag=dir;pd.t=t;try{stage.setPointerCapture(pd.id)}catch(_){}}}
  if(pd.pan){const d=e.clientY-pd.ly,dt=Math.max(1,e.timeStamp-pd.lt);pd.vy=pd.vy*.6+d/dt*.4;pd.ly=e.clientY;pd.lt=e.timeStamp;scrollBy_(-d,pd.side);return}
  const x=(e.clientX-spineX())/(G.W*cam.z),q=pd.drag>0?-1+(x-pd.x0)*2/Math.max(.6,(G.single?.12:1)-pd.x0):1+(x-pd.x0)*2/Math.max(.6,1+pd.x0),c=Math.max(-1,Math.min(1,q));
  pd.t.goal=Paper?Paper.solve(c,pd.drag):(pd.drag>0?(1+c)/2:(1-c)/2);pd.t.cg=Math.max(-.24,Math.min(.24,pd.y0*.34+dy/G.vh*.3)); // the corner that is held leads the turn
});
function up(e){
  const p=pd;pd=null;if(!p)return;
  if(p.cover){if(p.moved){const k=Math.round((yaw-FACE)/360),back=showingBack();spinTo(back?REAR+360*Math.floor((yaw-FACE)/360):FACE+360*k,900)}else if(p.on&&e.type!=='pointercancel'){if(showingBack())turnBook();else resume()}return}
  if(p.rib){toggleMark(p.rib);return}
  if(p.pan){if(e.timeStamp-p.lt<70){glide=p.vy;inertia(p.side)}return}
  if(p.drag){const t=p.t;if(t.T+t.V*.16>.46){Turn.commit(t,1000);remember()}else Turn.cancel(t);return}
  if(e.type==='pointercancel')return;
  if(p.off){if(G.single)return;return flip(p.x0<0?1:-1)}
  const edge=G.single?.13:.085,left=G.single?p.x0<-1+edge:p.x0<-1+edge,right=G.single?p.x0>-edge:p.x0>1-edge; // the outer edges always turn the page
  if(left)return flip(1);if(right)return flip(-1);
  if(p.v){popover(+p.v.dataset.v,e.clientX,e.clientY);return}
  if(G.single)flip(p.x0<-.5?1:-1);else flip(p.x0<0?1:-1);
}
addEventListener('pointerup',up);addEventListener('pointercancel',up);
function peek(e){ // the corner lifts when the mouse nears the outer edge
  if(e.pointerType!=='mouse'||G.single||calm.matches||busy)return;
  const x=(e.clientX-spineX())/(G.W*cam.z),r=stage.getBoundingClientRect(),h=Turn.list().find(t=>t.peek),on=Math.abs(x)<=1.01&&Math.abs(x)>.925&&e.clientY>r.top&&e.clientY<r.bottom&&!e.target.closest('.ribbon,.top,.dock,.panel,.pop,.sidebtn'),dir=x<0?1:-1;
  if(h){if(on&&h.dir===dir){h.cg=((e.clientY-r.top)/r.height-.5)*.2}else{h.peek=false;Turn.cancel(h,420)}return}
  if(on&&!Turn.busy()){const to=step(dir);if(!to)return;const t=Turn.start(dir,to);t.peek=true;t.mode='drag';t.goal=.075;t.cg=((e.clientY-r.top)/r.height-.5)*.2}
}
let wh=0,wt=0;stage.addEventListener('wheel',e=>{if(!open||busy||e.ctrlKey)return;const k=e.deltaMode===1?18:1,dx=e.deltaX*k,dy=e.deltaY*k,n=Date.now();
  if(Math.abs(dx)>Math.abs(dy)*1.2){if(n-wh>520&&Math.abs(dx)>16){wh=n;flip(dx<0?1:-1)}return}
  if(scrollBy_(dy,e.clientX<spineX()?'l':'r')){wt=n;return}
  if(n-wt<260){wt=n;return} // reached the end of the sheet: pause before the next push turns it
  if(n-wh>600&&Math.abs(dy)>12){wh=n;flip(dy>0?1:-1)}},{passive:true});
