"use strict";
/* ===== Recitation (streams ayah by ayah; needs internet) =====
   Add a reciter: [name, everyayah.com folder, backup path on cdn.islamic.network or null] */
const RECITERS=[['Mishary Rashid Alafasy','Alafasy_128kbps','128/ar.alafasy'],['Mahmoud Khalil Al-Husary','Husary_128kbps','128/ar.husary'],['Abdul Basit (Murattal)','Abdul_Basit_Murattal_192kbps','192/ar.abdulbasitmurattal'],['Mohamed Siddiq Al-Minshawi','Minshawy_Murattal_128kbps','128/ar.minshawi'],['Abdurrahman As-Sudais','Abdurrahmaan_As-Sudais_192kbps','192/ar.abdurrahmaansudais'],['Maher Al-Muaiqly','MaherAlMuaiqly128kbps','128/ar.mahermuaiqly'],['Abu Bakr Ash-Shatri','Abu_Bakr_Ash-Shaatree_128kbps','128/ar.shaatree'],['Saood Ash-Shuraym','Saood_ash-Shuraym_128kbps',null]];
const Audio_=(()=>{
  const el=new Audio(),pre=new Audio();el.preload=pre.preload='auto';let i=0,tryN=0,bis=false,want=false;
  const p3=n=>String(n).padStart(3,'0');
  const urls=n=>{const r=RECITERS[S.reciter]||RECITERS[0],v=V[n];return[`https://everyayah.com/data/${r[1]}/${p3(v.s)}${p3(v.a)}.mp3`,r[2]&&`https://cdn.islamic.network/quran/audio/${r[2]}/${n}.mp3`].filter(Boolean)};
  const load=()=>{const n=bis?1:i;el.src=urls(n)[tryN];el.playbackRate=S.rate;el.volume=S.volume;const p=el.play();if(p)p.catch(e=>{if(e.name==='NotAllowedError'){want=false;ui('Press play to start.')}})};
  function play(n,withBis=true){Sound.stopBis();i=n;tryN=0;want=true;bis=withBis&&V[n].a===1&&V[n].s!==1&&V[n].s!==9;load();ui('Loading recitation');sync();follow()}
  let ft;function follow(){clearTimeout(ft);mark(document);if(open&&(busy||Turn.busy()))ft=setTimeout(()=>{if(want)follow()},250);else if(open){const p=posOf(i);if(!eq(p,cur.l)&&!eq(p,cur.r)){const n=step(1);if(n&&(eq(p,n.l)||eq(p,n.r)))flip(1);else goTo(p);ft=setTimeout(()=>{if(want)follow()},400)}else reveal(i)}}
  function ended(){if(bis){bis=false;tryN=0;load();return}
    if(S.repeat==='ayah'){el.currentTime=0;el.play();return}
    const s=SUR[V[i].s-1];if(S.repeat==='surah'&&V[i].a===s.count)return play(s.first);
    if(i<NV)play(i+1);else{want=false;ui('')}}
  el.addEventListener('ended',ended);
  el.addEventListener('playing',()=>{ui('');const n=bis?i:i+1;if(n<=NV)pre.src=urls(n)[0]});
  el.addEventListener('pause',()=>ui(''));
  el.addEventListener('error',()=>{if(!want||!el.src)return;const n=bis?1:i;if(++tryN<urls(n).length)load();else{want=false;tryN=0;ui('Recitation did not load. Check your internet connection, then press play.');toast('Recitation did not load. Check your internet connection.')}});
  function ui(msg){const on=want&&!el.paused;$('#playBtn').innerHTML=ic(on?'pause':'play');$('#playBtn').setAttribute('aria-label',on?'Pause recitation':'Play recitation');
    if(i)$('#pStat').textContent=msg||`${on?'Reciting':'Paused at'} ${SUR[V[i].s-1].name} ${V[i].s}:${V[i].a}`;else if(msg)$('#pStat').textContent=msg}
  function sync(){const v=V[i];fillAyah(v.s);$('#pSurah').value=v.s;$('#pAyah').value=v.a}
  return{play,get i(){return i},get active(){return i},get playing(){return want&&!el.paused},
    pause(){want=false;el.pause();ui('')},toggle(){if(want&&!el.paused){want=false;el.pause()}else if(i&&el.src&&!el.error&&el.currentTime>0){want=true;el.play();}else play(i||anchorOf(here()))},
    move(d){const n=Math.min(NV,Math.max(1,(i||anchorOf(here()))+d));play(n,false)},rate(){el.playbackRate=S.rate},select(n){const was=want&&!el.paused;if(was)play(n);else{i=n;el.removeAttribute('src');sync();ui('');goTo(posOf(n),n);mark(document)}},reload(){if(i){const was=want&&!el.paused;if(was)play(i,false);else el.removeAttribute('src')}},_el:el};
})();
function mark(root){const i=Audio_?.active;if(root===document){tv++;if(open)prefetch()}root.querySelectorAll('.playing').forEach(e=>e.classList.remove('playing'));if(i)root.querySelectorAll(`[data-v="${i}"]`).forEach(e=>e.classList.add('playing'));root.querySelectorAll('.sel').forEach(e=>e.classList.remove('sel'));if(S.cur&&S.cur!==i)root.querySelectorAll(`.v[data-v="${S.cur}"]`).forEach(e=>e.classList.add('sel'));if(root===document)updateNav(true)}
function fillAyah(s){const e=$('#pAyah');if(+e.dataset.s===s)return;e.dataset.s=s;e.innerHTML=Array.from({length:SUR[s-1].count},(_,a)=>`<option value="${a+1}">Ayah ${a+1}</option>`).join('')}
function showPlayer(on){const p=$('#player');if(p.hidden===!on)return;p.hidden=!on;$('#listen').setAttribute('aria-expanded',on);if(on&&!Audio_.active){const v=V[anchorOf(here())];fillAyah(v.s);$('#pSurah').value=v.s;$('#pAyah').value=v.a;$('#pStat').textContent='Choose an ayah, then press play.'}relayout()}
$('#pSurah').innerHTML=SUR.map(s=>`<option value="${s.n}">${s.n}. ${s.name}</option>`).join('');
$('#pReciter').innerHTML=RECITERS.map((r,i)=>`<option value="${i}">${r[0]}</option>`).join('');$('#pReciter').value=S.reciter;
$('#pSurah').onchange=e=>{fillAyah(+e.target.value);Audio_.select(idx(+e.target.value,1))};
$('#pAyah').onchange=e=>Audio_.select(idx(+$('#pSurah').value,+e.target.value));
$('#pReciter').onchange=e=>{S.reciter=+e.target.value;save();Audio_.reload()};
const repUI=()=>{$('#repTxt').textContent={off:'Off',ayah:'Ayah',surah:'Surah'}[S.repeat];$('#repBtn').setAttribute('aria-pressed',S.repeat!=='off');$('#rateBtn').textContent=S.rate+'×'};
