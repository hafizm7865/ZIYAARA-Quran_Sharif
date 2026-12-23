"use strict";
/* ===== Panels, buttons, keys ===== */
let lastFocus;const PANEL_ON='body:not(.docked) .panel.on, .panel.on:not(#index)';
function openPanel(id){hidePop();if(id==='index'&&docked()){return}lastFocus=document.activeElement;closePanels(true);$('#'+id).classList.add('on');$('#scrim').classList.add('on');if(id==='index'){touched=0;$('#q').value='';renderIndex();navButtons()}else if(id==='bgPanel')Bg.open();else renderSettings()}
function closePanels(keep){const was=$(PANEL_ON);$$('.panel').forEach(p=>{if(!(p===lib&&docked()))p.classList.remove('on')});$('#scrim').classList.remove('on');if(was&&!keep&&lastFocus)lastFocus.focus({preventScroll:true});navButtons()}
$('#scrim').onclick=()=>closePanels();
const resume=()=>openBook(S.last>1?posOf(S.last):posOf(1));
$('#openBtn').onclick=resume;$('#flipBtn').onclick=()=>{if(!busy)turnBook()};$('#startBtn').onclick=()=>openBook(posOf(1));
function full(){const d=document,el=d.documentElement;if(d.fullscreenElement||d.webkitFullscreenElement)(d.exitFullscreen||d.webkitExitFullscreen).call(d);else if(el.requestFullscreen||el.webkitRequestFullscreen)Promise.resolve((el.requestFullscreen||el.webkitRequestFullscreen).call(el)).catch(()=>toast('Full screen is blocked here.'));else toast('This browser does not support full screen.')}
document.addEventListener('fullscreenchange',()=>{app.classList.toggle('fs',!!document.fullscreenElement);if(document.fullscreenElement){if(docked()){fsDock=true;dock(false,false)}}else if(fsDock){fsDock=false;dock(true,false)}app.classList.remove('idle');wake()});
let fsDock=false;let it;function wake(){app.classList.remove('idle');clearTimeout(it);if(app.classList.contains('fs')&&open)it=setTimeout(()=>{if(!$(PANEL_ON)&&$('#pop').hidden&&$('#player').hidden)app.classList.add('idle')},2800)}
['pointermove','keydown','pointerdown'].forEach(t=>addEventListener(t,wake,{passive:true}));
const ACT={index(){if(docked())return dock(false);if(canDock()&&S.pin)return dock(true);openPanel('index')},pin(){if(docked()){dock(false);S.pin=false;save()}else{closePanels(true);dock(true)}},search(){if(!docked()){if(canDock()&&S.pin)dock(true);else openPanel('index')}let n=0;const f=()=>{$('#q').focus({preventScroll:true});if(document.activeElement!==$('#q')&&n++<20)setTimeout(f,40)};setTimeout(f,40)},settings(){openPanel('settings')},background(){openPanel('bgPanel')},closepanel(){closePanels()},closenav(){docked()?dock(false):closePanels()},night,full,
  zoom(){if(!open||G.fitZ>.985)return;S.zoom=(cam.goal?cam.goal.z:cam.z)<.99?'in':'out';save();const c=cam.z;const z=S.zoom==='in'?1:G.fitZ;camGo(z,z===1?limY(1):0,560)},next(){flip(1)},prev(){flip(-1)},closebook(){closeBook()},bookmark(){const p=here();if(p.m<1||p.m>NP)return toast('Open a page of the Quran to bookmark it.');toggleMark(anchorOf(p))},
  player(){showPlayer($('#player').hidden)},aplay(){Audio_.toggle()},aprev(){Audio_.move(-1)},anext(){Audio_.move(1)},
  repeat(){S.repeat={off:'ayah',ayah:'surah',surah:'off'}[S.repeat];save();repUI()},rate(){S.rate={'0.75':1,'1':1.25,'1.25':1.5,'1.5':.75}[S.rate]||1;save();repUI();Audio_.rate()}};
document.addEventListener('click',e=>{const l=e.target.closest('[data-layer]'),b=e.target.closest('[data-act]');if(l)toggleLayer(l.dataset.layer);else if(b)ACT[b.dataset.act]?.();
  if(e.detail===0&&e.target.closest('.ribbon'))toggleMark(+e.target.closest('.ribbon').dataset.rib);if(!e.target.closest('.pop,.stage'))hidePop()});
addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(!$('#pop').hidden)return hidePop();return closePanels()}
  if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,select,textarea')||$(PANEL_ON))return;
  const k=e.key,on=e.target.closest('button');if((k===' '||k==='Enter')&&on)return;
  if(!open){if(k==='Enter'||k==='ArrowLeft'||k===' ')resume();if(k==='/'){e.preventDefault();ACT.search()}return}
  const m={ArrowLeft:ACT.next,PageDown:ACT.next,' ':()=>scrollBy_(G.vh*.8)||ACT.next(),ArrowRight:ACT.prev,PageUp:ACT.prev,Home:()=>goTo(posOf(1)),End:()=>goTo(posOf(START.page[NP])),'/':ACT.search,b:ACT.bookmark,n:night,f:full,z:()=>ACT.zoom(),ArrowDown:()=>scrollBy_(90),ArrowUp:()=>scrollBy_(-90),p:()=>{showPlayer(true);Audio_.toggle()}}[k.length===1?k.toLowerCase():k];
  if(m){e.preventDefault();m()}});
const scr=$('#scrub');scr.addEventListener('input',()=>{const m=+scr.value;scr.style.setProperty('--p',(m-1)/(NP-1)*100+'%');$('#progOut').textContent=innerWidth<640?`${m} / ${NP}`:`Page ${m}, ${SUR[V[START.page[m]].s-1].name}`});
scr.addEventListener('change',()=>goTo(at(+scr.value)));
let bz;addEventListener('resize',()=>{if(docked()&&!canDock())dock(false,false);else if(S.nav&&!docked()&&canDock()&&!document.fullscreenElement)dock(true,false);navButtons();clearTimeout(bz);bz=setTimeout(()=>{if(Bg.now().id==='stone')backdrop()},250)});
let rz,sz='';new ResizeObserver(()=>{const k=stage.clientWidth+'x'+stage.clientHeight;if(k===sz)return;clearTimeout(rz);rz=setTimeout(()=>{sz=stage.clientWidth+'x'+stage.clientHeight;if(G.key!==sz){G.key=sz;const n=()=>busy?setTimeout(n,150):relayout();n()}},90)}).observe(stage);

$('#libE').innerHTML=Art.emblem();$('#tBis').textContent=raw('uth',1);
