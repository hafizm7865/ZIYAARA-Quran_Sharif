"use strict";
/* ===== Plain sheet for browsers without WebGL 2: narrow strips, each bent a little more than the last ===== */
class Leaf{
  constructor(front,back,dir,z=0){
    this.dir=dir;this.z=z;this.twist=0;const n=this.n=G.n,w=this.w=G.W/n;
    const el=this.el=document.createElement('div');el.className='leaf';el.style.top=-G.H/2+'px';this.s=[];let par=el;
    for(let i=0;i<n;i++){const st=document.createElement('div');st.className='strip';st.style.width=w+'px';st.style.right=(i?w:0)+'px';if(!i)st.style.left=-w+'px';
      const face=(src,cls,x)=>{const f=document.createElement('div');f.className='face '+cls;const ov=i<n-1?.7:0;
        f.style.width=w+ov+'px';f.style.left=-ov+'px';const c=src.cloneNode(true);c.style.left=x+'px';
        const a=document.createElement('i');a.className='d0';const b=document.createElement('i');b.className='d1';f.append(c,a,b);st.append(f);return[a,b]};
      const ov=i<n-1?.7:0;
      // front shows page x from W-(i+1)w ; back (mirrored) shows i*w onward
      const f=face(front,'f',-(G.W-(i+1)*w)+ov),b=face(back,'b',-(i*w));
      par.append(st);par=st;this.s.push({el:st,f,b})}
    book.append(el);this.set(dir>0?0:1);
  }
  phi(t){const c=1.4*Math.sin(Math.PI*t)*this.dir,n=this.n;return i=>{const u=(i+.5)/n;return Math.PI*t+c*(u-.5)}}
  tip(t){const p=this.phi(t);let x=0;for(let i=0;i<this.n;i++)x-=this.w*Math.cos(p(i));return x}
  solve(x){let a=0,b=1;for(let i=0;i<18;i++){const m=(a+b)/2;this.tip(m)<x?a=m:b=m}return(a+b)/2}
  set(t){this.t=t;const p=this.phi(t),tw=this.twist*Math.sin(Math.PI*t)*(this.low?1:-1);let prev=0;
    this.el.style.transform=`translateZ(${(1.5+6*Math.sin(Math.PI*t)).toFixed(2)}px)`;
    const dark=(a,back)=>Math.max(0,Math.pow(Math.abs(Math.sin(a)),1.35)*(back?.5:.4)-(back?0:.05)*Math.sin(2*a));
    for(let i=0;i<this.n;i++){const a=p(i),q=this.s[i];q.el.style.transform=`rotateY(${((a-prev)*57.29578).toFixed(3)}deg) rotateX(${tw.toFixed(3)}deg)`;prev=a;
      const a0=i?(a+p(i-1))/2:a,a1=i<this.n-1?(a+p(i+1))/2:a,vis=a<Math.PI*.62,vb=a>Math.PI*.38;
      if(vis){q.f[0].style.opacity=dark(a0).toFixed(3);q.f[1].style.opacity=dark(a1).toFixed(3)}
      if(vb){q.b[1].style.opacity=dark(a0,1).toFixed(3);q.b[0].style.opacity=dark(a1,1).toFixed(3)}}
    if(G.single)this.el.style.opacity=t>.6?Math.max(0,1-(t-.6)*2.6):1}
  remove(){this.el.remove()}
}
