"use strict";
/* ===== Geometry =====
   A sheet has one fixed size, like paper. A camera looks at it: far enough to see the whole page, or closer to read.
   The page layout never depends on how much of the sheet happens to be on screen. */
const stage=$('#stage'),book=$('#book'),app=$('#app'),meas=$('#measure');
let G={},open=false,cur={r:null,l:null},busy=false,ver=0;
const N=()=>G.n;
function geometry(){
  const w=stage.clientWidth,h=stage.clientHeight,single=w<820||w/h<1.05,n=single?9:14,on=['hi','ro','ar'].filter(l=>S.layers[l]);
  let W=single?w-22:Math.min((w-(w<1200?64:110))/2,900);
  const o0=W>=420?6:4,b0=W>=420?17:10,cols=on.length>1&&(W-2*(o0+b0+4))/on.length>=132;
  let H=cols||!single||W>=560?Math.max(h-(single?22:36),W/.665):h-22; // phones: the sheet is the size of the screen
  if(!single&&h-36>W/.8)H=Math.max(h-36,W/.72);
  W=Math.floor(W/n)*n;H=Math.round(H);if((H-h)%2)H--;
  const big=W>=420,o=big?6:4,b=big?17:10,top=big?36:31,bot=big?27:25,px=o+b+4,cw=W-2*px;
  const sub=cols?21:0,pt=o+top+4+sub+(cols?9:10),ch=H-pt-(o+bot+4)-7,base=cols?(on.length===3?12.35:13.2)*Math.max(.86,(cw/678)):16;
  G={single,W,H,o,b,top,bot,px,pt,cw,ch,n,on,cols,sub,base,panel:Math.round(Math.min(H*.15,W*.21)),key:w+'x'+h,fitZ:Math.min(1,(h-(single?16:26))/H),vw:w,vh:h};
  const R=document.documentElement.style,set=(k,v)=>R.setProperty('--'+k,v),z=S.size;
  for(const k of ['W','H','px','pt','cw','ch'])set(k,G[k]+'px');
  const ar=cols?1.5:1.62;set('arf',base*ar*z.ar+'px');set('lhA',base*ar*(S.script==='ind'?1.72:1.76)*z.ar*(cols?1:1.06)+'px');
  for(const [l,k] of [['hi','hif'],['ro','rof'],['en','enf']]){set(k,base*z[l]*(l==='en'&&cols?1.04:1)+'px');set('lh'+l,base*z[l]*(cols?1.29:1.36)*(l==='en'&&cols?1.04:1)+'px')}
  set('eb',base/(cols?14.1:15.5)+'px');set('hdt',o+4+'px');set('hdh',top-8+'px');set('ftb',o+(bot-23)/2+'px');set('subt',o+top+4+'px');
  set('quran',S.script==='ind'?'"Ziyaara Naskh","Amiri Quran",serif':'"Amiri Quran","Ziyaara Naskh",serif');
  set('grid',cols?colFr().map(x=>x+'fr').join(' '):'1fr');paint();
}
const colFr=()=>G.on.length===3?[36,30,34]:G.on.includes('ar')?[50,50]:[52,48];
/* Paper and border are drawn once to a bitmap, so turning a page never has to redraw them */
let paintId=0,paintKey='';const bmp={},art={};
async function bitmap(key,w,h,svg,paper){
  const id=paintId,d=Math.min(3,Math.max(1,devicePixelRatio||1),Math.sqrt(5e6/(w*h))),c=document.createElement('canvas');c.width=Math.round(w*d);c.height=Math.round(h*d);const x=c.getContext('2d');x.scale(c.width/w,c.height/h);
  if(typeof svg==='string'){const im=new Image();im.src='data:image/svg+xml,'+encodeURIComponent(svg);try{await im.decode()}catch(e){return}if(id!==paintId)return;if(paper)Art.paper(x,w,h,S.night);x.drawImage(im,0,0,w,h)}else svg(x);
  art[key]=c;await new Promise(r=>c.toBlob(b=>{if(id!==paintId||!b)return r();const u=URL.createObjectURL(b);document.documentElement.style.setProperty('--'+key,`url("${u}")`);if(bmp[key])setTimeout(URL.revokeObjectURL,4000,bmp[key]);bmp[key]=u;r()},paper||key==='endp'?'image/jpeg':'image/png',.95));
}
let painted=Promise.resolve();
function paint(){
  const n=S.night,R=document.documentElement.style,g=n?'#b48f49':'#b48a35',set=(k,s)=>R.setProperty('--'+k,Art.uri(s));
  document.documentElement.dataset.theme=n?'night':'day';$('#nightBtn').setAttribute('aria-pressed',n);ver++;
  const {W,H}=G,fr=G.cols?colFr():null,key=[W,H,G.on,G.cols,n].join();if(key===paintKey)return;paintId++;paintKey=key;
  const pages={frame:Art.border(G,fr,n,true),plain:Art.border(G,null,n,false),frame2:Art.frame2(W,H,14,n?'#cfa95a':'#d9b767',n?'#0c2d22':'#0f4a38','none')},jobs=[];
  for(const k in pages){set(k,pages[k]);jobs.push(bitmap(k,W,H,pages[k],true))}
  const ph=G.panel,pw=G.cw;R.setProperty('--pah',ph+'px');
  const more={panel:[pw,ph,Art.carpet(pw,ph,n)],banner:[G.cw-16,50,Art.banner(G.cw-16,50,'#d9b767',n?'#0d3a2b':'#0f4a38')],endmark:[120,22,Art.endmark(g)]};
  for(const k in more){set(k,more[k][2]);jobs.push(bitmap(k,...more[k]))}
  jobs.push(bitmap('endp',W,H,x=>{const q=x.createLinearGradient(0,0,W,H);q.addColorStop(0,'#125340');q.addColorStop(1,'#0a3428');x.fillStyle=q;x.fillRect(0,0,W,H);x.strokeStyle='#e6c980';x.globalAlpha=.6;x.lineWidth=1.4;const t=132;for(let i=0;i*t<W;i++)for(let j=0;j*t<H;j++){x.save();x.translate((i+.5)*t,(j+.5)*t);let d=Art.khatam(t/2)+Art.khatam(t*.27,0,0,22.5)+Art.khatam(t*.15,t/2,t/2);for(let k=0;k<8;k++){const a=(22.5+k*45)*Math.PI/180;d+=`M${t*.383*Math.cos(a)} ${t*.383*Math.sin(a)}L${t*.27*Math.cos(a)} ${t*.27*Math.sin(a)}`}x.stroke(new Path2D(d));x.restore()}x.globalAlpha=1;x.strokeRect(14,14,W-28,H-28)}));
  painted=Promise.all(jobs);
  set('lib-tile',Art.tile(112,'#e6c980',1,.16));set('lib-band',Art.band17());set('star',Art.star(n?'#d8b15f':'#b48a35'));set('girih-img',Art.tile(132,n?'#e6c980':'#0f4a38',1.1,n?.075:.13));
}
