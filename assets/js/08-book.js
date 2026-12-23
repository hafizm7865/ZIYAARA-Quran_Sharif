"use strict";
/* ===== Book body ===== */
const B={};
function build(){
  book.replaceChildren();const {W,H,single}=G,mk=(c,st)=>{const d=document.createElement('div');d.className=c;Object.assign(d.style,st);book.append(d);return d},px=v=>v+'px';
  const ox=single?7:19,oy=single?7:11,co=single?6:8;
  B.ground=mk('ground',{left:px(-W-ox),top:px(-H/2+26),width:px((single?1:2)*W+ox*2),height:px(H+10),transform:'translateZ(-40px)'});
  B.bl=mk('board',{left:px(-W-ox),top:px(-H/2-oy),width:px(W+ox+(single?4:0)),height:px(H+oy*2),transform:'translateZ(-3px)'});
  B.br=mk('board',{left:0,top:px(-H/2-oy),width:px(W+ox),height:px(H+oy*2),transform:'translateZ(-3px)'});
  B.sl=mk('stack',{top:px(-H/2+1),height:px(H+2),transform:'translateZ(-2px)'});B.sr=mk('stack',{top:px(-H/2+1),height:px(H+2),transform:'translateZ(-2px)'});
  B.l=mk('slot l',{left:px(-W),top:px(-H/2),width:px(W),height:px(H)});B.r=mk('slot r',{left:0,top:px(-H/2),width:px(W),height:px(H)});
  // closed book: page block with gilded edges, two boards with real thickness, a rounded spine and a ribbon
  const D=single?34:54,CW=W+co,CH=H+co*2,cl=px(-W-co),ct=px(-H/2-co);B.D=D;B.shut=[];const sh=(c,st)=>{const e=mk(c,st);B.shut.push(e);return e};
  sh('edge',{left:px(-W-D/2),top:px(-H/2),width:px(D),height:px(H),transform:`translateZ(${-D/2}px) rotateY(-90deg)`});
  sh('edge h',{left:px(-W),top:px(H/2-D/2),width:px(W),height:px(D),transform:`translateZ(${-D/2}px) rotateX(-90deg)`});
  sh('edge h',{left:px(-W),top:px(-H/2-D/2),width:px(W),height:px(D),transform:`translateZ(${-D/2}px) rotateX(90deg)`});
  sh('marker',{left:px(-W*.3),top:px(H/2-6),width:px(single?9:12),height:px(single?46:62),transform:`translateZ(${-D*.45}px)`});
  for(const z of [1,2.5,4])sh('bd',{left:cl,top:ct,width:px(CW),height:px(CH),transform:`translateZ(${-D-z}px)`});
  sh('backart',{left:cl,top:ct,width:px(CW),height:px(CH),transform:`translateZ(${-D-5}px) rotateY(180deg)`});
  const Dt=D+10,K=6,pt=k=>[(single?5:8)*Math.sin(Math.PI*k/K),5-Dt*k/K]; // spine: six facets of a shallow curve
  for(let k=0;k<K;k++){const [x0,z0]=pt(k),[x1,z1]=pt(k+1),len=Math.hypot(x1-x0,z1-z0)+.6;sh('spn',{left:px((x0+x1)/2-len/2),top:ct,width:px(len),height:px(CH),backgroundPosition:`${k/(K-1)*100}% 0`,backgroundSize:`${K*100}% 100%`,transform:`translateZ(${(z0+z1)/2}px) rotateY(${Math.atan2(z0-z1,x1-x0)}rad)`})}
  B.gx=(W+ox)/CW;B.gy=(H+oy*2)/CH;const c=B.cover=mk('cover',{left:cl,top:ct,width:px(CW),height:px(CH)});
  c.innerHTML=[0,1.5,3].map(z=>`<div class="bd" style="inset:0;transform:translateZ(${z}px)"></div>`).join('')+`<div class="cf art"><div class="sheen"></div></div><div class="cf in"><div class="endpaper" style="inset:${oy/B.gy}px ${ox/B.gx}px ${oy/B.gy}px 0"></div></div>`;
  c.setAttribute('role','button');c.setAttribute('aria-label',`Front cover. ${COVER_TEXT.title}, ${COVER_TEXT.title2}, ${COVER_TEXT.english}. ${COVER_TEXT.translators.join('. ')}. ${COVER_TEXT.credit.join(' ')}. Open the Quran`);
  B.ray=mk('ray',{left:px(-W),top:px(-H/2),width:px(W),height:px(H),transform:'translateZ(1px)'});
  const nw=Math.round(Math.min(stage.clientWidth*(single?1:.62),stage.clientHeight*1.12)),nh=stage.clientHeight;Object.assign($('#niche').style,{width:nw+'px',backgroundImage:Scene.niche(nw,nh,S.night)});
  dress(CW,CH,Dt);
  stacks();
}
function stacks(){const p=cur.r||cur.l,f=p?Math.min(1,p.m/NP):0,k=G.single?.45:1,a=k*(3+11*(1-f)),b=k*(3+11*f);
  Object.assign(B.sl.style,{left:-G.W-a+'px',width:a+2+'px'});Object.assign(B.sr.style,{left:G.W-2+'px',width:b+2+'px'})}
/* Cover artwork is rendered once per page shape and kept */
let dressed='',dressing=null;const dressUrl={};
function dress(w,h,d){const key=[w,h,d].map(Math.round).join();if(key===dressed)return dressing;dressed=key;
  return dressing=(async()=>{if(dressing)await new Promise(r=>setTimeout(r,open?1400:260));if(key!==dressed)return; // while the book is open its cover can wait
    const R=document.documentElement.style,set=o=>{if(key===dressed)for(const k in o){R.setProperty('--cv-'+k,`url("${o[k]}")`);if(dressUrl[k])setTimeout(URL.revokeObjectURL,4000,dressUrl[k]);dressUrl[k]=o[k]}else for(const k in o)URL.revokeObjectURL(o[k])};
    const more=await Cover.make(w,h,d,raw('uth',idx(56,77)),set);if(key===dressed)more()})()}
const FACE=27,REAR=207;let bodyY=null,bookM=null,coverT=0,yaw=FACE,pitch=0,tiltX=0,tiltY=0,spinId=0;
const showingBack=()=>Math.cos(yaw*Math.PI/180)<0;
function setCover(t,tilt=1-t){ // t: 0 closed to 1 open. The closed book turns about its own middle
  coverT=t;const s=G.single,p=G.W/2*(s?1:1-t),y=yaw+tiltX,rad=(bodyY===null?y:bodyY)*Math.PI/180;
  const z=G.fitZ+(cam.z-G.fitZ)*t,ry=bodyY===null?y*tilt:bodyY,tr=`translate3d(0,${((G.single?-34:-22)*tilt+cam.y*t).toFixed(2)}px,${(G.single?-420:-400)*tilt}px) rotateX(${((8+pitch+tiltY)*tilt).toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(${z},${z},${z}) translate3d(${p}px,0,${(B.D/2*tilt).toFixed(1)}px)`;book.style.transform=tr;bookM=new DOMMatrix(tr);
  B.cover.style.transform=`translateZ(${(1+3*Math.sin(Math.PI*t)).toFixed(2)}px) rotateY(${(180*t).toFixed(2)}deg) scale(${1+(B.gx-1)*Math.max(0,2*t-1)},${1+(B.gy-1)*Math.max(0,2*t-1)})`;
  B.cover.style.setProperty('--sh',(84-(y-FACE)*3.2-t*90).toFixed(1)+'%');
  B.cover.style.display=t>=1?'none':'';for(const e of B.shut){e.style.display=t<.8?'':'none';e.style.opacity=t<.5?1:Math.max(0,(.8-t)/.3)}
  const right=t>=1&&!s;B.br.style.display=right?'':'none';B.r.style.display=right?'':'none';B.sr.style.display=right?'':'none';
  B.bl.style.display=B.sl.style.display=t>.05?'':'none';B.bl.style.opacity=Math.min(1,Math.max(0,(t-.2)*3));B.l.style.display=t>0?'':'none';
  B.cover.style.opacity=s&&t>.5?Math.max(0,1-(t-.5)*3):1;
  B.ground.style.opacity=t;B.ray.style.opacity=open?0:(Math.sin(Math.PI*Math.min(1,t*1.1))*.9).toFixed(3);B.ray.style.display=t>0&&t<1?'':'none';if(!s){B.ground.style.left=-G.W-19+'px';B.ground.style.width=(1+t)*G.W+38+'px'}
  const half=G.W*G.fitZ*(.5*Math.abs(Math.cos(rad))+.05+.06*Math.abs(Math.sin(rad))),f=$('#floor').style;f.opacity=tilt*.95;f.width=half*2.1+'px';f.top=`calc(50% + ${(G.H*G.fitZ*(G.single?.415:.44)-8).toFixed(0)}px)`;
  $('#niche').style.opacity=Math.max(0,1-t*1.6);$('#glow').style.opacity=(open?0:Math.sin(Math.PI*Math.min(1,t*1.05))*.95).toFixed(3);
}
function spinTo(to,ms=1300){const a=yaw,b=pitch,id=++spinId;return tween(ms,x=>{if(id!==spinId)return;yaw=a+(to-a)*x;pitch=b*(1-x);if(!open)setCover(0,1)}).then(()=>{if(id===spinId){yaw=((to%360)+360)%360;coverLabel()}})}
const turnBook=()=>showingBack()?spinTo(FACE+360*Math.ceil((yaw-FACE)/360),1500):spinTo(yaw+REAR-FACE-(yaw-FACE),1500);
function coverLabel(){$('#flipBtn').textContent=showingBack()?'See the front cover':'See the back cover'}
const slotSet=(k,p)=>{B[k].replaceChildren(pageEl(p,k==='l'?'L':'R',sc[k]));B[k].dataset.id=ver+'|'+(p?p.m:'e')};
function show(sp){cur=sp;for(const k of G.single?['l']:['l','r'])if(B[k].dataset.id!==ver+'|'+(sp[k]?sp[k].m:'e'))slotSet(k,sp[k]);stacks();status()}
