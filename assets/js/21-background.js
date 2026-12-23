"use strict";
/* ===== Background: built-in scenes, the reader's own pictures, brightness, blur and overlay =====
   To add a scene: put name.webp and name-thumb.webp (360 x 202) in assets/images/backgrounds and add a line here. */
const BG_DIR='assets/images/backgrounds/';
const SCENES=[['stone','Warm stone'],['emerald-mosque','Emerald mosque'],['lantern-arcade','Lantern arcade'],['gilded-emerald','Gilded emerald'],['sapphire-dome','Sapphire dome'],['desert-dusk','Desert dusk'],['carved-ivory','Carved ivory']];
const BG_DEFAULT={id:'stone',bright:100,blur:0,overlay:0};
const Bg=(()=>{
  const cv=$('#bg'),pics=new Map(),MAX=2560,LIMIT=12;let own=[],draft=null,job=0;
  /* the reader's pictures stay in this browser (IndexedDB); nothing is sent anywhere */
  const DB=(()=>{let d;const open_=()=>d||(d=new Promise((ok,no)=>{const r=indexedDB.open('ziyaara-quran',1);r.onupgradeneeded=()=>r.result.createObjectStore('backgrounds',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})),
      run=async(mode,f)=>{const db=await open_();return new Promise((ok,no)=>{const t=db.transaction('backgrounds',mode),q=f(t.objectStore('backgrounds'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)})};
    return{all:()=>run('readonly',s=>s.getAll()),put:x=>run('readwrite',s=>s.put(x)),del:id=>run('readwrite',s=>s.delete(id))}})();
  const now=()=>({...BG_DEFAULT,...S.bg}),surface=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
  const picture=url=>new Promise((ok,no)=>{const i=new Image();i.decoding='async';i.onload=()=>ok(i);i.onerror=()=>no(Error('picture'));i.src=url});
  function source(id){ // full picture, loaded once
    if(!pics.has(id)){const o=own.find(x=>x.id===id),u=o?o.url:SCENES.some(s=>s[0]===id)?asset(BG_DIR+id+'.webp'):null;const p=u?picture(u):Promise.reject(Error('missing'));pics.set(id,p);p.catch(()=>pics.delete(id));
      const keep=new Set([id,now().id,draft&&draft.id]);for(const k of pics.keys())if(pics.size>3&&!keep.has(k))pics.delete(k)}
    return pics.get(id)}
  /* soften on a small copy: cheap, and drawn once instead of on every frame */
  function soften(src,w,h,s){const k=Math.max(1,s/2);let a=surface(w/k,h/k);let x=a.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(src,0,0,a.width,a.height);
    for(const [dx,dy] of [[1,0],[0,1],[1,0],[0,1]]){const b=surface(a.width,a.height),y=b.getContext('2d'),q=s/k/1.41;let sum=0;for(let i=0;i<=8;i++){const o=i%2?(i+1)/2:-i/2,g=Math.exp(-o*o/(2*q*q));sum+=g;y.globalAlpha=g/sum;y.drawImage(a,o*dx,o*dy)}a=b}
    return a}
  /* one recipe for the page, the preview and the saved choice. seen = width of the area on screen, so blur looks the same everywhere */
  async function paint(c,o,w,h,seen,small){const src=o.id==='stone'?Scene.draw(w,h,S.night):small&&!o.blur&&w<=360?await picture(thumb(o.id)).catch(()=>source(o.id)):await source(o.id);
    const iw=src.naturalWidth||src.width,ih=src.naturalHeight||src.height,k=o.id==='stone'?1:Math.min(1,Math.max(w/iw,h/ih)),W=Math.round(iw*k),H=Math.round(ih*k),s=o.blur*Math.max(W/seen,.05)*(iw/ih>w/h?h*iw/ih/W:1);
    const t=surface(W,H),x=t.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(o.blur?soften(src,W,H,s):src,0,0,W,H);
    const b=o.bright/100*(S.night&&o.id!=='stone'?.72:1);if(b<1){x.fillStyle=`rgba(0,0,0,${1-b})`;x.fillRect(0,0,W,H)}else if(b>1){x.globalCompositeOperation='lighter';x.globalAlpha=b-1;x.drawImage(t,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over'}
    if(o.overlay){x.fillStyle=`rgba(3,24,18,${o.overlay/100})`;x.fillRect(0,0,W,H)}
    return()=>{c.width=W;c.height=H;c.getContext('2d').drawImage(t,0,0)}}
  async function show(){const id=++job,o=now(),w=app.clientWidth,h=app.clientHeight,d=Math.min(1.5,devicePixelRatio||1);
    try{const put=await paint(cv,o,w*d,h*d,w);if(id!==job)return;put();app.dataset.scene=o.id==='stone'?'stone':'picture'}
    catch(e){if(id!==job||o.id==='stone')return;if(own.length||!/^own/.test(o.id))toast('That background could not be loaded, so the default is shown.');const put=await paint(cv,{...BG_DEFAULT},w,h,w);put();app.dataset.scene='stone'}}
  const thumb=id=>{const o=own.find(x=>x.id===id);return o?o.small:asset(BG_DIR+id+'-thumb.webp')};
  /* ----- the panel ----- */
  const name=id=>(SCENES.find(s=>s[0]===id)||['','Your picture'])[1];let stoneThumb='';
  function render(){if(!stoneThumb){const c=Scene.draw(360,202,false);stoneThumb=c.toDataURL('image/jpeg',.85)}
    const o=draft,tile=(id,n,del)=>`<div class="bgt${o.id===id?' on':''}"><button data-bg="${id}" aria-pressed="${o.id===id}"><img src="${id==='stone'?stoneThumb:thumb(id)}" alt="" width="180" height="101" loading="lazy"><span>${esc(n)}</span></button>${del?`<button class="bgx" data-bgdel="${id}" aria-label="Delete ${esc(n)}"><svg class="i"><use href="#i-close"/></svg></button>`:''}</div>`,
      range=(k,l,a,b,u)=>`<div class="field"><div class="lab"><label for="bg-${k}" style="margin:0">${l}</label><output id="bgo-${k}">${o[k]}${u}</output></div><input type="range" id="bg-${k}" data-bgk="${k}" data-u="${u}" min="${a}" max="${b}" step="1" value="${o[k]}" style="--p:${(o[k]-a)/(b-a)*100}%"></div>`;
    $('#bgBody').innerHTML=`<h3 class="sec">Scenes</h3><div class="bgg">${SCENES.map(s=>tile(...s)).join('')}</div><h3 class="sec">Your pictures</h3><div class="bgg">${own.map(x=>tile(x.id,x.name,true)).join('')}<label class="bgup" tabindex="0"><svg class="i"><use href="#i-plus"/></svg><span>Add a picture</span><input type="file" id="bgFile" accept="image/*"></label></div><p class="hint">Pictures stay in this browser and are not sent anywhere.</p>
     <h3 class="sec">Adjust</h3>${range('bright','Brightness',30,140,'%')}${range('blur','Blur',0,24,' px')}${range('overlay','Overlay opacity',0,85,'%')}<button class="btn sec2" id="bgReset">Reset to default</button>`;preview()}
  let pj=0,pt=0;function preview(){const id=++pj,f=$('#bgPrev'),c=$('#bgCan'),o={...draft},w=f.clientWidth,h=f.clientHeight;$('#bgName').textContent=name(o.id);const same=JSON.stringify(o)===JSON.stringify(now());$('#bgApply').disabled=same;$('#bgApply').textContent=same?'In use':'Apply background';
    paint(c,o,w*1.5,h*1.5,app.clientWidth,true).then(put=>{if(id===pj)put()}).catch(()=>{if(id===pj)toast('That picture could not be opened.')})}
  function openIt(){draft=now();$('#bgPrev').style.aspectRatio=Math.max(1.35,Math.min(2.1,app.clientWidth/app.clientHeight));render()}
  function apply(o){S.bg=o;save();draft={...o};show();preview();if($('#bgNow'))renderSettings()}
  async function add(file){if(!file)return;if(!/^image\//.test(file.type)&&!/\.(jpe?g|png|webp|gif|avif|bmp)$/i.test(file.name))return toast('Choose a picture file, such as a JPG, PNG or WebP.');if(own.length>=LIMIT)return toast(`You can keep ${LIMIT} pictures. Delete one first.`);
    let u=URL.createObjectURL(file),im;try{im=await picture(u)}catch(e){URL.revokeObjectURL(u);return toast(/hei[cf]/i.test(file.type+file.name)?'This browser cannot open HEIC photos. Save the photo as a JPG and try again.':'That picture could not be opened.')}
    const iw=im.naturalWidth,ih=im.naturalHeight;if(!iw||!ih){URL.revokeObjectURL(u);return toast('That picture could not be opened.')}
    const k=Math.min(1,MAX/Math.max(iw,ih)),big=surface(iw*k,ih*k),x=big.getContext('2d');x.fillStyle='#0a2a20';x.fillRect(0,0,big.width,big.height);x.imageSmoothingQuality='high';x.drawImage(im,0,0,big.width,big.height);URL.revokeObjectURL(u);
    const sm=surface(360,202),y=sm.getContext('2d'),q=Math.max(360/iw,202/ih);y.imageSmoothingQuality='high';y.drawImage(big,(360-iw*q)/2,(202-ih*q)/2,iw*q,ih*q);
    const blob=await new Promise(r=>big.toBlob(r,'image/jpeg',.88)),rec={id:'own'+Date.now(),name:file.name.replace(/\.[^.]+$/,'').slice(0,40)||'Your picture',blob,small:sm.toDataURL('image/jpeg',.8)};
    own.push({...rec,url:URL.createObjectURL(blob)});draft={...draft,id:rec.id};render();
    try{await DB.put(rec)}catch(e){toast('This browser will not store the picture, so it lasts until you close the page.')}}
  async function del(id){const o=own.find(x=>x.id===id);if(!o)return;own=own.filter(x=>x!==o);pics.delete(id);try{await DB.del(id)}catch(e){}if(draft.id===id)draft={...draft,id:now().id===id?BG_DEFAULT.id:now().id};if(now().id===id)apply({...BG_DEFAULT});URL.revokeObjectURL(o.url);render()}
  const P=$('#bgPanel');
  P.addEventListener('click',e=>{const t=e.target.closest('[data-bg]'),d=e.target.closest('[data-bgdel]');if(d)return del(d.dataset.bgdel);if(t){draft={...draft,id:t.dataset.bg};P.querySelectorAll('.bgt').forEach(x=>{const on=x.firstElementChild.dataset.bg===draft.id;x.classList.toggle('on',on);x.firstElementChild.setAttribute('aria-pressed',on)});return preview()}
    if(e.target.id==='bgApply'){apply({...draft});return toast('Background applied.')}if(e.target.id==='bgCancel')return closePanels();if(e.target.id==='bgReset'){apply({...BG_DEFAULT});render();toast('The default background is back.')}});
  P.addEventListener('input',e=>{const r=e.target,k=r.dataset.bgk;if(!k)return;draft[k]=+r.value;$('#bgo-'+k).textContent=r.value+r.dataset.u;r.style.setProperty('--p',(r.value-r.min)/(r.max-r.min)*100+'%');clearTimeout(pt);pt=setTimeout(preview,30)});
  P.addEventListener('change',e=>{if(e.target.id==='bgFile'){add(e.target.files[0]);e.target.value=''}});
  P.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.bgup')){e.preventDefault();$('#bgFile').click()}});
  for(const t of['dragover','drop'])P.addEventListener(t,e=>{e.preventDefault();if(t==='drop')add(e.dataTransfer.files[0])});
  async function start(){try{own=(await Promise.race([DB.all(),new Promise((_,no)=>setTimeout(no,1500))])).map(x=>({...x,url:URL.createObjectURL(x.blob)}))}catch(e){own=[]}return show()}
  return{start,show,open:openIt,add,name:()=>{const o=own.find(x=>x.id===now().id);return o?o.name:name(now().id)},get own(){return own},get draft(){return draft},now};
})();
