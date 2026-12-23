"use strict";
/* ===== Ornament: every pattern is drawn in code, no image files ===== */
const Art=(()=>{
  const P=(n,R,r,cx=0,cy=0,rot=-90)=>{let d='';for(let i=0;i<n*2;i++){const a=(rot+i*180/n)*Math.PI/180,q=i%2?r:R;d+=(i?'L':'M')+(cx+q*Math.cos(a)).toFixed(2)+' '+(cy+q*Math.sin(a)).toFixed(2)}return d+'Z'};
  const khatam=(R,cx=0,cy=0,rot=0)=>P(8,R,R*.7654,cx,cy,rot);
  // petals: n pointed ogival petals between radii a and b
  const petals=(n,a,b,w=.95,off=0)=>{let d='';for(let i=0;i<n;i++){const t=(i+off)*2*Math.PI/n,h=Math.PI/n*w,p=(r,x)=>(r*Math.sin(x)).toFixed(2)+' '+(-r*Math.cos(x)).toFixed(2);d+=`M${p(a,t)}C${p(a+(b-a)*.25,t-h*1.25)} ${p(a+(b-a)*.72,t-h*1.0)} ${p(b,t)}C${p(a+(b-a)*.72,t+h*1.0)} ${p(a+(b-a)*.25,t+h*1.25)} ${p(a,t)}Z`}return d};
  const scallop=(n,R,b)=>{let d='';for(let i=0;i<n;i++){const a=i*2*Math.PI/n,c=(i+1)*2*Math.PI/n,m=(a+c)/2,p=(r,x)=>(r*Math.sin(x)).toFixed(2)+' '+(-r*Math.cos(x)).toFixed(2);d+=(i?'':'M'+p(R,a))+`Q${p(R+b,a+(m-a)*.6)} ${p(R+b*.9,m)}Q${p(R+b,c-(c-m)*.6)} ${p(R,c)}`}return d+'Z'};
  const uri=s=>`url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  const svg=(w,h,b)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${b}</svg>`;
  // star-and-cross tile
  const tile=(s,col,sw,op=1)=>{const h=s/2,k=khatam(h,h,h),q=khatam(h*.52,h,h,22.5);let l='';for(let i=0;i<8;i++){const a=(22.5+i*45)*Math.PI/180;l+=`M${h+h*.7654*Math.cos(a)} ${h+h*.7654*Math.sin(a)}L${h+h*.52*Math.cos(a)} ${h+h*.52*Math.sin(a)}`}
    let c='';for(const [x,y] of [[0,0],[s,0],[0,s],[s,s]])c+=khatam(h*.3,x,y);
    return svg(s,s,`<g fill="none" stroke="${col}" stroke-width="${sw}" opacity="${op}"><path d="${k}"/><path d="${q}"/><path d="${l}"/><path d="${c}"/></g>`)};
  const frame=(W,H,m,gold,soft,green)=>{const c=(x,y)=>`<g transform="translate(${x} ${y})"><path d="${khatam(9)}" fill="${gold}"/><path d="${khatam(5.4,0,0,22.5)}" fill="${green}"/><circle r="1.7" fill="${gold}"/></g>`;
    const a=m,b=m+6,n=22; const notch=`M${b+n} ${b}H${W-b-n}Q${W-b-n} ${b+n} ${W-b} ${b+n}V${H-b-n}Q${W-b-n} ${H-b-n} ${W-b-n} ${H-b}H${b+n}Q${b+n} ${H-b-n} ${b} ${H-b-n}V${b+n}Q${b+n} ${b+n} ${b+n} ${b}Z`;
    return svg(W,H,`<rect x="${a}" y="${a}" width="${W-2*a}" height="${H-2*a}" fill="none" stroke="${gold}" stroke-width="1.6"/><path d="${notch}" fill="none" stroke="${soft}" stroke-width="1"/>${c(a+11,a+11)}${c(W-a-11,a+11)}${c(a+11,H-a-11)}${c(W-a-11,H-a-11)}`)};
  const band=(x,y,w,h,step,col,fill)=>{ // border of small khatams round a rectangle
    let s='';const nx=Math.round(w/step),ny=Math.round(h/step),dx=w/nx,dy=h/ny,r=Math.min(dx,dy)/2;
    const one=(cx,cy)=>{s+=`<path d="${khatam(r,cx,cy)}" fill="${fill}" stroke="${col}" stroke-width=".9"/><path d="${khatam(r*.45,cx,cy,22.5)}" fill="${col}"/>`};
    for(let i=0;i<=nx;i++){one(x+i*dx,y);one(x+i*dx,y+h)}for(let j=1;j<ny;j++){one(x,y+j*dy);one(x+w,y+j*dy)}return s};
  const shamsa=(R,g,e,e2)=>`<path d="${scallop(16,R*.93,R*.09)}" fill="${e2}" stroke="${g}" stroke-width="2"/><path d="${petals(16,R*.62,R*.93)}" fill="${g}" opacity=".95"/><path d="${petals(16,R*.66,R*.86,.6)}" fill="${e}"/><path d="${petals(16,R*.68,R*.9,.5,.5)}" fill="none" stroke="${g}" stroke-width="1.2"/><circle r="${R*.65}" fill="${e}" stroke="${g}" stroke-width="2.4"/><circle r="${R*.615}" fill="none" stroke="${g}" stroke-width=".8"/>`;
  const frame2=(W,H,m,g,e,p)=>svg(W,H,`<path fill-rule="evenodd" d="M${m-6} ${m-6}h${W-2*m+12}v${H-2*m+12}h${-(W-2*m+12)}zM${m+20} ${m+20}v${H-2*m-40}h${W-2*m-40}v${-(H-2*m-40)}z" fill="${e}"/>${band(m+6,m+6,W-2*m-12,H-2*m-12,20,g,e)}<rect x="${m+20}" y="${m+20}" width="${W-2*m-40}" height="${H-2*m-40}" fill="${p}" stroke="${g}" stroke-width="2"/><rect x="${m+26}" y="${m+26}" width="${W-2*m-52}" height="${H-2*m-52}" fill="none" stroke="${g}" stroke-width=".8"/>
    <g transform="translate(${W/2} ${m+78}) scale(.4)">${shamsa(100,g,e,e)}<path d="${petals(8,8,54)}" fill="${g}"/></g><g transform="translate(${W/2} ${H-m-78}) scale(.4)">${shamsa(100,g,e,e)}<path d="${petals(8,8,54)}" fill="${g}"/></g>`);
  const banner=(w,h,g,e)=>{const c=h/2,p=`M${h*.55} 3H${w-h*.55}Q${w-h*.5} ${c*.62} ${w-4} ${c}Q${w-h*.5} ${c*1.38} ${w-h*.55} ${h-3}H${h*.55}Q${h*.5} ${c*1.38} 4 ${c}Q${h*.5} ${c*.62} ${h*.55} 3Z`;
    return svg(w,h,`<path d="${p}" fill="${e}" stroke="${g}" stroke-width="1.8"/><g transform="translate(${w/2} ${c}) scale(${(w-26)/w} ${(h-11)/h}) translate(${-w/2} ${-c})"><path d="${p}" fill="none" stroke="${g}" stroke-width=".9"/></g><path d="${khatam(7,h*.62,c)}${khatam(7,w-h*.62,c)}" fill="${g}"/>`)};
  const endmark=(g)=>svg(120,22,`<path d="M6 11H46M74 11H114" stroke="${g}" stroke-width="1"/><path d="${khatam(9,60,11)}${khatam(3.4,46,11)}${khatam(3.4,74,11)}" fill="${g}"/>`);
  const star=(c)=>svg(40,40,`<path d="${khatam(18.5,20,20,22.5)}" fill="none" stroke="${c}" stroke-width="1.3"/>`);
  const cover=(W,H)=>{const g='url(#gold)',R=Math.min(W*.345,H*.26),m=W*.075,cr=W*.27;
    const corner=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0H${cr}Q${cr*.82} ${cr*.12} ${cr*.7} ${cr*.24}Q${cr*.66} ${cr*.5} ${cr*.42} ${cr*.42}Q${cr*.5} ${cr*.66} ${cr*.24} ${cr*.7}Q${cr*.12} ${cr*.82} 0 ${cr}Z" fill="#0a3427" stroke="${g}" stroke-width="2"/><g clip-path="url(#cq)"><path d="${petals(16,cr*.17,cr*.5)}" fill="none" stroke="${g}" stroke-width="1.4"/><path d="${petals(16,cr*.14,cr*.34,.8,.5)}" fill="${g}" opacity=".9"/><circle r="${cr*.13}" fill="${g}"/></g></g>`;
    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e3a8"/><stop offset=".3" stop-color="#c99a3f"/><stop offset=".52" stop-color="#f3dc99"/><stop offset=".78" stop-color="#a87a2a"/><stop offset="1" stop-color="#e9cd86"/></linearGradient>
    <clipPath id="cq"><path d="M0 0H${cr*.62}V${cr*.62}H0Z"/></clipPath>
    <pattern id="gt" width="${W/9}" height="${W/9}" patternUnits="userSpaceOnUse">${tile(W/9,'#e6c980',.8,.2).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</pattern>
    <filter id="emb" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx=".6" dy="1.4" stdDeviation=".9" flood-color="#021510" flood-opacity=".85"/></filter></defs>
    <rect x="${m}" y="${m}" width="${W-2*m}" height="${H-2*m}" fill="url(#gt)"/>
    <g filter="url(#emb)"><rect x="${m*.42}" y="${m*.42}" width="${W-m*.84}" height="${H-m*.84}" fill="none" stroke="${g}" stroke-width="2.4"/>
    ${band(m*.95,m*.95,W-m*1.9,H-m*1.9,W*.047,g,'#0a3427')}
    <rect x="${m*1.5}" y="${m*1.5}" width="${W-m*3}" height="${H-m*3}" fill="none" stroke="${g}" stroke-width="1.6"/>
    ${corner(m*1.5,m*1.5,0)}${corner(W-m*1.5,m*1.5,90)}${corner(W-m*1.5,H-m*1.5,180)}${corner(m*1.5,H-m*1.5,270)}
    <g transform="translate(${W/2} ${H/2})">
      ${[-1,1].map(s=>`<g transform="scale(1 ${s})"><path d="M0 ${-R*1.03}V${-R*1.2}" stroke="${g}" stroke-width="2"/><g transform="translate(0 ${-R*1.33})"><path d="M0 ${-R*.2}C${R*.17} ${-R*.07} ${R*.17} ${R*.07} 0 ${R*.16}C${-R*.17} ${R*.07} ${-R*.17} ${-R*.07} 0 ${-R*.2}Z" fill="#0a3427" stroke="${g}" stroke-width="2"/><path d="${petals(8,0,R*.1)}" fill="${g}"/></g><path d="M0 ${-R*1.53}V${-R*1.62}" stroke="${g}" stroke-width="2"/><path d="${khatam(R*.035,0,-R*1.66)}" fill="${g}"/></g>`).join('')}
      ${shamsa(R,g,'#0c3d2e','#0a3427')}
      <text text-anchor="middle" direction="rtl" fill="${g}" font-family="Aref Ruqaa" font-weight="700" font-size="${R*.42}" y="${-R*.03}">القرآن</text>
      <text text-anchor="middle" direction="rtl" fill="${g}" font-family="Aref Ruqaa" font-weight="700" font-size="${R*.36}" y="${R*.38}">الكريم</text>
    </g></g></svg>`};
  /* Aged paper: soft blotches, fibres and darkened edges */
  const paper=(x,w,h,n)=>{let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;x.fillStyle=n?'#14231d':'#f8f0da';x.fillRect(0,0,w,h);
    for(let i=0;i<46;i++){const r=40+R()*170,cx=R()*w,cy=R()*h,g=x.createRadialGradient(cx,cy,0,cx,cy,r),c=n?(R()<.5?'0,0,0':'70,110,85'):(R()<.6?'196,160,96':'255,252,240');g.addColorStop(0,`rgba(${c},${(n?.1:.085)*R()+.015})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(0,0,w,h)}
    for(let i=0;i<w*h/95;i++){x.fillStyle=`rgba(${n?'200,190,150':R()<.7?'120,88,40':'255,255,255'},${.03+R()*.075})`;x.fillRect(R()*w,R()*h,.6+R(),.6+R()*.7)}
    x.lineWidth=.5;for(let i=0;i<150;i++){const a=R()*w,b=R()*h;x.strokeStyle=`rgba(${n?'190,180,140':'120,86,36'},${.05+R()*.08})`;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+R()*10-5,b+R()*10-5,a+R()*22-11,b+R()*16-8);x.stroke()}
    const e=x.createRadialGradient(w/2,h/2,Math.min(w,h)*.42,w/2,h/2,Math.hypot(w,h)*.56);e.addColorStop(0,'rgba(120,80,20,0)');e.addColorStop(1,n?'rgba(0,0,0,.4)':'rgba(134,92,30,.24)');x.fillStyle=e;x.fillRect(0,0,w,h)};
  /* Printed border: strapwork band with stars, tinted columns and dividers */
  const border=(G,fr,n,heads)=>{const {W,H,o,b,top,bot,sub}=G,K=n?{g:'#8a7746',d:'#0b1a14',s:'#174433',l:'#c4a35a',c:'#2b3d31',r:'#7a2f22',ln:'#6f6138'}:{g:'#6d5636',d:'#2a2013',s:'#1d5a43',l:'#e2c988',c:'#f0e2bb',r:'#a13a26',ln:'#b48a35'};
    const t=b,strip=(x,y,len,vert)=>{const k=Math.round(len/(t*1.0)),d=len/k;let q='';for(let i=0;i<k;i++){const c=(i+.5)*d,cx=vert?x+t/2:x+c,cy=vert?y+c:y+t/2,R=t*.47,odd=i%2;
        q+=odd?`<path d="${khatam(R,cx,cy,22.5)}" fill="${K.s}" stroke="${K.l}" stroke-width=".9"/><path d="${khatam(R*.42,cx,cy)}" fill="${K.l}"/>`:`<path d="${khatam(R,cx,cy)}" fill="${K.c}" stroke="${K.l}" stroke-width=".7"/><path d="${khatam(R*.62,cx,cy,22.5)}" fill="none" stroke="${K.g}" stroke-width=".9"/><circle cx="${cx}" cy="${cy}" r="${R*.3}" fill="${K.r}"/>`;
        const e=i*d;q+=vert?`<path d="M${x} ${y+e}l${t} 0" stroke="${K.l}" stroke-width=".5" opacity=".6"/>`:`<path d="M${x+e} ${y}l0 ${t}" stroke="${K.l}" stroke-width=".5" opacity=".6"/>`}return q};
    const x0=o,y0=o,w=W-2*o,h=H-2*o,ix=o+b,iy=o+top,iw=W-2*(o+b),ih=H-2*o-top-bot;
    let s=`<path fill-rule="evenodd" d="M${x0} ${y0}h${w}v${h}h${-w}zM${ix} ${iy}v${ih}h${iw}v${-ih}z" fill="${K.g}"/>`;
    s+=strip(x0,iy,ih,true)+strip(W-o-b,iy,ih,true);const ty=y0+(top-t)/2,by=H-o-bot+(bot-t)/2;s+=strip(x0,ty,w,false)+strip(x0,by,w,false);
    s+=`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="none" stroke="${K.d}" stroke-width="1.6"/><rect x="${x0+1.8}" y="${y0+1.8}" width="${w-3.6}" height="${h-3.6}" fill="none" stroke="${K.l}" stroke-width="1"/>`;
    if(fr){const S=fr.reduce((a,c)=>a+c,0);let x=ix;const T=n?{hi:'rgba(70,120,90,.16)',ro:'rgba(150,150,170,.08)',ar:'rgba(200,150,90,.1)'}:{hi:'rgba(180,196,146,.2)',ro:'rgba(236,232,244,.55)',ar:'rgba(246,222,190,.26)'};
      G.on.forEach((l,i)=>{const cwid=iw*fr[i]/S;s+=`<rect x="${x}" y="${iy}" width="${cwid}" height="${ih}" fill="${T[l]}"/>`;x+=cwid;if(i<fr.length-1)s+=`<path d="M${x-1.2} ${iy}v${ih}M${x+1.2} ${iy}v${ih}" stroke="${K.ln}" stroke-width=".7" opacity=".85"/>`});
      s+=`<path d="M${ix} ${iy+sub+3}h${iw}" stroke="${K.ln}" stroke-width=".8" opacity=".8"/>`}
    s+=`<rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" fill="none" stroke="${K.d}" stroke-width="1.5"/><rect x="${ix+2.2}" y="${iy+2.2}" width="${iw-4.4}" height="${ih-4.4}" fill="none" stroke="${K.ln}" stroke-width="1.1"/>`;
    if(heads){ // cartouches for the running header and the page number
      const f=n?'#17271f':'#f6ebcb',cart=(x,y,cw,chh)=>{const r=chh/2;return `<path d="M${x+r} ${y}H${x+cw-r}Q${x+cw-r*.35} ${y} ${x+cw-r*.3} ${y+r*.55}L${x+cw} ${y+r}L${x+cw-r*.3} ${y+r*1.45}Q${x+cw-r*.35} ${y+chh} ${x+cw-r} ${y+chh}H${x+r}Q${x+r*.35} ${y+chh} ${x+r*.3} ${y+r*1.45}L${x} ${y+r}L${x+r*.3} ${y+r*.55}Q${x+r*.35} ${y} ${x+r} ${y}Z" fill="${f}" stroke="${K.d}" stroke-width="1.6"/><path d="M${x+r} ${y+2.6}H${x+cw-r}M${x+r} ${y+chh-2.6}H${x+cw-r}" stroke="${K.ln}" stroke-width=".9"/>`};
      const hh=top-8,W3=(W-2*(o+b)+8)/3;for(let i=0;i<3;i++)s+=cart(o+b-4+i*W3+3,o+4,W3-6,hh);s+=cart(W/2-34,H-o-bot+(bot-23)/2,68,23)}
    return svg(W,H,s)};
  /* Arabesque carpet panel for the two opening pages */
  const carpet=(w,h,n)=>{const gd='#c89f4e',lt='#f0dca4',gr='#143c2d',cr='#f4e8c6',rd='#b23a22',or='#dc7a34',lf='#2f7452';
    const flower=(x,y,r,c=rd)=>`<g transform="translate(${x} ${y})"><path d="${petals(6,0,r,1.05)}" fill="${c}" stroke="${lt}" stroke-width=".6"/><path d="${petals(6,0,r*.55,.9,.5)}" fill="${or}"/><circle r="${r*.2}" fill="${lt}"/></g>`;
    const leaf=(x,y,r,a,c=lf)=>`<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0C${r*.3} ${-r*.42} ${r*.85} ${-r*.35} ${r} 0C${r*.7} ${r*.12} ${r*.35} ${r*.3} 0 0Z" fill="${c}"/>`;
    const u=h/100; // one quarter of a repeat, mirrored to make the whole
    const q=`<path d="M0 -4C18 -4 30 -14 27 -26C25 -36 11 -35 12 -25C13 -19 20 -20 20 -25" fill="none" stroke="${gd}" stroke-width="2.2"/><path d="M27 -26C38 -38 54 -36 60 -24C64 -14 53 -7 47 -14C44 -19 50 -23 53 -19" fill="none" stroke="${gd}" stroke-width="2.2"/><path d="M4 -46C16 -45 24 -40 30 -31" fill="none" stroke="${gd}" stroke-width="1.8"/>${leaf(8,-5,13,-28)}${leaf(26,-17,12,18)}${leaf(29,-31,13,-62)}${leaf(42,-34,12,-22)}${leaf(60,-24,10,40)}${leaf(14,-44,11,24)}${leaf(47,-13,11,120)}${flower(20,-26,6.5)}${flower(52,-20,6,or)}${flower(38,-9,4.6)}${flower(8,-39,4.4,or)}`;
    const cw=w*.72,cx=w/2,k=Math.max(1,Math.round(cw/(h*1.32))),d=cw/k;let mid='';
    const og=(x,s,f,st)=>`<path transform="translate(${x} ${h/2}) scale(${s})" d="M0 -46C10 -40 16 -42 24 -34C30 -26 44 -28 52 -16C56 -8 60 -4 64 0C60 4 56 8 52 16C44 28 30 26 24 34C16 42 10 40 0 46C-10 40 -16 42 -24 34C-30 26 -44 28 -52 16C-56 8 -60 4 -64 0C-60 -4 -56 -8 -52 -16C-44 -28 -30 -26 -24 -34C-16 -42 -10 -40 0 -46Z" fill="${f}" stroke="${st}" stroke-width="1.6"/>`;
    for(let i=0;i<k;i++){const x=cx-cw/2+(i+.5)*d,s=d/132;mid+=og(x,Math.min(u*1.02,s),rd,lt)+og(x,Math.min(u*1.02,s)*.86,cr,gd)+[[1,1],[-1,1],[1,-1],[-1,-1]].map(([a,b])=>`<g transform="translate(${x} ${h/2}) scale(${a*Math.min(u,s)*.72} ${b*Math.min(u,s)*.72})">${q}</g>`).join('')+`<g transform="translate(${x} ${h/2}) scale(${Math.min(u,s)})">${flower(0,0,10)}</g>`}
    for(let i=0;i<=k;i++){const x=cx-cw/2+i*d;for(const y of [h*.1,h*.9])mid+=`<g transform="translate(${x} ${y}) scale(${u})"><path d="${petals(8,4,21)}" fill="${gd}" stroke="${lt}" stroke-width=".7"/>${flower(0,0,9)}</g>`;mid+=`<g transform="translate(${x} ${h/2}) scale(${u*.8})">${flower(0,0,9,or)}${leaf(0,-9,15,-90,gd)}${leaf(0,9,15,90,gd)}</g>`}
    const sw=w*.115,side=x=>`<rect x="${x}" y="7" width="${sw}" height="${h-14}" fill="${gr}" stroke="${gd}" stroke-width="1.6"/><g transform="translate(${x+sw/2} ${h/2})"><path d="${petals(4,0,Math.min(sw*.44,h*.3),.55)}" fill="none" stroke="${gd}" stroke-width="1.3"/><path d="${petals(8,2,Math.min(sw*.3,h*.2))}" fill="${gd}"/><circle r="3" fill="${rd}"/>${[-1,1].map(a=>`<path transform="scale(1 ${a})" d="M0 ${-h*.3}C${sw*.3} ${-h*.3} ${sw*.32} ${-h*.4} ${sw*.12} ${-h*.4}M0 ${-h*.3}C${-sw*.3} ${-h*.3} ${-sw*.32} ${-h*.4} ${-sw*.12} ${-h*.4}M0 ${-h*.24}V${-h*.37}" fill="none" stroke="${gd}" stroke-width="1.4"/>`).join('')}</g>`;
    return svg(w,h,`<defs><clipPath id="m"><rect x="${cx-cw/2}" y="7" width="${cw}" height="${h-14}"/></clipPath></defs><rect width="${w}" height="${h}" fill="${n?'#4a3b22':'#6d5636'}"/><rect x="2" y="2" width="${w-4}" height="${h-4}" fill="none" stroke="${lt}" stroke-width="1"/><g clip-path="url(#m)"><rect x="0" y="0" width="${w}" height="${h}" fill="${gr}"/>${mid}</g><rect x="${cx-cw/2}" y="7" width="${cw}" height="${h-14}" fill="none" stroke="${lt}" stroke-width="1.4"/>${side(w*.0125)}${side(w*.8725)}${n?`<rect width="${w}" height="${h}" fill="#000" opacity=".25"/>`:''}`)};
  const band17=()=>{let q='';[[8.5,8.5,1],[8.5,25.5,0]].forEach(([x,y,k])=>{q+=k?`<path d="${khatam(7,x,y,22.5)}" fill="#1d5a43" stroke="#e2c988" stroke-width=".9"/><path d="${khatam(3,x,y)}" fill="#e2c988"/>`:`<path d="${khatam(7,x,y)}" fill="#f0e2bb" stroke="#e2c988" stroke-width=".7"/><path d="${khatam(4.4,x,y,22.5)}" fill="none" stroke="#6d5636" stroke-width=".9"/><circle cx="${x}" cy="${y}" r="2.1" fill="#a13a26"/>`});return svg(17,34,q)};
  const emblem=()=>`<g class="r"><path d="${scallop(16,44,5)}" fill="#0a2d22" stroke="#c69c48" stroke-width="1.4"/><path d="${petals(16,27,44)}" fill="#ecd08a"/><path d="${petals(16,29.5,40,.6)}" fill="#10406b"/></g><circle r="27" fill="#0d3b2c" stroke="#ecd08a" stroke-width="1.6"/><path d="M0 -10C-6 -15 -15 -15 -19 -13V10C-14 8 -6 8.500 0 13C6 8.500 14 8 19 10V-13C15 -15 6 -15 0 -10ZM0 -10V13" fill="none" stroke="#ecd08a" stroke-width="2" stroke-linejoin="round"/>`;
  return{band17,emblem,khatam,petals,scallop,paper,border,carpet,uri,tile,frame,frame2,banner,endmark,star,cover};
})();
