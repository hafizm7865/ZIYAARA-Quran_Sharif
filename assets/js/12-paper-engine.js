"use strict";
/* ===== Paper engine (WebGL 2) =====
   A sheet is a fine mesh. Along its width every point carries an angle; the bend starts at the edge that is pulled and
   travels to the spine, so the paper rolls over itself instead of swinging like a board. Its own height casts the shadow. */
let Paper=(()=>{
  const cv=$('#gl'),gl=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance'});if(!gl)return null;
  const PAD=72; // the drawing area reaches under the bars, so a sheet is never cut off when they fade
  const NX=64,NY=20,VN=(NX+1)*(NY+1);
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o},prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}};
  const CAMV=`uniform vec4 uV;uniform mat4 uM;const float D=2400.;
   vec4 view(vec3 p){vec3 q=(uM*vec4(p,1.)).xyz;vec2 o=vec2(0.,uV.w);float w=1.-q.z/D;vec2 s=(q.xy-o)/w+o;return vec4(2.*s.x/uV.x*w,-2.*s.y/uV.y*w,(-q.z/1400.)*w,w);}`;
  // light rays lean, so height moves the shadow sideways
  const SHD=`uniform sampler2D uH;uniform vec4 uA;const vec2 K=vec2(.30,.20);
   float height(vec2 p){return texture(uH,(p-uA.xy)/uA.zw).r;}
   float shade(vec3 p){vec2 c=p.xy+p.z*K;float s=0.,z=p.z/600.;float r=10.+190.*height(c);for(int i=0;i<28;i++){float a=float(i)*2.39996,q=sqrt((float(i)+.5)/28.);float h=height(c+vec2(cos(a),sin(a))*q*r);s+=smoothstep(.008,.34,h-z);}return s/28.;}`;
  const leafP=prog(CAMV+SHD+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aT;out float vS;out vec3 vN;out vec2 vT;void main(){vS=shade(aP);vN=aN;vT=aT;gl_Position=view(aP);}`,
   `in float vS;in vec3 vN;in vec2 vT;uniform sampler2D uF;uniform sampler2D uB;uniform float uO;out vec4 o;const vec3 L=normalize(vec3(-.30,-.34,.89));
   void main(){vec3 n=normalize(vN);bool f=n.z>=0.;vec2 tf=vT,tb=vec2(1.-vT.x,vT.y);vec4 a=texture(uF,tf),b=texture(uB,tb);if(!f)n=-n;vec3 c=f?a.rgb:b.rgb,u=f?b.rgb:a.rgb;
    float d=max(0.,dot(n,L))/L.z,e=1.-n.z;                       // 1 when the sheet lies flat
    c=mix(c,u*vec3(1.,.95,.84),.10*smoothstep(.25,.95,e));       // a little of the other side shows through
    float l=mix(1.,.50+.50*d,smoothstep(0.,.12,e));l-=.20*pow(e,1.5);
    c*=l*mix(vec3(1.),vec3(1.,.97,.90),smoothstep(0.,.8,e));
    vec3 h=normalize(L+vec3(0.,0.,1.));c+=.07*(pow(max(0.,dot(n,h)),26.)-pow(h.z,26.))*smoothstep(0.,.1,e);
    c*=1.-.5*vS;o=vec4(c*uO,uO);}`);
  const hP=prog(`uniform vec4 uA;layout(location=0)in vec3 aP;out float h;void main(){vec2 c=aP.xy+aP.z*vec2(.30,.20);h=aP.z/600.;gl_Position=vec4((c-uA.xy)/uA.zw*2.-1.,0.,1.);}`,`in float h;out vec4 o;void main(){o=vec4(clamp(h,0.,1.));}`);
  const gP=prog(`uniform vec4 uA;layout(location=0)in vec3 aP;out vec2 c;void main(){c=uA.xy+(aP.xy*.5+.5)*uA.zw;gl_Position=vec4(aP.xy,0.,1.);}`,SHD+`in vec2 c;out vec4 o;void main(){o=vec4(shade(vec3(c,0.)));}`);
  const sP=prog(CAMV+`uniform vec4 uA;layout(location=0)in vec3 aP;out vec2 vT;void main(){vT=(aP.xy-uA.xy)/uA.zw;gl_Position=view(aP);}`,`in vec2 vT;uniform sampler2D uG;uniform float uK;out vec4 o;void main(){o=vec4(0.,0.,0.,uK*texture(uG,vT).r);o.rgb=vec3(.07,.04,0.)*o.a;}`);
  const buf=()=>gl.createBuffer(),vbo=buf(),ibo=buf(),qb=buf(),vao=gl.createVertexArray(),qao=gl.createVertexArray(),data=new Float32Array(VN*8);
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);[[0,3,0],[1,3,12],[2,2,24]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,32,o)});
  const id=new Uint16Array(NX*NY*6);let q=0;for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;id.set([a,b,a+1,a+1,b,b+1],q);q+=6}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,id,gl.STATIC_DRAW);
  gl.bindVertexArray(qao);gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindVertexArray(null);
  const HW=384,HH=288,GW=256,GH=192,target=(w,h)=>{const t=gl.createTexture(),f=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);return[t,f]},[ht,fb]=target(HW,HH),[gt,gb]=target(GW,GH),FULL=new Float32Array([-1,-1,0,1,-1,0,-1,1,0,-1,1,0,1,-1,0,1,1,0]);
  const an=gl.getExtension('EXT_texture_filter_anisotropic'),tex=new Map();let lost=false;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();Turn.finish();lost=true;tex.clear();cv.style.visibility='hidden';Paper=null});
  const keyOf=(p,side,s)=>`${ver}.${tv}|${p==='blank'?'b':p?p.m:'e'}|${side}|${Math.round(s||0)}`;
  function has(p,side,s){return tex.has(keyOf(p,side,s))}
  function get(p,side,s=0){const k=keyOf(p,side,s);let t=tex.get(k);if(t){tex.delete(k);tex.set(k,t);return t}
    const c=Raster.draw(p,side,s);t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4);
    c.width=c.height=0;tex.set(k,t);const cap=G.single?8:11;for(const [a,b] of tex){if(tex.size<=cap)break;if(held.has(b))continue;gl.deleteTexture(b);tex.delete(a)}return t}
  const held=new Set();
  /* angle along the sheet: u=0 at the spine, 1 at the free edge */
  const CURL=.92,S5=x=>x<=0?0:x>=1?1:x*x*(3-2*x)*.55+x*.45;
  function angle(t,u,dir,w){const q=t.T*(1+w)-w*(1-u),a=Math.PI*S5(q);return dir>0?a:Math.PI-a}
  function mesh(t){const L=G.W,H=G.H,ds=L/NX,st=NX+1,b=Math.sin(Math.PI*Math.min(1,Math.max(0,t.T))),w=CURL,T0=t.T;let o=0;
    for(let j=0;j<=NY;j++){const v=j/NY,lead=(t.c||0)*(v-.5)*b;t.T=T0+lead;let x=0,z=0;for(let i=0;i<=NX;i++){const a0=i?angle(t,(i-.5)/NX,t.dir,w):0;if(i){x-=Math.cos(a0)*ds;z+=Math.sin(a0)*ds}data[o]=x;data[o+1]=(v-.5)*H;data[o+2]=z+(t.lift||0);data[o+6]=1-i/NX;data[o+7]=v;o+=8}}t.T=T0;
    const g=(i,j,k)=>data[(j*st+i)*8+k];for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const i0=Math.max(0,i-1),i1=Math.min(NX,i+1),j0=Math.max(0,j-1),j1=Math.min(NY,j+1),ax=g(i0,j,0)-g(i1,j,0),ay=g(i0,j,1)-g(i1,j,1),az=g(i0,j,2)-g(i1,j,2),bx=g(i,j1,0)-g(i,j0,0),by=g(i,j1,1)-g(i,j0,1),bz=g(i,j1,2)-g(i,j0,2);let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;const m=1/(Math.hypot(nx,ny,nz)||1),k=(j*st+i)*8;data[k+3]=nx*m;data[k+4]=ny*m;data[k+5]=nz*m}}
  const tip=(T,dir)=>{let x=0;const t={T};for(let i=0;i<32;i++)x-=Math.cos(angle(t,(i+.5)/32,dir,CURL));return x/32}; // -1 left edge, 1 right edge
  function solve(x,dir){let a=0,b=1;for(let i=0;i<20;i++){const m=(a+b)/2;(dir>0?tip(m,dir)<x:tip(m,dir)>x)?a=m:b=m}return(a+b)/2}
  let sharp=1;function size(){const d=Math.max(.5,Math.min(2,devicePixelRatio||1)*sharp),w=Math.round(G.vw*d),h=Math.round((G.vh+2*PAD)*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}}
  function render(list){ // list of sheets, each with its own state and textures
    if(lost)return;size();const zz=cam.z,view=open||!bookM?new Float32Array([zz,0,0,0,0,zz,0,0,0,0,zz,0,G.single?G.W/2*zz:0,cam.y,0,1]):bookM.toFloat32Array();const {W,H}=G,A=[-W*1.15,-H*.62,W*2.5,H*1.4],meshes=list.map(t=>{mesh(t);return data.slice()});
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,HW,HH);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendEquation(gl.MAX);gl.blendFunc(gl.ONE,gl.ONE);gl.useProgram(hP.p);gl.uniform4f(hP.u.uA,...A);gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
    for(const m of meshes){gl.bufferData(gl.ARRAY_BUFFER,m,gl.DYNAMIC_DRAW);gl.drawElements(gl.TRIANGLES,id.length,gl.UNSIGNED_SHORT,0)}
    gl.bindFramebuffer(gl.FRAMEBUFFER,gb);gl.viewport(0,0,GW,GH);gl.disable(gl.BLEND);gl.useProgram(gP.p);gl.uniform4f(gP.u.uA,...A);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,ht);gl.uniform1i(gP.u.uH,2);gl.bindVertexArray(qao);gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.bufferData(gl.ARRAY_BUFFER,FULL,gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,6);gl.enable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.blendEquation(gl.FUNC_ADD);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    const common=p=>{gl.useProgram(p.p);gl.uniform4f(p.u.uV,G.vw,G.vh+2*PAD,0,-.08*G.vh);gl.uniformMatrix4fv(p.u.uM,false,view);gl.uniform4f(p.u.uA,...A);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,p===sP?gt:ht);gl.uniform1i(p===sP?p.u.uG:p.u.uH,2)};
    common(sP);gl.uniform1f(sP.u.uK,S.night?.6:.52);gl.bindVertexArray(qao);gl.bindBuffer(gl.ARRAY_BUFFER,qb);const R=G.single?0:W,h=H/2;gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-W,-h,0,R,-h,0,-W,h,0,-W,h,0,R,-h,0,R,h,0]),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,6);
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);common(leafP);gl.uniform1i(leafP.u.uF,0);gl.uniform1i(leafP.u.uB,1);gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
    list.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t.front);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,t.back);gl.uniform1f(leafP.u.uO,t.o===undefined?1:t.o);gl.bufferData(gl.ARRAY_BUFFER,meshes[i],gl.DYNAMIC_DRAW);gl.drawElements(gl.TRIANGLES,id.length,gl.UNSIGNED_SHORT,0)});gl.bindVertexArray(null)}
  return{get,has,render,solve,tip,held,slow(){if(sharp>.3)sharp*=.75},show(on){cv.style.visibility=on?'visible':'hidden'},ok:()=>!lost};
})();
