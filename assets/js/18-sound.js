"use strict";
/* ===== Sound: real recordings held inside this file =====
   bismillah   recitation by Mishary bin Rashid Alafasy, unaltered (QuranHub, public domain)
   turn1..3    single page turns, riffle = several pages, hold = a page being moved; made from Kenney's paper recordings (CC0) */
const Sound=(()=>{
  let ctx,out,ready={},voice=null,vi=0,lastAt=0,bed=null,bis=null;const b64=id=>{const s=atob(document.getElementById('a-'+id).textContent.trim()),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a.buffer};
  function unlock(){ // browsers allow sound only from a tap, click or key: call this inside one
    try{if(!ctx){ctx=new(window.AudioContext||window.webkitAudioContext)();out=ctx.createGain();out.gain.value=S.volume;out.connect(ctx.destination)}
      if(ctx.state!=='running')ctx.resume();return true}catch(e){return false}}
  const off=()=>{const O=window.OfflineAudioContext||window.webkitOfflineAudioContext;return new O(2,1,44100)}; // can decode before the first tap
  const FILES={bismillah:'bismillah.mp3',turn1:'page-turn-1.mp3',turn2:'page-turn-2.mp3',turn3:'page-turn-3.mp3',riffle:'page-riffle.mp3',hold:'page-hold.mp3'};
  const bytes=async id=>{if(document.getElementById('a-'+id))return b64(id);const r=await fetch('assets/audio/'+FILES[id]);if(!r.ok)throw Error(r.status);return r.arrayBuffer()};
  const load=id=>ready[id]||(ready[id]=bytes(id).then(a=>new Promise((ok,no)=>{const p=(ctx||off()).decodeAudioData(a,ok,no);p?.catch?.(no)})).catch(e=>{if(location.protocol==='file:')return{file:'assets/audio/'+FILES[id]};delete ready[id];throw e})); // opened straight from a folder, browsers only allow plain playback
  const warm=()=>{if(ctx)['turn1','turn2','turn3','riffle','hold'].forEach(k=>load(k).catch(()=>{}))};
  const fade=(v,s)=>{if(!v)return;try{const t=ctx.currentTime;v.g.gain.cancelScheduledValues(t);v.g.gain.setValueAtTime(v.g.gain.value,t);v.g.gain.linearRampToValueAtTime(0,t+s);v.n.stop(t+s+.02)}catch(e){}};
  const duck=()=>bis?.4:1; // the recitation always stays in front
  function plain(buf,gain,loop){const a=new Audio(buf.file),none=()=>{};a.volume=Math.min(1,gain*S.volume);a.loop=loop;a.play().catch(none);const n={stop(){a.pause()}};a.onended=()=>n.onended&&n.onended();return{n,g:{gain:{value:gain,cancelScheduledValues:none,setValueAtTime:none,linearRampToValueAtTime:none,setTargetAtTime(v){a.volume=Math.min(1,Math.max(0,v*S.volume))}}}}}
  function play(buf,gain,rate=1,from=0,loop=false){if(buf.file)return plain(buf,gain,loop);const n=ctx.createBufferSource(),g=ctx.createGain();n.buffer=buf;n.loop=loop;n.playbackRate.value=rate;const t=ctx.currentTime;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+.03);n.connect(g).connect(out);n.start(t,from);return{n,g}}
  /* one page turn. D: seconds the sheet takes; from: how far it has already travelled (0 to 1) */
  function turn(D=1.15,from=0,kind){if(!S.pageSound||!ctx||ctx.state!=='running')return;const now=performance.now();if(now-lastAt<130)return;lastAt=now;hold(0);
    const id=kind||'turn'+(vi=vi%3+1);load(id).then(b=>{if(performance.now()-now>220)return;fade(voice,.07);const len=kind?1.6:1.17;let a=0,z=1;for(let i=0;i<14;i++){const m=(a+z)/2;m*m*m*(10-15*m+6*m*m)<from?a=m:z=m}
      const rate=Math.max(.8,Math.min(1.5,len*(1-a)/D)),v=voice=play(b,.5*duck(),rate,a*len);v.n.onended=()=>{if(voice===v)voice=null}}).catch(()=>{})}
  /* quiet rustle that follows the speed of a dragged page */
  function hold(speed){if(!ctx||ctx.state!=='running')return;const lv=S.pageSound?Math.min(.13,Math.abs(speed)*.075)*duck():0;
    if(!bed){if(lv<.012)return;bed={pending:true};load('hold').then(b=>{if(bed?.pending)bed=play(b,0,.92,Math.random()*.5,true)}).catch(()=>bed=null);return}
    if(bed.g){bed.g.gain.setTargetAtTime(lv,ctx.currentTime,lv?.05:.035);clearTimeout(bed.off);if(!lv){const b=bed;b.off=setTimeout(()=>{if(bed===b){fade(b,.05);bed=null}},160)}}}
  /* the whole Bismillah, once. Resolves when it ends; null when it is off or cannot play */
  async function bismillah(){if(!S.bismillah||!unlock())return null;try{const b=await Promise.race([load('bismillah'),new Promise((_,no)=>setTimeout(no,2500))]);
      if(ctx.state!=='running')await Promise.race([ctx.resume(),new Promise(r=>setTimeout(r,600))]);if(ctx.state!=='running')return null;
      stopBis(.05);const v=bis=play(b,1.15);document.body.classList.add('reciting');v.sec=b.duration;v.done=new Promise(r=>v.n.onended=()=>{if(bis===v){bis=null;document.body.classList.remove('reciting')}r()});warm();return v}catch(e){return null}}
  function stopBis(s=.6){if(!bis)return;const v=bis;bis=null;document.body.classList.remove('reciting');fade(v,s)}
  return{unlock,warm,ready(){if(S.bismillah)load('bismillah').catch(()=>{delete ready.bismillah});if(S.pageSound)load('riffle').catch(()=>{delete ready.riffle})},turn,hold,bismillah,stopBis,get reciting(){return !!bis},volume(v){if(out)out.gain.setTargetAtTime(v,ctx.currentTime,.03);Audio_._el.volume=v},_s:()=>({state:ctx?.state,voice:!!voice,bis:!!bis,bed:!!bed})};
})();
for(const t of ['pointerup','keydown','click'])addEventListener(t,()=>{if(S.pageSound||S.bismillah){Sound.unlock();if(open)Sound.warm()}},{passive:true});
