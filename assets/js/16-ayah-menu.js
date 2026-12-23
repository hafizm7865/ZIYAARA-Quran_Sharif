"use strict";
/* ===== Ayah menu ===== */
const ic=n=>`<svg class="i"><use href="#i-${n}"/></svg>`;
function popover(i,x,y){S.cur=i;mark(document);const p=$('#pop'),v=V[i],s=SUR[v.s-1];
  p.innerHTML=`<h4>${s.name} ${v.s}:${v.a}</h4><p>Page ${v.page}, Juz ${v.juz}, Ruku ${v.ruku-s.ruku0+1}</p><div class="big"><div class="bar" lang="ar" dir="rtl">${text('ar',i)}</div><div class="bro">${esc(text('ro',i))}</div><div class="bhi">${esc(text('hi',i))}</div><div class="ben">${esc(text('en',i))}</div></div><div class="acts"><button data-p="play">${ic('sound')}Play from here</button><button data-p="fav">${ic('mark')}${fav(i)?'Remove bookmark':'Bookmark ayah'}</button><button data-p="copy">${ic('copy')}Copy ayah</button></div>`;
  p.hidden=false;p.dataset.v=i;const b=p.getBoundingClientRect();p.style.left=Math.max(8,Math.min(innerWidth-b.width-8,x-b.width/2))+'px';p.style.top=(y+b.height+20>innerHeight-70?Math.max(8,y-b.height-14):y+14)+'px';p.querySelector('button').focus({preventScroll:true})}
function hidePop(){$('#pop').hidden=true}
$('#pop').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+$('#pop').dataset.v;hidePop();
  if(b.dataset.p==='play'){showPlayer(true);Audio_.play(i)}if(b.dataset.p==='fav')toggleFav(i);
  if(b.dataset.p==='copy'){const v=V[i],t=[text('ar',i),S.layers.ro&&text('ro',i),S.layers.hi&&text('hi',i),S.layers.en&&text('en',i),`(Quran ${v.s}:${v.a})`].filter(Boolean).join('\n');copy(t)}});
async function copy(t){let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){const a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity=0;document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch(_){}a.remove()}toast(ok?'Ayah copied.':'Copying is blocked by this browser.')}
