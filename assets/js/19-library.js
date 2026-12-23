"use strict";
/* ===== Library: 114 surahs, each opening on to its ayahs ===== */
let tab='surah',openSu=0,touched=0;const lib=$('#index'),body=$('#indexBody'),canDock=()=>innerWidth>=1180,docked=()=>document.body.classList.contains('docked');
const jump=i=>{S.cur=i;save();if(!docked())closePanels();goTo(posOf(i),i);updateNav()};
const seen=()=>seen.s||(seen.s=new Set(S.seen));
let dwell=0;function visit(){clearTimeout(dwell);if(!open)return;const ps=[cur.r,cur.l].filter(p=>p&&p.m>0&&p.m<=NP).map(p=>p.m);dwell=setTimeout(()=>{let ch=false;for(const m of ps)if(!seen().has(m)){seen().add(m);ch=true}if(ch){S.seen=[...seen()];save();updateNav()}},2200)}
const shownPages=()=>new Set(open?[cur.r,cur.l].filter(Boolean).map(p=>p.m):[]);
function curAyah(){const a=Audio_.playing?Audio_.active:0;if(a)return a;const pg=shownPages();if(S.cur&&pg.has(V[S.cur].page))return S.cur;return open?anchorOf(here()):S.cur||S.last||1}
const starSvg=n=>`<span class="su-n"><svg viewBox="0 0 44 44" aria-hidden="true"><path d="${Art.khatam(20,22,22,22.5)}"/><path d="${Art.khatam(15.6,22,22)}"/></svg><i>${n}</i></span>`;
const icMk='<svg class="i pl" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.5 12 5l8 3.5v9L12 21l-8-3.5zM4 8.5l8 3.5 8-3.5M12 12v9M4 12l8 3.5 8-3.5"/></svg>',icMd='<svg class="i pl" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20v-6a7 7 0 0 1 14 0v6zM12 7V3.5M12 3.5a1.3 1.3 0 1 0 1.6 1.3M10 20v-3.2a2 2 0 0 1 4 0V20"/></svg>';
function suHTML(s){return `<section class="su" data-su="${s.n}"><button class="suh" aria-expanded="false" aria-controls="al${s.n}">${starSvg(s.n)}<span class="su-t"><b>${s.name}</b><small>${s.mean}</small></span><span class="su-a" lang="ar" dir="rtl">${s.ar}</span><span class="su-m">${s.type==='meccan'?icMk+'Makki':icMd+'Madani'}<span>${s.count} ayahs</span><span class="su-p" title="Pages of this surah you have visited"><i></i></span></span><svg class="i chev" aria-hidden="true"><use href="#i-chev"/></svg></button><div class="aw" id="al${s.n}" hidden></div></section>`}
function ayHTML(i,label){const v=V[i];return `<div class="ay" data-i="${i}"><button class="ay-g" aria-label="${SUR[v.s-1].name}, ayah ${v.a}, page ${v.page}"><span class="ay-n">${v.a}</span><span class="ay-t">${label?`<em>${label}</em>`:''}<span class="ay-a" lang="ar" dir="rtl">${raw(S.script,i)}</span><span class="ay-m">${esc(raw('mean',i))}</span></span></button><button class="ay-b" aria-label="Bookmark ayah ${v.s}:${v.a}" aria-pressed="false"><svg class="i"><use href="#i-mark"/></svg></button></div>`}
/* open one surah like a drawer; only one is open at a time */
function expand(n,o={}){const sec=body.querySelector(`.su[data-su="${n}"]`),was=openSu&&body.querySelector(`.su[data-su="${openSu}"]`);
  if(was&&was!==sec){const y=body.scrollTop,above=was.offsetTop<(sec?.offsetTop??1e9),h=was.querySelector('.aw').offsetHeight;shut(was,above||o.instant);if(above)body.scrollTop=y-h}
  if(!sec){openSu=0;return}
  if(o.toggle&&openSu===n){openSu=0;return shut(sec)}
  const aw=sec.querySelector('.aw'),fresh=openSu!==n;openSu=n;sec.classList.add('open');sec.querySelector('.suh').setAttribute('aria-expanded','true');
  if(!aw.firstChild){const s=SUR[n-1];aw.innerHTML=Array.from({length:s.count},(_,k)=>ayHTML(s.first+k)).join('')}
  aw.hidden=false;updateNav();
  if(fresh&&!o.instant&&!calm.matches){const h=Math.min(aw.scrollHeight,body.clientHeight);aw.style.overflow='hidden';aw.animate([{height:0,opacity:.2},{height:h+'px',opacity:1}],{duration:460,easing:'cubic-bezier(.22,.8,.24,1)'}).onfinish=()=>aw.style.overflow=''}
  if(o.scroll!==false)body.scrollTo({top:sec.offsetTop-2,behavior:o.instant||calm.matches?'auto':'smooth'})}
function shut(sec,instant){const aw=sec.querySelector('.aw');sec.classList.remove('open');sec.querySelector('.suh').setAttribute('aria-expanded','false');const end=()=>{aw.hidden=true;aw.style.overflow='';if(+sec.dataset.su!==openSu)aw.replaceChildren()};if(instant||calm.matches)return end();
  const h=Math.min(aw.offsetHeight,body.clientHeight);aw.style.overflow='hidden';aw.animate([{height:h+'px',opacity:1},{height:0,opacity:0}],{duration:340,easing:'cubic-bezier(.4,0,.2,1)'}).onfinish=end}
/* mark the current ayah, the ones on the open pages, those visited before and those bookmarked */
let nf=0;function updateNav(sync){cancelAnimationFrame(nf);nf=requestAnimationFrame(()=>{const c=curAyah(),v=V[c],s=SUR[v.s-1],pg=shownPages();
  $('#now').innerHTML=`<span class="now-l">${Audio_.playing?'Reciting':open?'Reading':'Last read'}</span><span class="now-a" lang="ar" dir="rtl">سورة ${s.ar}</span><span class="now-t"><b>${s.name}</b><span>Ayah ${v.a} of ${s.count}, page ${v.page}</span></span><span class="now-p"><i style="width:${(v.a/s.count*100).toFixed(1)}%"></i></span>`;
  if(!lib.classList.contains('on'))return;
  body.querySelectorAll('.su').forEach(e=>{const n=+e.dataset.su,q=SUR[n-1];e.classList.toggle('cur',n===v.s);const a=V[q.first].page,b=V[q.first+q.count-1].page;let k=0;for(let m=a;m<=b;m++)if(seen().has(m))k++;e.querySelector('.su-p i').style.width=k/(b-a+1)*100+'%'});
  body.querySelectorAll('.ay').forEach(e=>{const i=+e.dataset.i,p=V[i].page,f=fav(i);e.classList.toggle('cur',i===c);e.classList.toggle('here',pg.has(p)&&i!==c);e.classList.toggle('seen',seen().has(p));const b=e.querySelector('.ay-b');if(b){b.setAttribute('aria-pressed',f);b.classList.toggle('on',f)}if(i===c)e.querySelector('.ay-g').setAttribute('aria-current','true');else e.querySelector('.ay-g').removeAttribute('aria-current')});
  if(sync&&tab==='surah'&&!$('#q').value.trim()&&Date.now()-touched>3500)follow(c)})}
function follow(i,instant){const s=V[i].s;if(openSu!==s)expand(s,{instant:true,scroll:false});const e=body.querySelector(`.ay[data-i="${i}"]`);if(!e)return;
  const y=()=>e.getBoundingClientRect().top-body.getBoundingClientRect().top,H=body.clientHeight,want=H*.36,d=y()-want;
  if(!instant&&y()>H*.14&&y()<H*.78)return; // already in view: leave the list where the reader has it
  if(instant||calm.matches||Math.abs(d)>H*3){body.scrollTop+=d;requestAnimationFrame(()=>{body.scrollTop+=y()-want})}else body.scrollBy({top:d,behavior:'smooth'})}
for(const t of ['wheel','touchmove','pointerdown','keydown'])body.addEventListener(t,()=>touched=Date.now(),{passive:true});
const grp=(t,h)=>`<h3 class="lib-s"><span>${t}</span></h3>${h}`;
function renderIndex(o={}){
  const q=$('#q').value.trim();$('#qx').hidden=!q;$$('#tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===tab&&!q));body.oninput=body.onkeydown=null;if(q){openSu=0;return renderSearch(q)}
  const c=V[curAyah()];body.scrollTop=0;openSu=0;
  if(tab==='surah'){body.innerHTML=SUR.map(suHTML).join('');follow(c.i,true)}
  if(tab==='juz')body.innerHTML=START.juz.slice(1).map((i,k)=>`<button class="jz${k+1===c.juz?' cur':''}" data-go="${i}">${starSvg(k+1)}<span class="su-t"><b>Juz ${k+1}</b><small>${SUR[V[i].s-1].name} ${V[i].s}:${V[i].a}, page ${V[i].page}</small></span><span class="jz-a" lang="ar" dir="rtl">${raw('uth',i).replace('۞ ','').split(' ').slice(0,2).join(' ').replace(/[\u06d6-\u06db]/g,'')}</span></button>`).join('');
  if(tab==='goto'){body.innerHTML=`<div class="gt"><div class="field"><label for="gS">Surah and ayah</label><div class="r"><select id="gS">${SUR.map(s=>`<option value="${s.n}">${s.n}. ${s.name}</option>`).join('')}</select><input id="gA" type="number" min="1" inputmode="numeric" aria-label="Ayah number" style="flex:0 0 84px"><button class="btn" data-g="ayah">Go</button></div><p class="hint" id="hA"></p></div>`+
    [['page','Page',NP],['juz','Juz',30],['ruku','Ruku',START.ruku.length-1]].map(([k,l,n])=>`<div class="field"><label for="g-${k}">${l} <span class="hint" style="margin:0">1 to ${n}</span></label><div class="r"><input id="g-${k}" type="number" min="1" max="${n}" inputmode="numeric" value="${c[k]}"><button class="btn" data-g="${k}">Go</button></div><p class="hint" id="h-${k}"></p></div>`).join('')+'</div>';
    $('#gS').value=c.s;$('#gA').value=c.a;const h=()=>{const s=SUR[$('#gS').value-1];$('#gA').max=s.count;$('#hA').textContent=`${s.name} has ${s.count} ayahs.`;for(const k of ['page','juz','ruku']){const i=START[k][+$('#g-'+k).value];$('#h-'+k).textContent=i?`Starts at ${SUR[V[i].s-1].name} ${V[i].s}:${V[i].a}`:''}};body.oninput=h;h();
    body.onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('input'))e.target.closest('.r').querySelector('.btn').click()}}
  if(tab==='saved'){const ref=i=>`${SUR[V[i].s-1].name} ${V[i].s}:${V[i].a}`;
    body.innerHTML=(S.last>1?grp('Last read',ayHTML(S.last,`${ref(S.last)}, page ${V[S.last].page}`)):'')+grp('Bookmarked ayahs',S.favs.map(i=>ayHTML(i,ref(i))).join('')||'<p class="empty">Tap the ribbon beside any ayah to keep it here.</p>')+
    grp('Bookmarked pages',S.marksPages.map(i=>`<div class="pgm"><button class="jz" data-go="${i}">${starSvg(V[i].page)}<span class="su-t"><b>Page ${V[i].page}</b><small>${ref(i)}, juz ${V[i].juz}</small></span></button><button class="ay-b on" data-rm="${i}" aria-label="Remove bookmark from page ${V[i].page}"><svg class="i"><use href="#i-mark"/></svg></button></div>`).join('')||'<p class="empty">Tap the ribbon at the top of a page to bookmark it.</p>')}
  updateNav()}
body.addEventListener('click',e=>{const h=e.target.closest('.suh'),bk=e.target.closest('.ay-b'),a=e.target.closest('.ay-g'),g=e.target.closest('[data-go]'),b=e.target.closest('[data-g]');
  if(h)return expand(+h.parentNode.dataset.su,{toggle:true});
  if(bk){if(bk.dataset.rm){toggleMark(+bk.dataset.rm);return renderIndex()}bk.classList.remove('pulse');void bk.offsetWidth;bk.classList.add('pulse');toggleFav(+bk.parentNode.dataset.i);if(tab==='saved'&&!$('#q').value)setTimeout(renderIndex,260);else updateNav();return}
  if(a)return jump(+a.parentNode.dataset.i);if(g)return jump(+g.dataset.go);
  if(b){const k=b.dataset.g;if(k==='ayah'){const s=SUR[$('#gS').value-1],n=+$('#gA').value;if(!(n>=1&&n<=s.count)||n%1)return toast(`${s.name} has ayahs 1 to ${s.count}.`);jump(idx(s.n,n))}
    else{const n=+$('#g-'+k).value,i=START[k][n];if(!i||n<1)return toast(`Enter a number from 1 to ${START[k].length-1}.`);jump(i)}}});
$('#now').onclick=()=>{$('#q').value='';tab='surah';touched=0;const c=curAyah();renderIndex();if(open)goTo(posOf(c),c)};
$('#qx').onclick=()=>{$('#q').value='';renderIndex();$('#q').focus()};
/* Search ignores vowel marks in Arabic and spelling doubles in Roman text */
const nAr=(s,alif)=>s.replace(/\u0670/g,alif).replace(/[\u064b-\u0655\u0656-\u065f\u06d6-\u06ed\u08d4-\u08e2\u08f0-\u08f3\u0610-\u061a\u200f\u0640\u200a\u2060]/g,'').replace(/ءا/g,'ا').replace(/[ٱأإآ]/g,'ا').replace(/[یى]/g,'ي').replace(/ة/g,'ه').replace(/ک/g,'ك').replace(/\s+/g,' ').trim();
const nRo=s=>plain(s).toLowerCase().replace(/-/g,' ').replace(/[^a-z ]/g,'').replace(/ee/g,'i').replace(/oo/g,'u').replace(/(.)\1+/g,'$1');
const nEn=s=>s.toLowerCase().replace(/[^a-z0-9 ]/g,'').replace(/ +/g,' ');
let SX=null,SI=[null];function indexSome(ms){const t=performance.now();while(SI.length<=NV&&performance.now()-t<ms)indexOne(SI.length);if(SI.length>NV)SX=SI;return !!SX}
function warmSearch(){if(!SX&&!indexSome(6))(window.requestIdleCallback||(f=>setTimeout(f,40)))(warmSearch,{timeout:900})}
$('#q').addEventListener('focus',warmSearch);
function searchIndex(){if(!SX)indexSome(1e9);return SX}
function indexOne(i){const a=raw('uth',i);SI.push([nAr(a,'')+' '+nAr(raw('ind',i),''),nAr(a,'ا'),' '+nRo(raw('mean',i)),' '+nRo(raw('pron',i))+' '+nRo(raw('word',i)),' '+nEn(raw('en',i))])}
function renderSearch(q){
  let m,h='';const ref=i=>`${SUR[V[i].s-1].name} ${V[i].s}:${V[i].a}`,rows=(L)=>L.map(i=>ayHTML(i,ref(i))).join(''),done=()=>{body.scrollTop=0;updateNav()},at_=(s,a)=>s>=1&&s<=114&&a>=1&&a<=SUR[s-1].count;
  if(m=q.match(/^(\d+)\s*[:.\s]\s*(\d+)$/)){const s=+m[1],a=+m[2];body.innerHTML=at_(s,a)?grp('Ayah',rows([idx(s,a)]))+grp('In this surah',suHTML(SUR[s-1])):`<p class="empty">There is no ayah ${s}:${a}. ${s<=114&&s>0?`${SUR[s-1].name} has ${SUR[s-1].count} ayahs.`:'Surahs run from 1 to 114.'}</p>`;return done()}
  if((m=q.match(/^(juz|page|ruku)\s*(\d+)$/i))&&START[m[1].toLowerCase()][m[2]]&&+m[2]){body.innerHTML=grp(`${m[1][0].toUpperCase()+m[1].slice(1).toLowerCase()} ${+m[2]} starts here`,rows([START[m[1].toLowerCase()][m[2]]]));return done()}
  if(/^\d+$/.test(q)){const n=+q,c=V[curAyah()].s,L=[];if(SUR[c-1].count>=n&&n)L.push(idx(c,n));for(const s of SUR)if(n&&s.n!==c&&s.count>=n&&L.length<60)L.push(idx(s.n,n));
    h=(n>=1&&n<=114?grp('Surah '+n,suHTML(SUR[n-1])):'')+(START.page[n]&&n?grp('Page '+n,rows([START.page[n]])):'')+(L.length?grp(`Ayah ${n} in ${L.length===60?'the first 60':L.length} surah${L.length>1?'s':''}`,rows(L)):'');body.innerHTML=h||`<p class="empty">No surah, page or ayah has the number ${n}.</p>`;return done()}
  const isAr=/[\u0600-\u06ff]/.test(q),a=nAr(q,''),r=nRo(q).trim(),n=nEn(q).trim(),qa=a.replace(/^سوره /,'');
  const sm=SUR.filter(s=>isAr?nAr(s.ar,'').includes(qa):r.length>1&&(nRo(s.name).replace(/ /g,'').includes(r.replace(/ /g,''))||nEn(s.mean).includes(n)));
  const X=searchIndex(),hit=[];let total=0;
  if(isAr?a.length>1:n.length>2)for(let i=1;i<=NV;i++){const x=X[i];if(isAr?(x[0].includes(a)||x[1].includes(a)):(x[4].includes(' '+n)||x[2].includes(' '+r)||x[3].includes(' '+r))){total++;if(hit.length<120)hit.push(i)}}
  h=(sm.length?grp(sm.length===1?'Surah':sm.length+' surahs',sm.slice(0,24).map(suHTML).join('')):'')+(total?grp(`${total} ayah${total>1?'s':''}${total>120?', first 120 shown':''}`,rows(hit)):'');
  body.innerHTML=h||'<p class="empty">Nothing matched. Try a surah name, an ayah number, words in any language, or a reference such as 36:1.</p>';
  if(!isAr&&n)body.querySelectorAll('.ay').forEach(e=>{const i=+e.dataset.i,t=e.querySelector('.ay-m');for(const k of ['mean','en','pron']){const s=raw(k,i),p=s.toLowerCase().indexOf(q.toLowerCase());if(p>=0){const b=Math.max(0,p-18);t.innerHTML=(b?'…':'')+esc(s.slice(b,p))+'<mark>'+esc(s.slice(p,p+q.length))+'</mark>'+esc(s.slice(p+q.length,p+q.length+90));break}}});
  done()}
let qt;$('#q').addEventListener('input',()=>{clearTimeout(qt);qt=setTimeout(renderIndex,110)});
$('#q').addEventListener('keydown',e=>{if(e.key==='Enter'){clearTimeout(qt);renderIndex();(body.querySelector('.ay-g')||body.querySelector('.suh'))?.click()}});
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;tab=b.dataset.tab;$('#q').value='';touched=0;renderIndex()});
/* keep the library beside the book on wide screens, or fold it away */
function dock(on,keep=true){on=on&&canDock();if(on===docked())return;document.body.classList.toggle('docked',on);if(keep){S.nav=on;if(on)S.pin=true;save()}lib.classList.toggle('on',on);$('#scrim').classList.remove('on');navButtons();if(on){$('#q').value='';touched=0;renderIndex()}}
function navButtons(){const d=docked(),p=$('#pinBtn');p.hidden=!canDock();p.setAttribute('aria-pressed',d);p.title=p.ariaLabel=d?'Unpin from the page':'Keep open beside the book';const t=$('#libTab');t.setAttribute('aria-expanded',lib.classList.contains('on'));t.ariaLabel=t.title=d?'Hide the library':'Open the library'}
