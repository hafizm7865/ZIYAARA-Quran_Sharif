"use strict";
/* ===== Data access. Edit the JSON blocks above to update any text. ===== */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const J=id=>window.QURAN&&QURAN[id]||JSON.parse(document.getElementById(id).textContent);
/* files are read from the project folder; the single-file edition carries them inside itself */
const asset=p=>window.EMBED&&EMBED[p]||p;
const META=J('q-meta'),SRC={uth:J('q-ar'),ind:J('q-indopak'),word:J('q-roman'),pron:J('q-hinglish'),mean:J('q-hinglish-meaning'),en:J('q-en')};
const SUR=META.surahs.map(([n,ar,name,mean,type,count])=>({n,ar,name,mean,type,count}));
const V=[null];            // verse index 1..6236 -> {i,s,a,page,juz,ruku}
SUR.forEach(s=>{s.first=V.length;for(let a=1;a<=s.count;a++)V.push({i:V.length,s:s.n,a})});
const idx=(s,a)=>SUR[s-1].first+a-1, NV=V.length-1;
const START={};
for(const k of ['page','juz','ruku']){const L=START[k]=[0,...META[k==='juz'?k:k+'s'].map(([s,a])=>idx(s,a))];let p=0;for(let i=1;i<=NV;i++){if(L[p+1]===i)p++;V[i][k]=p}}
SUR.forEach(s=>s.ruku0=V[s.first].ruku);
const raw=(k,i)=>SRC[k][V[i].s][V[i].a-1];
// which data block feeds each column, following the reader's settings
const srcOf=l=>l==='ar'?S.script:l==='hi'?S.left:l==='ro'?(S.left==='pron'?'word':S.mid):'en';
const text=(l,i)=>{const k=srcOf(l),t=raw(k,i);return k==='word'&&!S.marks?plain(t):t};
const arNum=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[ʿʾ]/g,"'").normalize('NFC');
const NP=604, LAYERS=['ar','ro','hi','en'], LN={ar:'Arabic',ro:'Roman English',hi:'Roman Hinglish',en:'English translation'};
