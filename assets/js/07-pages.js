"use strict";
/* ===== Page composition =====
   One printed Mushaf page (1 to 604) is always one sheet: same first ayah, same last ayah, same number.
   Nothing is ever carried over to another sheet. The type is set at one size for the whole book and
   tightened slightly only on the densest pages, as a typesetter would. */
const FRONT={m:0},END={m:NP+1},at=m=>({m});
const only=()=>G.on.length===1&&G.on[0]==='ar'&&!S.layers.en;
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const fav=i=>S.favs.includes(i);
const rukuEnd=i=>i===NV||V[i+1].ruku!==V[i].ruku;
const num=i=>`<span class="num"> \u06dd${arNum(V[i].a)}</span>${S.script==='uth'&&rukuEnd(i)?'<span class="ruku" title="End of ruku">ع</span>':''}`;
const wrap=t=>t.replace(/[\w'’]{14,}/g,w=>w.replace(/(\w{4,}')(?=\w{4})/g,'$1<wbr>').replace(/(\w{4,})(?=l{1,2}aah)/g,'$1<wbr>')); // lets long joined words break at a natural point
const cell=(l,i,no)=>l==='ar'?`<div class="c ar${fav(i)?' fav':''}" lang="ar" dir="rtl">${text('ar',i)}${num(i)}</div>`:`<div class="c ${l}${V[i].a>99?' n3':''}">${no===false?'':`<b>${V[i].a}.</b>`}${wrap(esc(text(l,i)))}</div>`;
const place=s=>s.type==='meccan'?'Makki':'Madani';
const pageFirst=m=>START.page[m],pageLast=m=>m<NP?START.page[m+1]-1:NV;
function headHTML(s){
  const bis=s.n!==1&&s.n!==9; // Al-Fatihah counts the Basmala as its first ayah; At-Tawbah has none
  if(G.cols){
    const C={hi:`<div class="cap"><i>${s.count}</i><span>${s.name}</span><i>${place(s)}</i></div>`,ro:`<div class="mid"><b>${s.name}, ${s.n}</b><span>${s.count} verses, ${s.mean}</span></div>`,ar:`<div class="cap" dir="rtl" lang="ar"><i>${arNum(s.count)}</i><span class="k">سورة ${s.ar}</span><i>${arNum(s.n)}</i></div>`};
    return `<div class="qr head" data-s="${s.n}">${G.on.map(l=>`<div class="c">${C[l]}</div>`).join('')}</div>`+(bis?`<div class="qr bis">${G.on.map(l=>cell(l,1,false).replace(' fav','').replace(/<span class="num">.*?<\/span>/,'')).join('')}</div>`:'');
  }
  return `<div class="ban" data-s="${s.n}"><span>${s.name}${innerWidth>640?`<br>${s.mean}`:`<br>${place(s)}`}</span><strong lang="ar" dir="rtl">${s.ar}</strong><span>Surah ${s.n}<br>${s.count} verses</span></div>`+(bis&&S.layers.ar?`<div class="c ar bisc" lang="ar" dir="rtl">${text('ar',1)}</div>`:'');
}
function verseHTML(i){const v=V[i],tr=S.layers.en?`<div class="v tr" data-v="${i}"><div class="c en${v.a>99?' n3':''}"><b>${v.a}.</b>${esc(text('en',i))}</div></div>`:'';
  if(G.cols)return `<div class="qr v" data-v="${i}">${G.on.map(l=>cell(l,i)).join('')}</div>${tr}`;
  return G.on.slice().reverse().map((l,k)=>`<div class="v one" data-v="${i}">${cell(l,i,k&&G.on.includes('ar')?undefined:undefined)}</div>`).join('')+tr}
function pageHTML(m){
  let h='';const a=pageFirst(m),b=pageLast(m);
  if(only()){let inP=false;for(let i=a;i<=b;i++){const v=V[i];if(v.a===1){if(inP){h+='</p>';inP=false}h+=headHTML(SUR[v.s-1])}if(!inP){h+='<p class="mushaf" lang="ar">';inP=true}h+=`<span class="v ar0${fav(i)?' fav':''}" data-v="${i}">${text('ar',i)}${num(i)}</span> `}return h+'</p>'}
  for(let i=a;i<=b;i++){const v=V[i],head=v.a===1;if(head)h+=`<div class="grp${i===a?' g0':''}">${headHTML(SUR[v.s-1])}</div>`;h+=`<div class="grp${head||i===a?' g0':''}">${verseHTML(i)}</div>`}
  return h;
}
let cache=new Map(),fits=new Map();
/* on a phone the texts are stacked, except on page 1: Al-Fatihah is set in its three aligned columns so that all of it is seen at once */
const three=m=>m===1&&!G.cols&&G.single&&G.on.length===3,asCols=(m,f)=>{if(!three(m))return f();G.cols=true;try{return f()}finally{G.cols=false}};
const measure=m=>cache.has(m)?cache.get(m):asCols(m,()=>measure_(m));
function measure_(m){ // {k: type scale, gap, top, h, panels}
  if(cache.has(m))return cache.get(m);
  if(m<1||m>NP){const x={h:0};cache.set(m,x);return x}
  const f=document.createElement('div');const c3=m===1&&G.single&&G.W<560&&G.cols&&G.on.length===3;f.className='flow'+(only()?' in':'')+(c3?' c3':'');f.style.minHeight='0';f.innerHTML=pageHTML(m);meas.replaceChildren(f);
  const P=(k,v)=>f.style.setProperty('--'+k,v),gaps=f.querySelectorAll('.grp:not(.g0)').length,g0=G.cols?7:12,plainSize=LAYERS.every(l=>S.size[l]===1);
  const lit=(G.cols||only())&&m===1&&G.W>=430,room=lit?G.ch-G.panel*2-22:only()?G.ch-5:G.ch,x={panels:lit,top:0};
  if(only()){let lo=12,hi=46;P('gap','0px');for(let t=0;t<9;t++){const q=(lo+hi)/2;P('fit',q+'px');f.offsetHeight>room?hi=q:lo=q}const floor=G.single&&G.W<560?19:0;x.fit=Math.max(lo,floor);P('fit',x.fit+'px');P('ar-size',S.size.ar);x.k=1;x.gap=0}
  else{
    // largest type that fits: up to the book size, a little above it on the two opening pages
    const top=c3?.95:m<3?(G.cols?1.5:1.1):1,phone=G.single&&G.W<560,low=phone?(m===1?.48:.86):S.layers.en?.68:.6;const gapAt=q=>q>=.86||!G.cols?g0*q:q*(2.5+(g0-2.5)*Math.max(0,(q-.66)/.2)); // the fullest pages close up the space between rows
    if(!plainSize)for(const l of LAYERS)f.style.setProperty('--'+(l==='ar'?'arf':l==='hi'?'hif':l==='ro'?'rof':'enf'),'');
    let k=fits.get(m);
    if(k===undefined){let lo=low,hi=top;const h=q=>{P('k',q);P('gap',gapAt(q).toFixed(2)+'px');return f.offsetHeight};if(h(top)<=room)k=top;else if(h(low)>room)k=phone?1:low;else{for(let t=0;t<8;t++){const q=(lo+hi)/2;h(q)>room?hi=q:lo=q}k=lo}if(plainSize)fits.set(m,k)}
    x.k=k;x.gap=gapAt(k);P('k',k);P('gap',x.gap+'px');
    const free=room-f.offsetHeight;if(free>0&&gaps)x.gap+=Math.min(m<3?40:G.cols?24:30,free/(gaps+1));P('gap',x.gap+'px');
  }
  x.h=f.offsetHeight;const free=room-x.h;x.top=lit?G.panel+11+Math.max(0,free/2):only()?Math.max(0,free/2):0;x.max=x.h-G.ch>3?Math.ceil(x.h-G.ch):0;x.mark=!lit&&!only()&&!c3&&free>46;x.c3=c3;
  meas.replaceChildren();cache.set(m,x);return x;
}
function pageBody(e,p,sc=0){
  const x=measure(p.m),a=pageFirst(p.m),v=V[a],s=SUR[v.s-1],L={hi:S.left==='mean'?'Hinglish':'Hinglish pronunciation',ro:'Roman English',ar:'Arabic'};
  const st=`--k:${x.k};--gap:${x.gap}px;padding-top:${x.top}px;${x.fit?`--fit:${x.fit}px;`:''}transform:translateY(${-sc}px)`;
  e.innerHTML=`<div class="hd"><span>${s.name} ${s.n}</span><span>${G.W<430?`Juz ${v.juz}`:`Juz ${v.juz}, Page ${p.m}`}</span><span dir="rtl" lang="ar">سورة ${s.ar}&nbsp;&nbsp;${arNum(s.n)}</span></div>
  ${G.cols?`<div class="subh">${G.on.map(l=>`<span>${L[l]}</span>`).join('')}</div>`:''}
  <button class="ribbon${S.marksPages.some(i=>V[i].page===p.m)?' on':''}" data-rib="${a}" aria-label="Bookmark page ${p.m}"></button>
  <div class="clip${x.max?' ov':''}">${x.panels?'<div class="carpet t"></div><div class="carpet b"></div>':''}<div class="flow${only()?' in':''}${x.c3?' c3':''}" style="${st}">${asCols(p.m,()=>pageHTML(p.m))}${x.mark?'<div class="endmark"></div>':''}</div></div>
  ${x.max?`<div class="thumb" style="height:${(G.ch/x.h*G.ch).toFixed(1)}px;transform:translateY(${(sc/x.h*G.ch).toFixed(1)}px)"></div>`:''}<div class="ft"><b>${p.m}</b></div>`;
}
const eq=(a,b)=>(a?a.m:-1)===(b?b.m:-1);
const posOf=i=>at(V[i].page),anchorOf=p=>!p||p.m<1?1:p.m>NP?NV:pageFirst(p.m);

function pageEl(p,side,scroll=0){
  const e=document.createElement('div');e.className='page '+side;
  if(p==='blank'){e.classList.add('blank');return e}
  if(!p){e.classList.add('endpaper');return e}
  if(p.m===0){e.classList.add('front');e.innerHTML=`<div class="in"><h2 lang="ar" dir="rtl">${COVER_TEXT.title}</h2><h4 lang="ar" dir="rtl">${COVER_TEXT.title2}</h4><h3>${COVER_TEXT.english}</h3><div class="bism" lang="ar" dir="rtl">${raw('uth',1)}</div><p>${COVER_TEXT.translators.join('<br>')}</p></div>`;return e}
  if(p.m>NP){e.classList.add('front');e.innerHTML=`<div class="in"><h3>End of the Holy Quran</h3><p>You have reached the last page. Turn once more to close the book, or open the index to begin again.</p></div>`;return e}
  pageBody(e,p,scroll);mark(e);return e;
}
const inPos=(i,p)=>V[i].page===p.m;
let tv=0; // changes when a page picture must be redrawn
