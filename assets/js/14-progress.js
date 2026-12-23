"use strict";
/* ===== Status, progress, bookmarks ===== */
function here(){const p=G.single?cur.l:(cur.r||cur.l);return p||FRONT}
function status(){
  const p=here(),i=S.cur&&shownPages().has(V[S.cur].page)?S.cur:anchorOf(p),v=V[i],s=SUR[v.s-1],m=Math.min(NP,Math.max(1,p.m));
  $('#tSurah').textContent=open?s.name:'';$('#tSub').textContent=open?`${s.mean}. Ayah ${v.a} of ${s.count}, Juz ${v.juz}`:'';
  const r=$('#scrub'),two=!G.single&&cur.r&&cur.l&&cur.l.m<=NP;r.value=m;r.style.setProperty('--p',(m-1)/(NP-1)*100+'%');
  $('#progOut').textContent=p.m<1?'Title page':p.m>NP?'End':innerWidth<640?`${m} / ${NP}`:two?`Pages ${cur.r.m} and ${cur.l.m} of ${NP}`:`Page ${m} of ${NP}`;
  $('#bmBtn').setAttribute('aria-pressed',p.m>0&&p.m<=NP&&S.marksPages.some(x=>inPos(x,p)));
  updateNav(true);visit();
}
function remember(){const p=here();if(p.m>0&&p.m<=NP){S.last=anchorOf(p);save()}}
function toggleMark(i){const p=posOf(i),q=S.marksPages.findIndex(x=>inPos(x,p));q>=0?S.marksPages.splice(q,1):S.marksPages.unshift(i);save();
  $$(`.slot [data-rib="${i}"]`).forEach(e=>e.classList.toggle('on',q<0));status();tv++;prefetch();toast(q<0?`Page ${V[i].page} bookmarked.`:'Bookmark removed.')}
function toggleFav(i){const q=S.favs.indexOf(i);tv++;setTimeout(prefetch,50);setTimeout(updateNav,0);q>=0?S.favs.splice(q,1):S.favs.unshift(i);save();
  $$(`.slot .v[data-v="${i}"]`).forEach(e=>(e.querySelector('.ar')||e).classList.toggle('fav',q<0));toast(q<0?`Ayah ${V[i].s}:${V[i].a} bookmarked.`:'Bookmark removed.')}
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)}
function relayout(anchor){ // rebuild after a size, theme or text change, staying on the same page
  const was=open?G.W*cam.z:0;  Turn.finish();const p=here();sc.l=sc.r=0;geometry();cache.clear();fits.clear();build();setCover(open?1:0,open?0:1);
  if(open){show(p.m<1||p.m>NP?spreadFrom(p):spreadFrom(anchor?posOf(anchor):p));cam.id=(cam.id||0)+1;cam.goal=null;const z=wantZ(cur),y=limY(z);if(was&&Math.abs(was/G.W-z)>.02&&!calm.matches){cam.z=was/G.W;cam.y=limY(cam.z);applyCam();camGo(z,y,460)}else{cam.z=z;cam.y=y;applyCam()}painted.then(()=>{tv++;prefetch()})}
}
