"use strict";
/* ===== Camera ===== */
const cam={z:1,y:0,to:null},px1=v=>Math.round(v*(devicePixelRatio||1))/(devicePixelRatio||1),limY=z=>px1(Math.max(0,(G.H*z+(G.single?16:26)-G.vh)/2));
/* whole page when its type is still comfortable to read from there, otherwise close up */
function wantZ(sp){if(G.fitZ>.985)return 1;if(S.zoom==='out')return G.fitZ;if(S.zoom==='in')return 1;const ks=[sp.r,sp.l].filter(p=>p&&p.m>0&&p.m<=NP).map(p=>only()?measure(p.m).fit/20:measure(p.m).k*G.base/(p.m<3?7:9.6));return !ks.length||Math.min(...ks)*G.fitZ>=1?G.fitZ:1}
function applyCam(){if(open)book.style.transform=`translate3d(${G.single?G.W/2*cam.z:0}px,${cam.y.toFixed(2)}px,0) scale(${cam.z.toFixed(4)})`;const b=$('#zoomBtn');b.hidden=G.fitZ>.985;const far=cam.goal?cam.goal.z<.99:cam.z<.99;b.setAttribute('aria-label',far?'Move closer':'See the whole page');b.title=far?'Move closer (Z)':'See the whole page (Z)';b.firstElementChild.firstElementChild.setAttribute('href',far?'#i-zin':'#i-zout')}
function camGo(z,y,ms=620){cam.goal={z,y};const a={z:cam.z,y:cam.y},id=cam.id=(cam.id||0)+1;return tween(ms,x=>{if(cam.id!==id)return;cam.z=a.z+(z-a.z)*x;cam.y=a.y+(y-a.y)*x;applyCam();Turn.dirty=true}).then(()=>{if(cam.id===id)cam.goal=null})}
function camFor(sp,ms){const z=wantZ(sp);return camGo(z,limY(z),ms)}
/* scrolling: first inside a page whose text is longer than the sheet (phones), then along the sheet itself */
const sc={l:0,r:0};
function setSc(k,v){const p=cur[k];if(!p)return false;const mx=measure(p.m).max||0,n=px1(Math.max(0,Math.min(mx,v)));if(Math.abs(n-sc[k])<.01)return false;sc[k]=n;const f=B[k].querySelector('.flow'),t=B[k].querySelector('.thumb');if(f)f.style.transform=`translateY(${-n}px)`;if(t)t.style.transform=`translateY(${(n/measure(p.m).h*G.ch).toFixed(1)}px)`;return true}
function scrollBy_(dy,side='l'){if(setSc(G.single?'l':side,sc[G.single?'l':side]+dy/cam.z))return true;const L=limY(cam.z),y=Math.max(-L,Math.min(L,cam.y-dy));if(Math.abs(y-cam.y)<.05)return false;cam.id=(cam.id||0)+1;cam.goal=null;cam.y=px1(y);applyCam();return true}
function reveal(i){ // bring an ayah into view
  const e=document.querySelector(`.slot .v[data-v="${i}"]`);if(!e)return;const r=e.getBoundingClientRect(),q=stage.getBoundingClientRect(),k=e.closest('.slot')===B.l?'l':'r',need=(r.top<q.top+50)?r.top-q.top-90:(r.bottom>q.bottom-20)?Math.min(r.top-q.top-90,r.bottom-q.bottom+40):0;if(!need)return;
  const mx=measure(cur[k].m).max;if(mx){const a=sc[k],b=Math.max(0,Math.min(mx,a+need/cam.z));tween(420,x=>setSc(k,a+(b-a)*x))}else{const L=limY(cam.z);camGo(cam.z,Math.max(-L,Math.min(L,cam.y-need)),480)}}
