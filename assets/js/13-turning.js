"use strict";
/* ===== Turning ===== */
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const ease=x=>x<.5?2*x*x*(1.6-1.2*x):1-Math.pow(1-x,2)*2*(1.6-1.2*(1-x));
/* Left pages carry even numbers and right pages odd ones, as printed */
const spreadFrom=p=>G.single?{r:null,l:p}:p.m===0?{r:null,l:FRONT}:p.m>NP?{r:END,l:null}:p.m%2?{r:p,l:at(p.m+1)}:{r:at(p.m-1),l:p};
function stepFrom(sp,dir){ // spread reached by one turn, or null
  if(G.single){const m=sp.l.m+dir;return m<0||m>NP+1?null:{r:null,l:at(m)}}
  if(dir>0)return sp.l?spreadFrom(at(sp.l.m+1)):null;
  return !sp.r?null:spreadFrom(at(sp.r.m-1));
}
const step=dir=>stepFrom(cur,dir);
const Turn=(()=>{
  let L=[],raf=0,last=0;const api={dirty:false};
  // smooth path from any position and speed to rest: no jump in position or speed
  const plan=(t,to,ms)=>{const d=Math.abs(to-t.T);t.mode='go';t.p0=t.T;t.v0=t.V||0;t.end=to;t.D=Math.max(.24,ms/1000*(.35+.65*Math.sqrt(d)));if(t.v0*(to-t.T)>0)t.D=Math.min(t.D,2.1*d/Math.abs(t.v0)+.12);t.t=0};
  const path=t=>{const s=Math.min(1,t.t/t.D),D=t.D,a=t.p0,v=t.v0*D,b=t.end,s3=s*s*s,s4=s3*s,s5=s4*s,h=10*s3-15*s4+6*s5,q=s-6*s3+8*s4-3*s5;t.T=a+(b-a)*h+v*q;t.V=((b-a)*(30*s*s-60*s3+30*s4)+v*(1-18*s*s+32*s3-15*s4))/D;return s>=1};
  function paintL(){L.forEach((t,i)=>{const n=L.length;t.lift=(t.dir>0?(t.T<.5?n-i:i+1):(t.T<.5?n-i:i+1))*.35;t.o=G.single?Math.max(0,Math.min(1,(t.dir>0?1-t.T:t.T)*7)):1});if(Paper)Paper.render(L);else L.forEach(t=>t.dom.set(t.dir>0?t.T:1-t.T))}
  function base(){ // still pages under the moving sheets
    const a=L[0],z=L[L.length-1];if(!a)return;if(a.dir>0){put('l',z.to.l);if(!G.single)put('r',a.from.r)}else{put('l',a.from.l);if(!G.single)put('r',z.to.r)}}
  function put(k,p){const id=ver+'|'+(p?p.m:'e');if(B[k].dataset.id===id)return;slotSet(k,p);B[k].dataset.id=id}
  function add(dir,from,to,blankF,blankB){const f=dir>0?from.l:to.l,b=G.single?'blank':dir>0?to.r:from.r,t={dir,from,to,T:0,V:0,c:-.10,mode:'hold'};
    if(Paper){t.front=Paper.get(blankF?'blank':f,'L',!blankF&&f&&dir>0?sc.l:0);Paper.held.add(t.front);t.back=Paper.get(blankB?'blank':b,'R',!blankB&&dir<0&&!G.single?sc.r:0);Paper.held.add(t.back)}
    else t.dom=new Leaf(pageEl(blankF?'blank':f,'L',dir>0?sc.l:0),pageEl(blankB?'blank':b,'R'),dir);
    L.push(t);return t}
  function land(t,done){ // a sheet has come to rest
    const i=L.indexOf(t);if(i<0)return;L.splice(i,1);if(Paper){Paper.held.delete(t.front);Paper.held.delete(t.back)}else t.dom.remove();
    if(!L.length){show(cur);if(Paper)Paper.show(false);prefetch()}else base();t.done&&t.done(done)}
  let slow=0;
  function frame(now){raf=0;const ms=now-last;if(Paper&&ms<1500){slow=ms>90?slow+3:ms>30?slow+1:Math.max(0,slow-1);if(slow>5){Paper.slow();slow=0}}const dt=Math.min(.4,Math.max(0,(now-last)/1000));last=now;
    for(const t of [...L]){if(t.mode==='go'){t.t+=dt*(t.rush||1);if(path(t)){t.T=t.end;land(t,t.end===1)}}
      else if(t.mode==='drag'){const w=30,q=Math.min(dt,.1),n=Math.max(1,Math.ceil(q/.004)),h=q/n;for(let i=0;i<n;i++){t.V+=(w*w*(t.goal-t.T)-2*w*t.V)*h;t.T+=t.V*h}if(t.T<0){t.T=0;t.V=Math.max(0,t.V)}if(t.T>1){t.T=1;t.V=Math.min(0,t.V)}t.c+=(t.cg-t.c)*Math.min(1,dt*12);if(!t.peek)Sound.hold(t.V)}
      else if(t.mode==='wait'){t.wait-=dt;if(t.wait<=0){plan(t,1,t.ms);t.t=-t.wait}}}
    if(L.length){paintL();raf=requestAnimationFrame(frame)}}
  function go(){if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
  function reveal0(){if(Paper){paintL();Paper.show(true)}else paintL();base();go()} // draw the moving sheet first, then change what lies beneath it
  Object.assign(api,{list:()=>L,busy:()=>L.length>0,plan,go,
    start(dir,to){hidePop();const t=add(dir,cur,to);reveal0();return t},
    commit(t,ms=1150){const from=t.T;cur=t.to;sc.l=sc.r=0;status();plan(t,1,ms);Sound.turn(t.D/(t.rush||1),from);camFor(cur,Math.min(900,ms));go()},
    cancel(t,ms=620){Sound.hold(0);plan(t,0,ms);t.done=()=>{};go()},
    many(dir,to,n,o={}){return new Promise(res=>{hidePop();Sound.turn(n>1?1.5:1,0,n>1?'riffle':undefined);const from=cur;for(let i=0;i<n;i++){const t=add(dir,from,to,dir>0?i>0:i<n-1,dir>0?i<n-1:i>0);t.mode='wait';t.wait=i*(o.gap||.07);t.ms=o.ms||860;t.V=o.v||0}L[L.length-1].done=()=>{};reveal0();cur=to;sc.l=sc.r=0;if(!o.still){status();camFor(cur,860)}let k=n;L.forEach(t=>t.done=()=>{if(!--k)res()})})},
    finish(){for(const t of [...L]){t.T=t.end??0;if(t.mode==='hold'||t.mode==='drag')t.T=0;land(t,t.T===1)}if(L.length===0&&raf){cancelAnimationFrame(raf);raf=0}}});
  return api;
})();
/* pictures of the neighbouring pages are made in idle time, so a turn starts at once */
let pf=0;function prefetch(){if(!Paper)return;clearTimeout(pf);const v=ver,jobs=[];const sp=cur,nx=step(1),pv=step(-1),want=[[sp.l,'L',sc.l]];if(!G.single)want.push([sp.r,'R',sc.r]);else want.push(['blank','R',0]);if(nx)want.push(G.single?[nx.l,'L',0]:[nx.r,'R',0]);if(pv)want.push([pv.l,'L',0]);if(nx&&!G.single){want.push([nx.l,'L',0]);const n2=stepFrom(nx,1);if(n2)want.push([n2.r,'R',0])}
  const idle=window.requestIdleCallback||(f=>setTimeout(f,30));const run=()=>{if(!Paper||v!==ver||!open||sp!==cur)return;if(Turn.busy())return;const j=want.shift();if(!j)return;if(!Paper.has(...j))Paper.get(...j);idle(run,{timeout:400})};pf=setTimeout(()=>idle(run,{timeout:300}),60)}
function prime(){if(!Paper||open)return;clearTimeout(pf);const v=ver,to=spreadFrom(posOf(S.last||1)),jobs=[()=>painted,()=>show(spreadFrom(FRONT)),()=>Paper.get(FRONT,'L',0),()=>Paper.get('blank','R',0),()=>Paper.get('blank','L',0),()=>wantZ(to)];if(to.r)jobs.push(()=>Paper.get(to.r,'R',0));jobs.push(()=>Sound.ready());
  const idle=window.requestIdleCallback||(f=>setTimeout(f,30)),run=()=>{if(!Paper||v!==ver||open||busy)return;const j=jobs.shift();if(j)Promise.resolve(j()).then(()=>idle(run,{timeout:500}))};pf=setTimeout(()=>idle(run,{timeout:300}),80)}
function flip(dir){
  if(!open||busy)return;if(S.cur){S.cur=null;mark(document)}const L=Turn.list(),held=L.find(t=>t.mode==='drag'||t.mode==='hold');
  if(held){if(held.peek&&held.dir===dir){held.peek=false;return Turn.commit(held)}Turn.finish()}
  if(L.length&&L[0].dir!==dir)Turn.finish();
  if(L.length>=4){L.forEach(t=>t.rush=1.8);return}
  if(L.length)L.forEach(t=>t.rush=1.35);
  const to=step(dir);if(!to){Turn.finish();return closeBook(dir>0)} // past the last page the book closes on its back cover
  if(calm.matches){Sound.turn();show(to);sc.l=sc.r=0;camFor(to,0);remember();return}
  const t=Turn.start(dir,to);Turn.commit(t);remember();
}
async function goTo(p,flash){ // jump anywhere, riffling several leaves when it is far
  if(!open)await openBook(p);
  else{const to=spreadFrom(p);if(!(eq(cur.l,to.l)&&eq(cur.r,to.r))){Turn.finish();if(busy)return;
    const dir=(to.r||to.l).m>(cur.r||cur.l).m?1:-1,dist=Math.abs((to.r||to.l).m-(cur.r||cur.l).m);
    if(calm.matches){show(to);camFor(to,0)}else{busy=true;await Turn.many(dir,to,dist>60?5:dist>8?4:dist>2?2:1);busy=false}
    remember()}}
  if(flash){mark(document);reveal(flash);$$(`.slot [data-v="${flash}"]`).forEach(e=>{e.classList.remove('flash');void e.offsetWidth;e.classList.add('flash')})}
}
function tween(ms,fn,e=ease){return new Promise(r=>{if(calm.matches||!ms){fn(1);return r()}const t0=performance.now();(function f(n){const x=Math.min(1,Math.max(0,((n||t0)-t0)/ms));if(x<1)requestAnimationFrame(f);fn(e(x));if(x===1)r()})()})}
/* Opening and closing are each one movement: the cover, the leaves and the body of the book share a single clock.
   Nothing waits for sound, and a tap during the movement is remembered and carried out as soon as it ends. */
const OPEN_MS=900,CLOSE_MS=820,swing=x=>{x=Math.pow(x,.8);return x*x*(3-2*x)},lin=x=>x,part=(x,a,b)=>Math.min(1,Math.max(0,(x-a)/(b-a)));
let pending=null;const settle=()=>{const f=pending;pending=null;busy=false;if(f)f()};
const leaves=m=>m<3?1:G.single?2:m<20?2:3,same=(a,b)=>eq(a.l,b.l)&&eq(a.r,b.r);
async function openBook(p){
  if(busy){if(!open)pending=()=>openBook(p);return}if(open)return;
  busy=true;spinId++;Sound.bismillah(); // starts with the same tap and plays on by itself
  const to=spreadFrom(p||FRONT),front=spreadFrom(FRONT);let y0=yaw+tiltX,x0=pitch+tiltY;y0-=360*Math.round(y0/360);
  const back=Math.abs(y0)>95,y1=back?(y0>0?360:-360):0,ms=OPEN_MS+(back?380:0);tiltX=tiltY=0;yaw=FACE;pitch=x0;
  $('#welcome').style.opacity=0;app.classList.remove('closed');sc.l=sc.r=0;show(front);cam.id=(cam.id||0)+1;cam.goal=null;cam.z=wantZ(to);cam.y=limY(cam.z);
  let turned=same(to,front),turning=null;const n=leaves((to.r||to.l).m);
  await tween(ms,x=>{const c=swing(back?part(x,.3,1):x);bodyY=y0+(y1-y0)*(back?swing(part(x,0,.82)):c);setCover(c);
    if(!turned&&c>.44&&c<1){turned=true;if(!calm.matches&&(!Paper||art.frame&&art.frame2&&art.plain))turning=Turn.many(1,to,n,{ms:700,gap:.05,still:true,v:1})}},lin); // the leaves follow once the cover has passed upright
  bodyY=null;pitch=0;open=true;setCover(1,0);$('#welcome').hidden=true;if(!same(cur,to))show(to);status();applyCam();settle();remember();
  if(turning)await turning;if(open)prefetch();
}
async function closeBook(back){
  if(busy){if(open||app.classList.contains('closed')===false)pending=()=>closeBook(back);return}if(!open)return;
  Turn.finish();busy=true;Audio_.pause();Sound.stopBis();closePanels();hidePop();cancelAnimationFrame(pan);glide=0;cam.id=(cam.id||0)+1;cam.goal=null;
  const front=spreadFrom(FRONT),y1=back?REAR:FACE;let moving=!calm.matches&&!back&&!same(cur,front);
  if(moving)Turn.many(-1,front,leaves(here().m),{ms:480,gap:.035,still:true,v:1.6}); // leaves fall back first and the cover follows them
  open=false;yaw=y1;pitch=0;app.classList.add('closed');const lead=moving?.14:0;
  await tween(CLOSE_MS+(moving?90:0)+(back?380:0),x=>{const c=swing(part(x,lead,back?.8:1));if(moving&&c>.47){moving=false;Turn.finish()}bodyY=y1*(back?swing(x):c);setCover(1-c)},lin);
  bodyY=null;Turn.finish();setCover(0,1);coverLabel();settle();if(!open&&!busy)welcome();
}
function welcome(){prime();coverLabel();const w=$('#welcome');w.hidden=false;w.style.opacity=1;const l=S.last;
  $('#openBtn').innerHTML=l>1?`Continue reading<small>${SUR[V[l].s-1].name} ${V[l].s}:${V[l].a}, page ${V[l].page}</small>`:'Open the Quran';
  $('#startBtn').hidden=!(l>1)}
