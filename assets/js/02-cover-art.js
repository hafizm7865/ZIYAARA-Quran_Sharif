"use strict";
/* ===== Covers: emerald leather with raised gold, lit pixel by pixel =====
   Each cover is drawn as three layers (colour, gold leaf, blind tooling), turned into a height map and shaded by one light.
   COVER_TEXT holds every word printed on the front cover. */
const COVER_TEXT={title:'القرآن الكريم',title2:'القرآن الشريف',english:'The Holy Quran',
  translators:['English translation: Abdullah Yusuf Ali','Hinglish (Roman Urdu) translation: Abul Ala Maududi'],
  credit:['Design by {Gulam e Mustafa ﷺ}','Hafiz Mukadam']};
const Cover=(()=>{
  const {khatam,petals,scallop}=Art,TAU=Math.PI*2,p2=d=>new Path2D(d);
  const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  /* periodic pebble grain, 256 x 256 */
  const grain=(()=>{let g;return()=>{if(g)return g;const n=256;let s=11;const R=()=>(s=(s*16807)%2147483647)/2147483647;
    const oct=f=>{const m=n/f,t=Float32Array.from({length:m*m},R),o=new Float32Array(n*n),sm=x=>x*x*(3-2*x);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=x/f|0,b=y/f|0,u=sm(x/f-a),v=sm(y/f-b),i=(a+1)%m,j=(b+1)%m;o[y*n+x]=(t[b*m+a]*(1-u)+t[b*m+i]*u)*(1-v)+(t[j*m+a]*(1-u)+t[j*m+i]*u)*v}return o};
    const a=oct(8),b=oct(4),c=oct(2),d=oct(32);g=new Float32Array(n*n);for(let i=0;i<n*n;i++)g[i]=Math.min(1,Math.abs(2*a[i]-1)*1.9)*.62+Math.min(1,Math.abs(2*b[i]-1)*2)*.3+c[i]*.12+d[i]*.25;return g}})();
  const blur=(a,w,h,r)=>{const t=new Float32Array(a.length),k=1/(2*r+1);for(let y=0;y<h;y++){let s=0,o=y*w;for(let x=-r;x<=r;x++)s+=a[o+Math.min(w-1,Math.max(0,x))];for(let x=0;x<w;x++){t[o+x]=s*k;s+=a[o+Math.min(w-1,x+r+1)]-a[o+Math.max(0,x-r)]}}
    for(let x=0;x<w;x++){let s=0;for(let y=-r;y<=r;y++)s+=t[Math.min(h-1,Math.max(0,y))*w+x];for(let y=0;y<h;y++){a[y*w+x]=s*k;s+=t[Math.min(h-1,y+r+1)*w+x]-t[Math.max(0,y-r)*w+x]}}return a};
  /* light a set of layers. dip(x) lowers the leather, used for the hinge */
  function shade(w,h,S,draw,dip){
    const W=Math.round(w*S),H=Math.round(h*S),L=['col','gold','tool'].map(()=>{const c=cv(W,H),x=c.getContext('2d',{willReadFrequently:true});x.scale(S,S);x.lineJoin='round';x.lineCap='round';return x});
    draw(...L);const [C,Gd,T]=L.map(x=>x.getImageData(0,0,W,H).data),N=W*H,gA=new Float32Array(N),h0=new Float32Array(N),tl=new Float32Array(N);
    for(let i=0;i<N;i++){gA[i]=Gd[i*4+3]/255;h0[i]=gA[i]*Gd[i*4]/255;tl[i]=T[i*4+3]/255}
    const r=Math.max(1,Math.round(S*.75));blur(h0,W,H,r);blur(tl,W,H,Math.max(1,Math.round(S*.6)));const g=grain(),q=1/S;
    const hm=new Float32Array(N);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,gr=g[((y*q*1.7|0)&255)*256+((x*q*1.7|0)&255)];hm[i]=(gr*.5*(1-.72*gA[i])+h0[i]*2.5-tl[i]*1.15+(dip?dip(x*q,y*q):0))*S}
    const out=L[0].createImageData(W,H),o=out.data,lx=-.46,ly=-.62,lz=.636;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,l=hm[y*W+(x?x-1:0)],rr=hm[y*W+(x<W-1?x+1:x)],u=hm[(y?y-1:0)*W+x],d=hm[(y<H-1?y+1:y)*W+x];
      let nx=(l-rr)*.62,ny=(u-d)*.62;const inv=1/Math.sqrt(nx*nx+ny*ny+1);nx*=inv;ny*=inv;const nz=inv,df=Math.max(0,nx*lx+ny*ly+nz*lz),sp=Math.max(0,2*df*nz-lz),a=gA[i],j=i*4;
      const fall=1.08-.34*(x/W)*.7-.34*(y/H)*.7;                       // light falls off toward the lower right
      const s2=sp*sp,s8=s2*s2*s2*s2,ld=(.28+1.12*df)*fall,ls=s8*24*fall;
      let R=C[j]*ld+ls,Gg=C[j+1]*ld+ls*1.06,Bb=C[j+2]*ld+ls;
      if(a>0){const foil=.93+.14*g[((y*q*.5|0)&255)*256+((x*q*.5|0)&255)],band=.9+.16*Math.sin((x*.6+y)*q*.012+1),v=(.2+1.16*df)*(fall*.45+.58)*foil*band,s=s8*s2*150*fall;
        const gr=Math.min(255,232*v+34*v*v+s),gg=Math.min(255,176*v+42*v*v+s*.86),gb=Math.min(255,72*v+52*v*v+s*.55);R+=(gr-R)*a;Gg+=(gg-Gg)*a;Bb+=(gb-Bb)*a}
      o[j]=R;o[j+1]=Gg;o[j+2]=Bb;o[j+3]=255}
    const c=cv(W,H);c.getContext('2d').putImageData(out,0,0);return{img:c,mask:L[1].canvas};
  }
  const at=(x,X,Y,s,r,f)=>{x.save();x.translate(X,Y);if(r)x.rotate(r);if(s!==1)Array.isArray(s)?x.scale(s[0],s[1]):x.scale(s,s);f(x);x.restore()};
  const fill=(x,d,c='#fff')=>{x.fillStyle=c;x.fill(p2(d))},line=(x,d,w,c='#fff')=>{x.strokeStyle=c;x.lineWidth=w;x.stroke(p2(d))};
  const INK={base:'#0a4a35',deep:'#052a1f',night:'#0b2546',wine:'#5a131c'};
  function leather(c,w,h){const g=c.createRadialGradient(w*.4,h*.32,0,w*.5,h*.5,Math.hypot(w,h)*.62);g.addColorStop(0,'#0e5a41');g.addColorStop(.55,INK.base);g.addColorStop(1,'#062e22');c.fillStyle=g;c.fillRect(0,0,w,h)}
  const RR=(x,y,w,h,r)=>`M${x+r} ${y}H${x+w-r}Q${x+w} ${y} ${x+w} ${y+r}V${y+h-r}Q${x+w} ${y+h} ${x+w-r} ${y+h}H${x+r}Q${x} ${y+h} ${x} ${y+h-r}V${y+r}Q${x} ${y} ${x+r} ${y}Z`;
  const RCT=(x,y,w,h)=>`M${x} ${y}h${w}v${h}h${-w}Z`;
  // rectangle with scooped corners
  const PANEL=(x,y,w,h,r)=>`M${x+r} ${y}H${x+w-r}Q${x+w-r} ${y+r} ${x+w} ${y+r}V${y+h-r}Q${x+w-r} ${y+h-r} ${x+w-r} ${y+h}H${x+r}Q${x+r} ${y+h-r} ${x} ${y+h-r}V${y+r}Q${x+r} ${y+r} ${x+r} ${y}Z`;
  /* border: interlaced ribbon through a row of eight-pointed stars */
  function border(c,g,t,w,h,m,b){
    c.fillStyle=INK.deep;c.fill(p2(RCT(m,m,w-2*m,h-2*m)+RCT(m+b,m+b,w-2*m-2*b,h-2*m-2*b)),'evenodd');
    line(g,RCT(m,m,w-2*m,h-2*m),2.1);line(g,RCT(m+b,m+b,w-2*m-2*b,h-2*m-2*b),2.1);line(g,RCT(m+3.6,m+3.6,w-2*m-7.2,h-2*m-7.2),.7);line(g,RCT(m+b-3.6,m+b-3.6,w-2*m-2*b+7.2,h-2*m-2*b+7.2),.7);
    const run=(len,n,place)=>{const d=len/n,a=b*.27;for(let i=0;i<n;i++)place(i*d+d/2,(X,Y,rot)=>[c,g].forEach(x=>at(x,X,Y,1,rot,x=>{
      if(x===g){line(g,`M${-d/2} ${-a}C${-d*.2} ${-a} ${-d*.2} ${a} 0 ${a}S${d*.2} ${-a} ${d/2} ${-a}M${-d/2} ${a}C${-d*.2} ${a} ${-d*.2} ${-a} 0 ${-a}S${d*.2} ${a} ${d/2} ${a}`,1.35);fill(g,khatam(b*.2,-d/2,0)+khatam(b*.2,d/2,0));fill(g,petals(4,0,b*.17,.8))}
      else{fill(c,khatam(b*.25,0,0),INK.wine);fill(c,`M${-d*.36} 0L${-d*.2} ${-a*.7}L${-d*.06} 0L${-d*.2} ${a*.7}ZM${d*.36} 0L${d*.2} ${-a*.7}L${d*.06} 0L${d*.2} ${a*.7}Z`,INK.night)}})))};
    const iw=w-2*m-b,ih=h-2*m-b,nx=Math.round(iw/(b*1.62)),ny=Math.round(ih/(b*1.62)),k=m+b/2;
    run(iw,nx,(s,f)=>{f(k+s,k,0);f(k+s,h-k,0)});run(ih,ny,(s,f)=>{f(k,k+s,Math.PI/2);f(w-k,k+s,Math.PI/2)});
    for(const [X,Y] of [[k,k],[w-k,k],[k,h-k],[w-k,h-k]]){fill(c,RCT(X-b/2+4.5,Y-b/2+4.5,b-9,b-9),INK.night);line(g,RCT(X-b/2+4.5,Y-b/2+4.5,b-9,b-9),1);fill(g,khatam(b*.3,X,Y));at(c,X,Y,1,0,x=>0);g.globalCompositeOperation='destination-out';fill(g,khatam(b*.17,X,Y,22.5));g.globalCompositeOperation='source-over';fill(g,khatam(b*.09,X,Y))}
  }
  /* blind-tooled star lattice over the field, pressed into the leather without gold */
  function lattice(t,x,y,w,h,s){const nx=Math.ceil(w/s),ny=Math.ceil(h/s),ox=x+(w-nx*s)/2,oy=y+(h-ny*s)/2;t.save();t.beginPath();t.rect(x,y,w,h);t.clip();
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)at(t,ox+(i+.5)*s,oy+(j+.5)*s,1,0,t=>{line(t,khatam(s*.5),1.1);line(t,khatam(s*.27,0,0,22.5),.9);let d='';for(let k=0;k<8;k++){const a=(22.5+k*45)*Math.PI/180;d+=`M${s*.383*Math.cos(a)} ${s*.383*Math.sin(a)}L${s*.27*Math.cos(a)} ${s*.27*Math.sin(a)}`}line(t,d,.9);line(t,khatam(s*.16,s/2,s/2),.9)});t.restore()}
  const flower=(c,g,x,y,r,col=INK.wine)=>{at(g,x,y,1,0,g=>{fill(g,petals(6,r*.16,r,.96));fill(g,`M${r*.17} 0A${r*.17} ${r*.17} 0 1 1 ${-r*.17} 0A${r*.17} ${r*.17} 0 1 1 ${r*.17} 0Z`);g.globalCompositeOperation='destination-out';line(g,petals(6,r*.3,r*.78,.6),.55);g.globalCompositeOperation='source-over'})};
  /* arabesque scroll with split leaves; unit about 100 wide */
  function scroll(g,lw){line(g,'M0 0C20 4 38 -4 40 -20C41 -35 22 -38 19 -26C17 -18 27 -14 30 -21',lw);line(g,'M37 -30C46 -46 66 -44 70 -30C72 -18 58 -12 53 -21C51 -27 58 -31 61 -26',lw);line(g,'M8 1C6 -16 12 -30 2 -44',lw*.85);
    const lf=(x,y,r,a)=>at(g,x,y,1,a*Math.PI/180,g=>fill(g,`M0 0C${r*.25} ${-r*.4} ${r*.8} ${-r*.42} ${r} 0C${r*.72} ${-r*.06} ${r*.62} ${r*.02} ${r*.52} ${r*.26}C${r*.36} ${r*.12} ${r*.2} ${r*.12} 0 0Z`));
    lf(16,1,15,-50);lf(33,-5,16,12);lf(40,-22,14,-78);lf(54,-43,14,-30);lf(70,-30,15,20);lf(58,-14,13,95);lf(9,-16,13,-20);lf(3,-42,15,-75);lf(24,-37,12,-130);for(const [x,y,r] of [[29,-22,3],[60,-26,3],[46,-8,2.2],[13,-32,2]])fill(g,`M${x+r} ${y}A${r} ${r} 0 1 1 ${x-r} ${y}A${r} ${r} 0 1 1 ${x+r} ${y}Z`)}
  function corners(c,g,t,x,y,w,h,s,which){
    const shp=`M0 0H${s}C${s*.93} ${s*.1} ${s*.82} ${s*.12} ${s*.76} ${s*.22}C${s*.74} ${s*.36} ${s*.62} ${s*.36} ${s*.54} ${s*.36}C${s*.5} ${s*.44} ${s*.44} ${s*.5} ${s*.36} ${s*.54}C${s*.36} ${s*.62} ${s*.36} ${s*.74} ${s*.22} ${s*.76}C${s*.12} ${s*.82} ${s*.1} ${s*.93} 0 ${s}Z`;
    [[x,y,1,1],[x+w,y,-1,1],[x,y+h,1,-1],[x+w,y+h,-1,-1]].forEach(([X,Y,a,b],i)=>{if(which&&!which.includes(i))return;at(c,X,Y,[a,b],0,c=>fill(c,shp,INK.deep));
      at(g,X,Y,[a,b],0,g=>{line(g,shp,2.3);at(g,4,4,.93,0,g=>line(g,shp,.8));g.save();g.clip(p2(shp));fill(g,petals(16,s*.05,s*.2));const k=s/112;at(g,s*.2,s*.17,k,.16,g=>scroll(g,2.1));at(g,s*.17,s*.2,[-k,k],-Math.PI/2-.16,g=>scroll(g,2.1));g.restore()});})}
  const beads=(g,r,n,b)=>{let d='';for(let i=0;i<n;i++){const a=i*TAU/n,x=r*Math.sin(a),y=-r*Math.cos(a);d+=`M${x+b} ${y}A${b} ${b} 0 1 1 ${x-b} ${y}A${b} ${b} 0 1 1 ${x+b} ${y}Z`}fill(g,d)};
  const ring=(r)=>`M${r} 0A${r} ${r} 0 1 1 ${-r} 0A${r} ${r} 0 1 1 ${r} 0Z`;
  function shamsa(c,g,t,X,Y,R){
    at(c,X,Y,1,0,c=>{fill(c,scallop(16,R*.94,R*.08),INK.deep);fill(c,petals(16,R*.66,R*.9,.66),INK.night);fill(c,petals(16,R*.7,R*.97,.42,.5),INK.wine);const q=c.createRadialGradient(0,0,0,0,0,R*.64);q.addColorStop(0,'#0f5a43');q.addColorStop(1,'#052a20');c.fillStyle=q;c.fill(p2(ring(R*.64)))});
    at(g,X,Y,1,0,g=>{let ray='';for(let i=0;i<32;i++){const a=i*TAU/32,l=i%2?1.1:1.17,s=Math.sin(a),k=-Math.cos(a);ray+=`M${R*1.03*s} ${R*1.03*k}L${R*l*s} ${R*l*k}`;fill(g,khatam(i%2?R*.012:R*.02,R*(l+.02)*s,R*(l+.02)*k))}line(g,ray,1);
      line(g,scallop(16,R*.94,R*.08),2.6);line(g,scallop(16,R*.905,R*.072),.8);
      g.beginPath();g.fill(p2(petals(16,R*.64,R*.93,1)+petals(16,R*.68,R*.885,.7)),'evenodd');line(g,petals(16,R*.7,R*.98,.5,.5),1.2);
      fill(g,petals(16,R*.71,R*.82,.34));for(let i=0;i<16;i++){const a=(i+.5)*TAU/16;fill(g,khatam(R*.024,R*.905*Math.sin(a),-R*.905*Math.cos(a)))}
      line(g,ring(R*.655),2.6);line(g,ring(R*.585),1.1);beads(g,R*.62,72,R*.0105)});
    at(t,X,Y,1,0,t=>{t.beginPath();t.arc(0,0,R*.57,0,TAU);t.clip();line(t,petals(16,0,R*.3)+petals(16,R*.16,R*.57,.9,.5)+petals(16,R*.3,R*.62),1)});
  }
  function pendant(c,g,X,Y,s,up){at(c,X,Y,[1,up],0,c=>fill(c,`M0 0C${s*.52} ${s*.2} ${s*.52} ${s*.72} 0 ${s}C${-s*.52} ${s*.72} ${-s*.52} ${s*.2} 0 0Z`,INK.night));
    at(g,X,Y,[1,up],0,g=>{line(g,`M0 0C${s*.52} ${s*.2} ${s*.52} ${s*.72} 0 ${s}C${-s*.52} ${s*.72} ${-s*.52} ${s*.2} 0 0Z`,1.8);at(g,0,s*.47,1,0,g=>fill(g,petals(8,s*.04,s*.27)));line(g,`M0 ${s}V${s*1.28}`,1.4);fill(g,khatam(s*.09,0,s*1.36));fill(g,khatam(s*.05,0,s*1.55))})}
  /* text pressed in gold */
  function words(g,s,x,y,size,font,maxw,o={}){g.save();g.font=font.replace('$',size);g.textAlign='center';g.textBaseline='alphabetic';g.direction=o.rtl?'rtl':'ltr';if(o.sp&&'letterSpacing'in g)g.letterSpacing=o.sp+'px';g.fillStyle=o.low?'#4a4a4a':'#fff';let w=g.measureText(s).width;if(w>maxw){size*=maxw/w;g.font=font.replace('$',size)}
    g.fillText(s,x,y);if(o.bold){g.lineWidth=o.bold;g.strokeStyle='#fff';g.strokeText(s,x,y)}g.restore();return size}
  function credit(g,s,x,y,size,maxw){ // the honorific sits larger than the letters around it, in its own font
    const [a,b]=s.split('ﷺ'),f='500 $px "Alegreya"',h='700 $px "Amiri Cover"';g.save();g.textAlign='left';g.direction='ltr';g.fillStyle='#4a4a4a';const m=z=>{g.font=f.replace('$',z);const A=g.measureText(a).width,B=g.measureText(b).width;g.font=h.replace('$',z*1.5);return[A,g.measureText('ﷺ').width,B]};
    let q=m(size),t=q[0]+q[1]+q[2]+size*.2;if(t>maxw){size*=maxw/t;q=m(size);t=q[0]+q[1]+q[2]+size*.2}let X=x-t/2;g.font=f.replace('$',size);g.fillText(a,X,y);X+=q[0]+size*.05;g.font=h.replace('$',size*1.5);g.fillText('ﷺ',X,y+size*.08);X+=q[1]+size*.15;g.font=f.replace('$',size);g.fillText(b,X,y);g.restore()}
  const rule=(g,x,y,w)=>{line(g,`M${x-w/2} ${y}H${x-12}M${x+12} ${y}H${x+w/2}`,1);fill(g,khatam(5.5,x,y)+khatam(2.4,x-w/2,y)+khatam(2.4,x+w/2,y))};

  function dims(w,h){const m=w*.03,b=Math.max(17,w*.062),i=m+b,x=i+6,y=i+6;return{m,b,x,y,w:w-2*x,h:h-2*y}}
  function front(w,h){const z=dims(w,h),tall=h/w>1.35;
    return(c,g,t)=>{leather(c,w,h);line(g,RCT(z.m*.45,z.m*.45,w-z.m*.9,h-z.m*.9),1.2);border(c,g,t,w,h,z.m,z.b);
      const ph=Math.max(98,Math.min(z.h*.235,z.w*.36)),fh=z.h-ph-9;lattice(t,z.x,z.y,z.w,fh,z.w/7);line(g,RCT(z.x,z.y,z.w,fh),1.5);
      corners(c,g,t,z.x,z.y,z.w,fh,z.w*(tall?.3:.235));
      // central medallion with the title, and the second title on a cartouche below it
      const tw=z.w*(tall?.62:.44),thh=tw*.255,en=Math.max(15,z.w*.043),R=Math.min(z.w*(tall?.4:.305),(fh-thh-en*1.6)*.5/1.2),stack=R*2.34+thh+en*1.75,cy=z.y+Math.max(R*1.2,(fh-stack)/2+R*1.17),X=w/2;
      shamsa(c,g,t,X,cy,R);if(tall&&cy-R*1.24-R*.5>z.y+4)pendant(c,g,X,cy-R*1.24,R*.3,-1);
      words(g,'القرآن',X,cy-R*.02,R*.62,'700 $px "Amiri Cover"',R*1.0,{rtl:1,bold:.6});words(g,'الكريم',X,cy+R*.4,R*.5,'700 $px "Amiri Cover"',R*.86,{rtl:1,bold:.6});
      const ty=cy+R*1.2,cart=PANEL(X-tw/2,ty,tw,thh,thh*.3);fill(c,cart,INK.deep);line(g,cart,2.2);at(g,X,ty+thh/2,[.955,.86],0,g=>{g.translate(-X,-ty-thh/2);line(g,cart,.8)});
      for(const s of [-1,1]){fill(g,khatam(thh*.13,X+s*tw*.5,ty+thh/2));line(g,`M${X+s*(tw*.5+thh*.2)} ${ty+thh/2}h${s*thh*.55}`,1.2);fill(g,khatam(thh*.06,X+s*(tw*.5+thh*.85),ty+thh/2))}
      words(g,COVER_TEXT.title2,X,ty+thh*.67,thh*.66,'700 $px "Amiri Cover"',tw*.84,{rtl:1,bold:.4});
      words(g,COVER_TEXT.english,X,ty+thh+en*1.32,en,'500 $px "Alegreya"',z.w*.6,{sp:en*.06,low:1});
      // lower panel: translators, then the design credit
      const py=z.y+fh+9,px=z.x,pn=PANEL(px+5,py+5,z.w-10,ph-10,11);fill(c,RCT(px,py,z.w,ph),INK.deep);line(g,RCT(px,py,z.w,ph),1.5);line(g,pn,1);
      const fs=Math.min(Math.max(16.5,z.w*.0345),ph*.142),mw=z.w*.86;words(g,COVER_TEXT.translators[0],X,py+ph*.235,fs,'500 $px "Alegreya"',mw,{low:1});words(g,COVER_TEXT.translators[1],X,py+ph*.4,fs,'500 $px "Alegreya"',mw,{low:1});
      rule(g,X,py+ph*.51,z.w*.5);credit(g,COVER_TEXT.credit[0],X,py+ph*.705,fs*1.12,mw);words(g,COVER_TEXT.credit[1],X,py+ph*.88,fs*1.12,'500 $px "Alegreya"',mw,{low:1})}}
  function back(w,h,verse){const z=dims(w,h),tall=h/w>1.35;
    return(c,g,t)=>{leather(c,w,h);line(g,RCT(z.m*.45,z.m*.45,w-z.m*.9,h-z.m*.9),1.2);border(c,g,t,w,h,z.m,z.b);lattice(t,z.x,z.y,z.w,z.h,z.w/7);line(g,RCT(z.x,z.y,z.w,z.h),1.5);corners(c,g,t,z.x,z.y,z.w,z.h,z.w*(tall?.34:.27));
      const X=w/2,Y=h/2,R=Math.min(z.w*(tall?.4:.33),z.h*.27);shamsa(c,g,t,X,Y,R);pendant(c,g,X,Y-R*1.24,R*.34,-1);pendant(c,g,X,Y+R*1.24,R*.34,1);
      const q=verse.split(' '),f='400 $px "Amiri Quran"';words(g,q.slice(0,-1).join(' '),X,Y-R*.03,R*.3,f,R*.98,{rtl:1,bold:.5});words(g,q[q.length-1],X,Y+R*.33,R*.32,f,R*.8,{rtl:1,bold:.5})}}
  function spine(w,h){return(c,g,t)=>{leather(c,w,h);const n=6,m=h*.022;line(g,RCT(2.5,m,w-5,h-2*m),1.1);const H=(h-2*m)/n;
      for(let i=0;i<=n;i++){if(i===2)continue;const y=m+i*H;line(g,`M3 ${y-3}H${w-3}M3 ${y+3}H${w-3}`,1.3)}
      for(let i=0;i<n;i++){const y=m+(i+.5)*H;if(i===1||i===2){if(i===1){fill(c,RCT(5,y-H/2+8,w-10,H*2-16),INK.deep);line(g,RCT(5,y-H/2+8,w-10,H*2-16),1);at(g,w/2,y+H/2,1,Math.PI/2,g=>words(g,COVER_TEXT.title,0,w*.13,w*.46,'700 $px "Amiri Cover"',H*1.7,{rtl:1,bold:.3}))}}
        else{const r=Math.min(w*.36,H*.36);at(g,w/2,y,1,0,g=>{fill(g,petals(8,r*.2,r));line(g,khatam(r*1.12),1);fill(g,khatam(r*.16))})}}}}
  // raised bands across the spine, and the hinge groove beside it on the boards
  const bands=(h)=>(x,y)=>{const m=h*.022,H=(h-2*m)/6,k=Math.round((y-m)/H),d=Math.abs(y-m-k*H);return k!==2&&d<7?3.2*Math.cos(d/7*Math.PI/2):0};
  const hinge=(w,side)=>x=>{const d=(side>0?w-x:x)-w*.035,s=w*.011;return -4.2*Math.exp(-d*d/(2*s*s))};
  const png=c=>new Promise(r=>c.toBlob(b=>r(URL.createObjectURL(b))));
  const pic=c=>new Promise(r=>c.toBlob(b=>r(URL.createObjectURL(b)),'image/jpeg',.94));
  const rest=()=>new Promise(r=>window.requestIdleCallback?requestIdleCallback(r,{timeout:900}):setTimeout(r,60));
  /* sizes are in CSS pixels; returns blob URLs */
  async function make(w,h,D,verse,show){const S=Math.min(2,Math.max(1.35,devicePixelRatio||1)),k=Math.min(S,Math.sqrt(2.3e6/(w*h)));
    // the front is shown as soon as it is ready; the parts that cannot be seen yet follow in idle time
    const f=shade(w,h,k,front(w,h),hinge(w,1));show({front:await pic(f.img),mask:await png(f.mask)});
    return async()=>{await rest();const l=shade(180,180,1,(c)=>{c.fillStyle='#0d4a37';c.fillRect(0,0,180,180)});show({leather:await pic(l.img)});await rest();
      const s=shade(D,h,k,spine(D,h),bands(h));show({spine:await pic(s.img)});await rest();
      const b=shade(w,h,k,back(w,h,verse),hinge(w,-1));show({back:await pic(b.img)})}}
  return{make,shade,front,back};
})();
