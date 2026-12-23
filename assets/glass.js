// Lima · escena de cristal líquido: un solo lienzo fijo detrás de toda la web, con el logo de cristal en la portada.
// Cada pieza de cristal busca su sitio en los <i class="g" data-g="0|1|2"> de cada sección y viaja de uno a otro al hacer scroll.
window.Glass=(()=>{
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,root=document.documentElement;
const cv=document.getElementById('gl');
const gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'});
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const TONE={
 night:{base:'#090B07',mid:'#2E3A1F',hi:'#CFEF4F',ink:'#F6F5F0',k:0},
 paper:{base:'#F6F5F0',mid:'#E2EAC6',hi:'#B9D93C',ink:'#0F0F0E',k:1},
 warm:{base:'#0E0A06',mid:'#4A2A12',hi:'#F0A848',ink:'#F6F5F0',k:0},
 cafe:{base:'#F3ECE1',mid:'#E4D5C0',hi:'#FFFDF8',ink:'#2B1D14',k:1},
 green:{base:'#173009',mid:'#4C8222',hi:'#A6D046',ink:'#F6F5F0',k:0},
 fin:{base:'#04090A',mid:'#0C3A36',hi:'#10B981',ink:'#F6F5F0',k:0},
 lima:{base:'#CFEF4F',mid:'#E8F99C',hi:'#FBFFE6',ink:'#0F0F0E',k:.7}};
for(const t of Object.values(TONE))for(const c of['base','mid','hi','ink'])t[c]=hex(t[c]);
const api={ok:false,tone:'night',repaint(){}};
if(!gl){root.classList.add('nogl');return api}

const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS=`precision highp float;
uniform vec2 res;uniform float dpr,t,flow,paper,side;uniform vec3 cb,cm,ch,ci;uniform vec2 light;
uniform vec4 G[4];uniform vec4 P[4];uniform vec4 C[4];
uniform sampler2D tx;uniform vec4 T;uniform vec4 S;uniform sampler2D lt;uniform vec4 LG;uniform float LR;
vec3 bg(vec2 p){
 vec2 u=p/min(res.x,res.y)*1.15;u.y+=flow;
 u+=.34*sin(u.yx*2.1+t*vec2(.13,.17)+vec2(0.,2.));u+=.17*sin(u.yx*4.3-t*vec2(.11,.07)+1.);
 float b=.5+.5*sin(u.x*2.3+u.y*3.1);
 float m=mix(1.,mix(.16,1.,smoothstep(.35,1.15,p.x/res.x*.75+p.y/res.y*.5)),side);
 vec3 c=mix(cb,cm,smoothstep(.25,1.,b)*m);
 c=mix(c,ch,pow(b,7.)*.72*m);
 c=mix(c,cb*.55,pow(1.-b,5.)*.5*m*(1.-paper));
 // el sol: un disco nítido detrás del cristal, para que haya algo que doblar
 float ds=length(p-S.xy)-S.z,gy=clamp((p.y-S.y)/max(S.z,1.)*.5+.5,0.,1.);
 c+=ch*exp(-max(ds,0.)/(S.z*.55+1.))*.42*S.w;
 c=mix(c,mix(mix(vec3(.97,1.,.86),ch,smoothstep(0.,.45,gy)),cm,smoothstep(.45,1.1,gy)),smoothstep(1.,-1.,ds)*S.w);
 vec2 q=(p-T.xy)/T.zw;
 if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)c=mix(c,ci,texture2D(tx,q).a);
 c+=(fract(sin(dot(floor(p),vec2(12.9898,78.233)))*43758.5453)-.5)*.045;
 return c;}
float sd(vec2 p,vec2 b,float R,float r){
 vec2 k=abs(p)-b+r;float d=min(max(k.x,k.y),0.)+length(max(k,0.))-r;
 vec2 c=p+b-R;if(c.x<0.&&c.y<0.)d=max(d,length(c)-R);return d;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
// logo: campo de distancias precalculado (2320x952 px a 2000 px de ancho de logo, ±96 px)
float logo(vec2 p){if(LG.z<2.)return 1e4;vec2 l=p-LG.xy;float c=cos(LR),s=sin(LR);l=vec2(c*l.x+s*l.y,-s*l.x+c*l.y);
 float k=LG.z/2000.;vec2 u=l/(vec2(2320.,952.)*k)+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return 1e4;
 u.y=clamp(u.y,.004,.996);float a=floor(min(LG.w,1.999)),f=LG.w-a;
 float v=mix(texture2D(lt,vec2(u.x,(u.y+a)/3.)).r,texture2D(lt,vec2(u.x,(u.y+a+1.)/3.)).r,f);if(v<.01)return 1e4;return (128.-v*255.)/127.*96.*k;}
float map(vec2 p){float d=logo(p);for(int i=0;i<4;i++)if(G[i].z>1.)d=smin(d,sd(p-G[i].xy,G[i].zw,P[i].x,P[i].y),P[i].w);return d;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,res.y*dpr-gl_FragCoord.y)/dpr;
 float d=map(p);vec3 col;
 if(d>70.){col=bg(p);}
 else{
  vec2 e=vec2(1.,0.);vec2 g=vec2(map(p+e)-map(p-e),map(p+e.yx)-map(p-e.yx));g/=max(length(g),1e-4);
  vec4 ti=vec4(0.);vec2 dome=vec2(0.);float ws=0.,fl=0.,bw=0.;
  for(int i=0;i<4;i++)if(G[i].z>1.){
   vec2 l=p-G[i].xy;float w=exp(-clamp(sd(l,G[i].zw,P[i].x,P[i].y),-160.,160.)/12.);
   float lv=G[i].y+G[i].w-2.*G[i].w*P[i].z+(sin(p.x*.028+t*1.7)*5.+sin(p.x*.051-t*1.2)*3.)*step(.005,P[i].z);
   ws+=w;ti+=C[i]*w;dome+=l/max(G[i].zw,vec2(1.))*min(G[i].z,G[i].w)*w;fl+=smoothstep(-1.,1.,p.y-lv)*step(.005,P[i].z)*w;bw+=min(min(G[i].z,G[i].w)*.62,46.)*w;}
  {float dl=logo(p);float w=exp(-clamp(dl,-160.,160.)/12.)*step(dl,1e3);ws+=w;ti+=vec4(.81,.94,.31,.30)*w;bw+=LG.z*.045*w;}
  ti/=max(ws,1e-4);dome/=max(ws,1e-4);fl/=max(ws,1e-4);bw/=max(ws,1e-4);
  vec3 o=bg(p);
  float sh=exp(-max(map(p-vec2(0.,20.)),0.)/26.);
  o*=1.-sh*mix(.5,.13,paper);
  o+=ti.rgb*exp(-max(d,0.)/22.)*.07*(1.-paper);
  float x=clamp(-d/bw,0.,1.),s=1.-x;
  float slope=s*s*s;
  vec2 off=-g*slope*bw*1.9-dome*.13;
  float ca=.05+slope*.10;
  vec3 r;r.r=bg(p+off*(1.-ca)).r;r.g=bg(p+off).g;r.b=bg(p+off*(1.+ca)).b;
  r=mix(r,r*ti.rgb*1.15+ti.rgb*.22,ti.a);
  vec3 lq=mix(vec3(.28,.36,.06),vec3(.81,.94,.31),clamp(.5+dome.y/-260.+.3*x,0.,1.));
  r=mix(r,r*.35+lq*.8,fl*.9);
  float a=dot(g,light);
  float rim=smoothstep(.0,.9,s)*pow(s,5.);
  r+=vec3(1.)*rim*(pow(max(a,0.),2.)*1.0+pow(max(-a,0.),3.)*.65)*mix(1.,.9,paper);
  float hair=smoothstep(2.6,.4,abs(d+1.6));
  r+=hair*(.22+.75*abs(a))*mix(.75,.55,paper);
  r*=1.-pow(s,3.)*mix(.18,.22,paper)*(1.-abs(a));
  vec2 dn=dome*light;r+=vec3(1.)*smoothstep(.0,140.,dn.x+dn.y)*.07;
  col=mix(o,r,smoothstep(.7,-.7,d));
 }
 col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/160.;
 gl_FragColor=vec4(col,1.);}`;
const sh=(y,s)=>{const o=gl.createShader(y);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
let U;const init=()=>{const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error('link');gl.useProgram(pr);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(pr,'a'),2,gl.FLOAT,false,0,0);
 U={};for(const n of['res','dpr','t','flow','paper','side','cb','cm','ch','ci','light','G','P','C','tx','T','S','lt','LG','LR'])U[n]=gl.getUniformLocation(pr,n);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 gl.uniform1i(U.tx,0);gl.uniform1i(U.lt,1);gl.activeTexture(gl.TEXTURE1);const lt=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,lt);
 for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,1,1,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,new Uint8Array([0]));
 const im=new Image();im.onload=()=>{gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,lt);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,gl.LUMINANCE,gl.UNSIGNED_BYTE,im);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.activeTexture(gl.TEXTURE0);api.logoReady=true};im.src='assets/img/logos-sdf.png';
 gl.activeTexture(gl.TEXTURE0)};
try{init()}catch(e){console.warn(e);root.classList.add('nogl');return api}

// ── titulares pintados dentro de la escena, para que el cristal los deforme de verdad
const pc=document.createElement('canvas'),px=pc.getContext('2d'),paints=[...document.querySelectorAll('.paint')];let painted=null,Tr=[0,0,1,1];
const PAD=20;
const paint=el=>{const q=el.getBoundingClientRect(),k=Math.min(devicePixelRatio||1,2),W=Math.ceil(q.width+PAD*2),H=Math.ceil(q.height+PAD*2);
 pc.width=W*k;pc.height=H*k;px.setTransform(k,0,0,k,0,0);px.fillStyle='#fff';px.textBaseline='alphabetic';
 const tw=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),r=document.createRange();let n;
 while(n=tw.nextNode()){const s=getComputedStyle(n.parentElement);px.font=`${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;const as=px.measureText('H').fontBoundingBoxAscent;
  for(let i=0;i<n.length;i++){if(!n.data[i].trim())continue;r.setStart(n,i);r.setEnd(n,i+1);const c=r.getBoundingClientRect();px.fillText(n.data[i],c.left-q.left+PAD,c.top-q.top+PAD+as)}}
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pc);painted=el};
api.repaint=()=>{painted=null};
const slots=[document.getElementById('logoSlot')].filter(Boolean);let b0=performance.now();

// ── piezas
const secs=[...document.querySelectorAll('section,footer')].map(s=>({s,g:[0,1,2].map(i=>s.querySelector(`.g[data-g="${i}"]`))})).filter(o=>o.g.some(Boolean));
const TINT=[[1,1,1,.16],[.95,1,.8,.2],[.81,.94,.31,.48],[1,1,1,.05]];
const cur=[0,1,2].map(()=>null),dy=()=>scrollY;
const box=(o,i)=>{const e=o.g[i];if(!e){const q=o.s.getBoundingClientRect();return[q.right-80,q.top+dy()+q.height/2,0,0,0,0,0]}
 const q=e.getBoundingClientRect(),w=q.width/2,h=q.height/2,m=Math.min(w,h),k=e.dataset.r||'q';
 return[q.left+w,q.top+dy()+h,w,h,k==='q'?m*2*.98:k==='c'?m:Math.min(m,+k||30),k==='q'?Math.min(14,m*.2):k==='c'?m:Math.min(m,+k||30),e.fill||0]};
let W=0,H=0,dpr=1,cap=Math.min(devicePixelRatio||1,2);
const size=()=>{W=cv.clientWidth;H=cv.clientHeight;dpr=cap;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);gl.viewport(0,0,cv.width,cv.height);painted=null};
addEventListener('resize',size);size();
const mouse={x:innerWidth*.62,y:innerHeight*.42,on:false},dr={x:mouse.x,y:mouse.y,r:0};
if(matchMedia('(hover:hover) and (pointer:fine)').matches)addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;mouse.on=true},{passive:true});
const suns=[...document.querySelectorAll('.sun')],sun=[0,0,1,0];
const cs={...JSON.parse(JSON.stringify(TONE.night)),side:1};
const ss=x=>x*x*(3-2*x),cl=x=>Math.min(1,Math.max(0,x));
let t0=performance.now(),last=t0,slow=0,frames=0,clock=reduce?14:0,dead=false;
const frame=now=>{
 if(dead)return;requestAnimationFrame(frame);if(document.hidden)return;
 const dt=Math.min(.3,(now-last)/1000);last=now;if(!reduce)clock+=Math.min(dt,.05);
 // si el dispositivo va justo, baja la resolución antes que la fluidez
 if(++frames>30&&now-t0>1500){slow=slow*.95+(dt>.028?1:0)*.05;if(slow>.6&&cap>1){cap=Math.max(1,cap-.35);slow=0;frames=0;size()}}
 const sy=dy(),mid=secs.map(o=>{const q=o.s.getBoundingClientRect();return Math.max(0,q.top+sy+q.height/2-H/2)});
 let j=0;while(j<secs.length-1&&mid[j+1]<=sy)j++;
 const n=Math.min(j+1,secs.length-1),gap=mid[n]-mid[j],win=Math.min(gap||1,H*.85),f=n===j?0:ss(cl((sy-(mid[j]+mid[n])/2+win/2)/win)),far=gap>H*1.5?1-Math.sin(Math.PI*f)*.97:1;
 if(api.intro)b0=now;const born=reduce?1:cl((now-b0)/1700),G=[],P=[],C=[];
 for(let i=0;i<3;i++){const a=box(secs[j],i),b=box(secs[n],i),v=a.map((x,k)=>x+(b[k]-x)*f);v[2]*=far;v[3]*=far;v[4]*=far;v[5]*=far;
  let c=cur[i];if(!c)c=cur[i]=v.slice();const z=reduce?1:1-Math.exp(-dt*11);for(let k=0;k<7;k++)c[k]+=(v[k]-c[k])*z;
  const o=1-Math.pow(1-cl(born*1.5-i*.18),4),bob=reduce?0:Math.sin(clock*.8+i*1.9)*5*(c[2]>30?1:.3);
  G.push(c[0],c[1]-sy+bob+(1-o)*H*.55,c[2]*(.55+.45*o),c[3]*(.55+.45*o));P.push(c[4]*(.55+.45*o),c[5],c[6],26);C.push(...TINT[i])}
 // gota que sigue al ratón y se funde con las piezas
 if(!mouse.on){mouse.x=W*(.6+.24*Math.sin(clock*.37));mouse.y=H*(.44+.2*Math.sin(clock*.53+1))}
 const z=1-Math.exp(-dt*7);dr.x+=(mouse.x-dr.x)*z;dr.y+=(mouse.y-dr.y)*z;const top=cl(1-sy/(H*.8));dr.r+=((mouse.on||top>0?(W<700?28:46)*(.55+.45*top):0)*born-dr.r)*.08;
 if(!mouse.on&&(top<=0||W<700))dr.r*=.8;if(reduce)dr.r=0;
 G.push(dr.x,dr.y,dr.r,dr.r);P.push(dr.r,dr.r,0,60);C.push(...TINT[3]);
 const tn=TONE[api.tone],e=reduce?1:1-Math.exp(-dt*7);for(const c of['base','mid','hi','ink'])for(let k=0;k<3;k++)cs[c][k]+=(tn[c][k]-cs[c][k])*e;cs.k+=(tn.k-cs.k)*e;
 let el=null,bd=1e9;for(const p of paints){const q=p.getBoundingClientRect();if(q.bottom<-40||q.top>H+40)continue;const dd=Math.abs(q.top+q.height/2-H/2);if(dd<bd){bd=dd;el=p}}
 if(el&&!api.intro){if(painted!==el&&api.fonts)paint(el);const q=el.getBoundingClientRect();if(painted===el)Tr=[q.left-PAD,q.top-PAD,q.width+PAD*2,q.height+PAD*2]}else Tr=[-9999,0,1,1];
 let sn=null;for(const u of suns){const q=u.getBoundingClientRect();if(q.bottom>-H*.3&&q.top<H*1.1)sn=q}
 if(sn){sun[0]=sn.left+sn.width/2+(dr.x/W-.5)*-36;sun[1]=sn.top+sn.height/2+(dr.y/H-.5)*-24+(1-ss(born))*H*.35;sun[2]=sn.width/2}sun[3]+=((sn&&api.tone==='night'?born:0)-sun[3])*e;
 // logo de cristal: ocupa el hueco #logoSlot de la portada, sube y se encoge al bajar
 // logo de cristal: en la carga está en el centro y luego vuela a su sitio en la portada
 let LG=[0,0,0,0],LR=0;
 if(api.logoReady&&slots.length){const q=slots[0].getBoundingClientRect(),k=ss(born),bt=reduce?0:Math.sin(clock*2.2)*.012;
  const iw=Math.min(W*.8,760)*(.75+.25*ss(cl(api.ip||0))),hx=q.left+q.width/2,hy=q.top+q.height/2;
  if(q.bottom>-q.height){LG=[W/2+(hx-W/2)*k+(dr.x/W-.5)*-22*k,H/2+(hy-H/2)*k,(iw+(q.width-iw)*k)*(1+bt),0];LR=reduce?0:Math.sin(clock*.6)*.035+(dr.x/W-.5)*.06*k}}
 if(api.intro)for(let i=2;i<G.length;i+=4)G[i]=0;
 gl.uniform4fv(U.LG,LG);gl.uniform1f(U.LR,LR);
 gl.uniform4fv(U.S,sun);
 gl.uniform2f(U.res,W,H);gl.uniform1f(U.dpr,dpr);gl.uniform1f(U.t,clock+20);gl.uniform1f(U.flow,sy/H*.33);gl.uniform1f(U.paper,cs.k);gl.uniform1f(U.side,1);
 gl.uniform3fv(U.cb,cs.base);gl.uniform3fv(U.cm,cs.mid);gl.uniform3fv(U.ch,cs.hi);gl.uniform3fv(U.ci,cs.ink);
 const lx=(dr.x/W-.5)*.7-.62,l=Math.hypot(lx,-.78);gl.uniform2f(U.light,lx/l,-.78/l);
 gl.uniform4fv(U.G,G);gl.uniform4fv(U.P,P);gl.uniform4fv(U.C,C);gl.uniform4fv(U.T,Tr);gl.drawArrays(gl.TRIANGLES,0,3);
 if(painted)painted.classList.add('on');
 if(!api.ok){api.ok=true;root.classList.add('gl')}
};
cv.addEventListener('webglcontextlost',()=>{dead=true;root.classList.remove('gl');root.classList.add('nogl')});
document.fonts.load('600 80px "Inter Display"').catch(()=>{}).then(()=>document.fonts.ready).then(()=>{api.fonts=true;painted=null});
requestAnimationFrame(frame);
return api})();
