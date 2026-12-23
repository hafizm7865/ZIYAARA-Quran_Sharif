"use strict";
/* ===== Page pictures =====
   The laid-out page is copied word by word on to a canvas, so the moving sheet looks exactly like the still one. */
const Raster=(()=>{
  const RRp=(x,l,t,w,h,rx,ry)=>{x.beginPath();x.moveTo(l+rx,t);x.lineTo(l+w-rx,t);x.ellipse(l+w-rx,t+ry,rx,ry,0,-Math.PI/2,0);x.lineTo(l+w,t+h-ry);x.ellipse(l+w-rx,t+h-ry,rx,ry,0,0,Math.PI/2);x.lineTo(l+rx,t+h);x.ellipse(l+rx,t+h-ry,rx,ry,0,Math.PI/2,Math.PI);x.lineTo(l,t+ry);x.ellipse(l+rx,t+ry,rx,ry,0,Math.PI,Math.PI*1.5);x.closePath()};
  const metric=new Map();
  function draw(p,side,scroll){
    const {W,H}=G,d=Math.min(G.single?2.25:2.5,Math.max(1,devicePixelRatio||1),Math.sqrt(4e6/(W*H))),c=document.createElement('canvas');c.width=Math.round(W*d);c.height=Math.round(H*d);
    const x=c.getContext('2d');x.scale(c.width/W,c.height/H);const kind=p==='blank'?'plain':!p?'endp':p.m===0||p.m>NP?'frame2':'frame',bg=art[kind];
    if(bg)x.drawImage(bg,0,0,W,H);else{x.fillStyle=S.night?'#14231d':'#f8f0da';x.fillRect(0,0,W,H)}
    if(p&&p!=='blank'){
      const el=pageEl(p,side,scroll);meas.replaceChildren(el);const o=el.getBoundingClientRect(),cs=getComputedStyle(el),box=e=>{const r=e.getBoundingClientRect();return[r.left-o.left,r.top-o.top,r.width,r.height]},vr=n=>cs.getPropertyValue(n).trim();
      const clip=el.querySelector('.clip.ov');
      const inside=root=>{
        root.querySelectorAll('.flow.c3').forEach(e=>{const [l,t,w,h]=box(e),n=S.night,C=n?['rgba(70,120,90,.16)','rgba(150,150,170,.08)','rgba(200,150,90,.1)']:['rgba(180,196,146,.2)','rgba(236,232,244,.55)','rgba(246,222,190,.26)'];[[0,.36],[.36,.3],[.66,.34]].forEach(([a,b],i)=>{x.fillStyle=C[i];x.fillRect(l+a*w,t,b*w,h)});x.fillStyle=vr('--rule');for(const a of [.36,.66])x.fillRect(l+a*w-.5,t,1,h)});
        root.querySelectorAll('.carpet').forEach(e=>art.panel&&x.drawImage(art.panel,...box(e)));root.querySelectorAll('.ban').forEach(e=>art.banner&&x.drawImage(art.banner,...box(e)));root.querySelectorAll('.endmark').forEach(e=>{if(art.endmark){const [l,t,w,h]=box(e),k=Math.min(w/120,h/22);x.drawImage(art.endmark,l+(w-120*k)/2,t+(h-22*k)/2,120*k,22*k)}});
        const rule=vr('--rule');x.lineWidth=1;
        root.querySelectorAll('.grp:not(.g0)').forEach(e=>{const [l,t,w]=box(e),g=parseFloat(getComputedStyle(e).marginTop)||0;x.globalAlpha=.55;x.fillStyle=rule;x.fillRect(l+10,t-g/2,w-20,1);x.globalAlpha=1});
        root.querySelectorAll('.tr').forEach(e=>{const [l,t,w,h]=box(e);x.fillStyle=vr('--trbg');x.fillRect(l,t,w,h);x.fillStyle=rule;x.fillRect(l,t,w,1);x.fillRect(l,t+h-1,w,1)});
        root.querySelectorAll('.playing').forEach(e=>{x.fillStyle=vr('--play');for(const r of e.getClientRects())x.fillRect(r.left-o.left,r.top-o.top,r.width,r.height)});
        root.querySelectorAll('.sel').forEach(e=>{x.fillStyle=vr('--sel');for(const r of e.getClientRects())x.fillRect(r.left-o.left,r.top-o.top,r.width,r.height)});
        root.querySelectorAll('.fav .num').forEach(e=>{const r=[...e.getClientRects()].pop(),q=parseFloat(getComputedStyle(e).fontSize),w=q*.3,h=q*.5,a=r.left-o.left,b=r.top-o.top+r.height*.5-h*.55;x.fillStyle='#a32534';x.beginPath();x.moveTo(a,b);x.lineTo(a+w,b);x.lineTo(a+w,b+h);x.lineTo(a+w/2,b+h*.76);x.lineTo(a,b+h);x.fill()});
        root.querySelectorAll('.cap').forEach(e=>{const [l,t,w,h]=box(e);RRp(x,l,t,w,h,9,h/2);x.fillStyle=vr('--trbg');x.fill();RRp(x,l+.75,t+.75,w-1.5,h-1.5,8.25,h/2-.75);x.lineWidth=1.5;x.strokeStyle=vr('--gold-dark');x.stroke();RRp(x,l-2.5,t-2.5,w+5,h+5,11.5,h/2+2.5);x.lineWidth=1;x.strokeStyle=vr('--gold');x.stroke();
          e.querySelectorAll('i').forEach(q=>{const [a,b,c2,d2]=box(q);RRp(x,a,b,c2,d2,Math.min(10,c2/2),d2/2);x.fillStyle=vr('--gold');x.fill()})});
        words(root)};
      const words=root=>{
        const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),rg=document.createRange();let pe,f;x.textBaseline='alphabetic';x.textAlign='left';
        for(let n;n=tw.nextNode();){const s=n.data;if(!s.trim())continue;const q=n.parentElement;if(clip&&clip.contains(q)&&root!==clip)continue;
          if(q!==pe){pe=q;const st=getComputedStyle(q);f=`${st.fontStyle} ${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;x.font=f;x.fillStyle=st.color;x.direction=st.direction;x.textAlign=st.direction==='rtl'?'right':'left';
            let m=metric.get(f);if(!m){const t=x.measureText('xا');m=[t.fontBoundingBoxAscent,t.fontBoundingBoxDescent];metric.set(f,m)}pe._m=m}
          const m=pe._m,rtl=x.direction==='rtl',put=(a,b)=>{rg.setStart(n,a);rg.setEnd(n,b);const rs=rg.getClientRects();if(!rs.length)return;if(rs.length>1&&b-a>1&&Math.abs(rs[0].top-rs[rs.length-1].top)>3){const h=(a+b)>>1;let k=a,t=rs[0].top;for(let i=a+1;i<=b;i++){rg.setStart(n,i-1);rg.setEnd(n,i);const z=rg.getBoundingClientRect();if(z.width&&Math.abs(z.top-t)>3){if(i-1>k)put(k,i-1);k=i-1;break}}if(k>a)put(k,b);return}
            const r=rg.getBoundingClientRect();if(!r.width)return;x.fillText(s.slice(a,b),(rtl?r.right:r.left)-o.left,Math.round((r.top-o.top+r.height*m[0]/(m[0]+m[1]))*d)/d)};
          const re=rtl?/\S+/g:/[^\s-]+-*|-+/g;for(let w;w=re.exec(s);)put(w.index,w.index+w[0].length)}};
      if(clip){words(el);x.save();const [l,t,w,h]=box(clip);x.beginPath();x.rect(l-3,t,w+6,h);x.clip();inside(clip);x.restore();const th=el.querySelector('.thumb');if(th){x.fillStyle=vr('--rule');const [a,b,c2,d2]=box(th);x.fillRect(a,b,c2,d2)}}else inside(el);
      const rb=el.querySelector('.ribbon');if(rb){const on=rb.classList.contains('on'),[l,t,w]=box(rb),bw=14,bh=on?92:25,a=l+(w-bw)/2;x.globalAlpha=on?1:.42;const q=x.createLinearGradient(a,0,a+bw,0);q.addColorStop(0,on?'#7c1420':'#8b1824');q.addColorStop(.45,on?'#b52534':'#8b1824');q.addColorStop(1,'#8b1824');x.fillStyle=q;x.beginPath();x.moveTo(a,t);x.lineTo(a+bw,t);x.lineTo(a+bw,t+bh);x.lineTo(a+bw/2,t+bh*.78);x.lineTo(a,t+bh);x.fill();x.globalAlpha=1}
      meas.replaceChildren();
    }
    // the same gutter shading as the still page
    const L=side==='L',g=x.createLinearGradient(L?W:0,0,L?0:W,0);(S.night?[[0,'rgba(0,0,0,.6)'],[.06,'rgba(0,0,0,.2)'],[.2,'rgba(0,0,0,0)']]:[[0,'rgba(70,45,5,.36)'],[.04,'rgba(70,45,5,.12)'],[.11,'rgba(70,45,5,.03)'],[.2,'rgba(70,45,5,0)'],[.2001,'rgba(255,255,255,0)'],[.3,'rgba(255,255,255,.1)'],[.55,'rgba(255,255,255,0)']]).forEach(([a,b])=>g.addColorStop(a,b));x.fillStyle=g;x.fillRect(0,0,W,H);
    return c}
  return{draw};
})();
