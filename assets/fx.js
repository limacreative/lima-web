(()=>{
// Efectos v9: arreglo de carga, portada en capas, onda 3D de láminas, cartas apiladas, del flyer al reel, túnel, cristal y GoatCounter
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const lite=matchMedia('(hover:none), (max-width:900px)').matches;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,v)=>{const t=cl((v-a)/(b-a));return t*t*(3-2*t)};

// 1. empezar siempre arriba (antes se quedaba abajo, en el formulario, al recargar)
if('scrollRestoration' in history)history.scrollRestoration='manual';
if(location.hash){history.replaceState(null,'',location.pathname+location.search)}
scrollTo(0,0);addEventListener('load',()=>{if(scrollY<innerHeight*3)scrollTo(0,0)});

// 2. GoatCounter (contador gratis sin cookies). Poner aquí el nombre del contador.
const GC='';
if(GC){const g=document.createElement('script');g.async=true;g.dataset.goatcounter=`https://${GC}.goatcounter.com/count`;g.src='https://gc.zgo.at/count.js';document.body.appendChild(g)}

// 3. brillo del cristal que sigue al ratón
if(fine)$$('.btn').forEach(b=>b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.setProperty('--gx',(e.clientX-r.left)+'px');b.style.setProperty('--gy',(e.clientY-r.top)+'px')}));

let mx=.5,my=.5,hx=0,hy=0;addEventListener('pointermove',e=>{mx=e.clientX/innerWidth;my=e.clientY/innerHeight},{passive:true});
const layers=$$('#hero [data-depth]'),cases=$$('.stack>.case');
const pz=$('#pz'),pzW=$$('.pz-words span'),pzS=$$('.pz-steps li'),pzBar=$('.pz-bar i'),fly=$('.pz-flyer'),tic=$('.pz-ticket'),sto=$('.pz-story'),pho=$('.pz-phone'),pv=$('.pz-phone video');
const tunel=$('#tunel'),tnTxt=$('.tn-txt');
const evv=$('.evc.c3 video');
if(evv)new IntersectionObserver(([e])=>{if(e.isIntersecting){evv.preload='auto';evv.play().catch(()=>{})}else evv.pause()}).observe(evv);
let H=innerHeight;addEventListener('resize',()=>{H=innerHeight;sizeCv()});

// 4. onda 3D de láminas (canvas 2D, sin librerías)
const cv=$('#ribbon'),cx=cv.getContext('2d');let W=0,CH=0,dpr=1;
const N=lite?84:150;
function sizeCv(){dpr=Math.min(devicePixelRatio||1,lite?1:1.5);W=innerWidth;CH=innerHeight;cv.width=W*dpr;cv.height=CH*dpr;cx.setTransform(dpr,0,0,dpr,0,0)}
sizeCv();
const L=[-.35,-.55,-.76],Ll=Math.hypot(...L);L.forEach((v,i)=>L[i]=v/Ll);
const T=[188,200,206],D=[15,15,14],LI=[207,239,79];
const quads=new Array(N);
function ribbon(time,sy,m,tq,g){
  const f=Math.min(W,CH)*1.3,ph=sy/CH*.85+time*.00012,yo=Math.sin(sy/CH*.9)*CH*.16,big=Math.max(W,CH);
  for(let i=0;i<N;i++){
    const u=i/(N-1);
    // cinta: onda que cruza la pantalla girando sobre sí misma
    const ax=(u-.5)*W*2.3*lerp(.25,1,g),ay=(Math.sin(u*Math.PI*2.3+ph)*CH*.2+yo)*lerp(.2,1,g)-CH*.1*(1-ss(0,CH,sy)),az=Math.cos(u*Math.PI*1.6+ph*.7)*W*.22+W*.12;
    const th=u*Math.PI*4.2+ph*1.4,dy=Math.cos(th),dz=Math.sin(th),hl=CH*.13*(.75+.25*Math.sin(u*9+ph))*lerp(.05,1,g);
    const tx=W*2.3/N*.36;
    // túnel: hélice que se aleja, láminas radiales
    const a=u*Math.PI*2*5.2+tq*2.2,R=Math.min(W,CH)*.36,tz=u*big*3.2-tq*big*.9,ca=Math.cos(a),sa=Math.sin(a),tl=Math.min(W,CH)*.22,tw=big*3.2/N*.55;
    const c=[];
    for(const[s1,s2]of[[-1,-1],[1,-1],[1,1],[-1,1]]){
      const r1=[ax+s2*tx/2,ay+s1*hl*dy,az+s1*hl*dz];
      const r2=[ca*(R+tl*(s1+1)/2)-sa*s2*tw*.32,sa*(R+tl*(s1+1)/2)+ca*s2*tw*.32,tz+s2*tw/2];
      c.push([lerp(r1[0],r2[0],m),lerp(r1[1],r2[1],m),lerp(r1[2],r2[2],m)]);
    }
    // normal de la lámina para la luz
    const n1=[0,-dz,dy],n2=[0,0,1],n=[lerp(n1[0],n2[0]*ca,m),lerp(n1[1],n2[1],m),lerp(n1[2],n2[2],m)+m*.3*sa];
    const nl=Math.hypot(...n)||1,b=Math.abs((n[0]*L[0]+n[1]*L[1]+n[2]*L[2])/nl);
    let z=0;const pts=c.map(p=>{const d=p[2]+f;z+=p[2];const k=f/Math.max(d,f*.08);return[W/2+p[0]*k,CH/2+p[1]*k]});
    quads[i]={pts,z:z/4,b,u};
  }
  quads.sort((p,q)=>q.z-p.z);
  cx.clearRect(0,0,W,CH);
  for(const q of quads){
    const fog=cl(1-(q.z-W*.3)/(big*2.6)),sp=Math.pow(q.b,7),base=.12+.78*Math.pow(q.b,1.6);
    const col=[0,1,2].map(j=>Math.round(lerp(lerp(D[j],T[j],base),LI[j],sp*.75)));
    cx.globalAlpha=cl(fog*(.5+.5*q.b));
    cx.fillStyle=`rgb(${col})`;cx.beginPath();cx.moveTo(...q.pts[0]);for(let k=1;k<4;k++)cx.lineTo(...q.pts[k]);cx.closePath();cx.fill();
  }
  cx.globalAlpha=1;
}

// 5. bucle principal
let last=0,born=null;
function frame(t){
  requestAnimationFrame(frame);
  if(lite&&t-last<33)return;last=t;
  const sy=scrollY;
  // portada en capas
  if(!reduce&&sy<H*1.3){hx=lerp(hx,mx-.5,.06);hy=lerp(hy,my-.5,.06);
    layers.forEach(el=>{const d=+el.dataset.depth,dm=fine?+(el.dataset.dm||0):0,fd=+(el.dataset.fade||0);
      el.style.transform=`translate3d(${hx*dm*60}px,${hy*dm*40+sy*d}px,0)`;if(fd)el.style.opacity=cl(1-sy/H*fd).toFixed(3)})}
  // cartas apiladas
  cases.forEach((c,i)=>{const h=c.offsetHeight;c.style.top=Math.min(0,H-h)+'px';const nx=cases[i+1];if(!nx)return;
    const p=cl(1-nx.getBoundingClientRect().top/H);c.style.transform=`scale(${(1-p*.07).toFixed(4)})`;if(!lite)c.style.filter=p>.01?`brightness(${(1-p*.45).toFixed(3)})`:'none'});
  // del flyer al reel
  if(pz){const r=pz.getBoundingClientRect(),p=cl(-r.top/(r.height-H));
    if(r.top<H&&r.bottom>0){
      const k=p<.34?0:p<.67?1:2;pzS.forEach((s,j)=>s.classList.toggle('on',j===k));pzBar.style.width=p*100+'%';
      pzW.forEach((w,j)=>{const lp=cl((p-j/3)/(1/3)*1.0);const on=ss(0,.12,lp)*(1-ss(.88,1,lp));w.style.opacity=(on*.13).toFixed(3);w.style.transform=`translate3d(${lerp(W*.6,-w.offsetWidth+W*.4,lp)}px,0,0)`});
      const a=ss(0,.28,p),b=ss(.34,.6,p),c=ss(.67,.9,p),vw=Math.min(W,900);
      fly.style.transform=`translate3d(${-b*vw*.26*(1-c)}px,${(1-a)*-H*.9}px,0) rotate(${lerp(-28,-4,a)-b*6*(1-c)}deg) scale(${1-c*.35})`;fly.style.opacity=(1-c).toFixed(3);
      tic.style.transform=`translate3d(${b*vw*.02*(1-c)}px,${b*H*.2*(1-c)}px,0) rotate(${b*5}deg) scale(${lerp(.6,1,b)*(1-c*.4)})`;tic.style.opacity=(b*(1-c)).toFixed(3);
      sto.style.transform=`translate3d(${b*vw*.26*(1-c)}px,${-b*H*.04}px,0) rotate(${b*8*(1-c)}deg) scale(${lerp(.6,1,b)*(1-c*.35)})`;sto.style.opacity=(b*(1-c)).toFixed(3);
      pho.style.transform=`translate(-50%,-50%) scale(${lerp(.4,1,c)})`;pho.style.opacity=c.toFixed(3);
      if(pv){if(c>.5&&pv.paused){pv.preload='auto';pv.play().catch(()=>{})}else if(c<.3&&!pv.paused)pv.pause()}
    }else if(pv&&!pv.paused)pv.pause()}
  // túnel final y onda
  let m=0,tq=0;
  let q=0;
  if(tunel){const r=tunel.getBoundingClientRect(),e=cl((H-r.top)/H);q=cl(-r.top/(r.height-H));tq=e*.6+q;m=ss(.15,.95,e);
    const tx=ss(.2,.5,q);tnTxt.style.opacity=tx.toFixed(3);tnTxt.style.transform=`scale(${lerp(.88,1,tx)})`;tnTxt.style.pointerEvents=tx>.5?'auto':'none'}
  if(born===null&&!document.body.classList.contains('intro'))born=t;
  const g=born===null?0:ss(0,1500,t-born),endFade=1-ss(.85,1,q);
  const op=reduce?0:g*lerp(lerp(.85,.55,ss(0,H,sy)),.8,m)*endFade;
  cv.style.opacity=op.toFixed(3);
  if(op>.01)ribbon(reduce?0:t,sy,m,tq,g);
}
requestAnimationFrame(frame);
})();
