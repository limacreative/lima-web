// Lima Creative Studio · web de cristal (v20)
{
// GoatCounter (contador gratis sin cookies): pon aquí el nombre del contador. En la bio usa ?ref=ig / ?ref=tiktok
const GC='';
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const lite=matchMedia('(hover:none), (max-width:900px)').matches;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{const t=cl((v-a)/(b-a));return t*t*(3-2*t)};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const G=window.Glass||{tone:'night'};

// empezar siempre arriba
if('scrollRestoration' in history)history.scrollRestoration='manual';
if(location.hash)history.replaceState(null,'',location.pathname+location.search);
scrollTo(0,0);
if(GC){const g=document.createElement('script');g.async=true;g.dataset.goatcounter=`https://${GC}.goatcounter.com/count`;g.src='https://gc.zgo.at/count.js';document.body.appendChild(g)}
$('#yr').textContent=new Date().getFullYear();

// intro 0-100
const intro=$('#intro'),num=$('.num',intro),fillI=$('.f',intro);
const endIntro=()=>{if(intro.classList.contains('out'))return;intro.classList.add('out');document.body.classList.remove('intro');setTimeout(()=>intro.remove(),1100)};
if(reduce)endIntro();else{document.body.classList.add('intro');const D=2400,t0=performance.now();
 const it=now=>{if(intro.classList.contains('out'))return;const p=Math.min((now-t0)/D,1),e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;num.textContent=Math.round(e*100);fillI.style.clipPath=`inset(0 ${100-e*100}% 0 0)`;if(p<1)requestAnimationFrame(it);else setTimeout(endIntro,200)};
 requestAnimationFrame(it);$('.skip',intro).addEventListener('click',endIntro)}

// tono por sección + barra de pestañas
const zones=$$('section[data-tone],footer[data-tone]'),links=$$('#tab a'),ind=$('#tab .ind'),theme=$('meta[name=theme-color]');let act=null;
const move=()=>{if(!act)return;ind.style.width=act.offsetWidth+'px';ind.style.transform=`translateX(${act.offsetLeft}px)`};
const onS=()=>{const m=innerHeight*.5;let z=zones[0];for(const s of zones)if(s.getBoundingClientRect().top<=m)z=s;
 const t=z.dataset.tone;if(document.body.dataset.tone!==t){document.body.dataset.tone=t;G.tone=t;if(theme)theme.content={night:'#090B07',paper:'#F6F5F0',lima:'#CFEF4F'}[t]}
 let a=links[0];for(const l of links){const s=$(l.hash);if(s&&s.getBoundingClientRect().top<=m)a=l}
 if(a!==act){act=a;links.forEach(l=>l===a?l.setAttribute('aria-current','true'):l.removeAttribute('aria-current'));move()}
 for(const g of glassEls){const q=g.getBoundingClientRect();if(q.bottom>0&&q.top<innerHeight)g.style.setProperty('--a',(110+60*q.top/innerHeight).toFixed(0)+'deg')}};
const glassEls=$$('.glass');
addEventListener('scroll',onS,{passive:true});addEventListener('resize',()=>{onS();move()});onS();document.fonts.ready.then(move);

// borde que refracta de verdad (Chrome/Edge de escritorio; en el resto, cristal esmerilado)
if(navigator.userAgentData?.brands?.some(b=>b.brand==='Chromium')&&fine){
 const NS='http://www.w3.org/2000/svg',host=$('#lenses');
 const lens=(el,i)=>{const w=el.offsetWidth,h=el.offsetHeight;if(!w||!h)return;const k=w*h>90000?.5:1,W=Math.round(w*k),H=Math.round(h*k),r=Math.min(parseFloat(getComputedStyle(el).borderRadius)||0,h/2)*k,b=Math.min(34*k,H/2.2);
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),d=x.createImageData(W,H);
  for(let v=0;v<H;v++)for(let u=0;u<W;u++){const px=u+.5-W/2,py=v+.5-H/2,qx=Math.abs(px)-W/2+r,qy=Math.abs(py)-H/2+r,ox=Math.max(qx,0),oy=Math.max(qy,0),l=Math.hypot(ox,oy),D=Math.min(Math.max(qx,qy),0)+l-r;
   let nx,ny;if(l>0){nx=ox/l;ny=oy/l}else if(qx>qy){nx=1;ny=0}else{nx=0;ny=1}
   const s=Math.max(0,1+D/b),m=s*s*s,o=(v*W+u)*4;d.data[o]=128-Math.sign(px)*nx*m*127;d.data[o+1]=128-Math.sign(py)*ny*m*127;d.data[o+2]=128;d.data[o+3]=255}
  x.putImageData(d,0,0);let f=document.getElementById('ln'+i);if(!f){f=document.createElementNS(NS,'filter');f.id='ln'+i;host.append(f)}
  for(const[a,z]of Object.entries({x:0,y:0,width:w,height:h,filterUnits:'userSpaceOnUse',primitiveUnits:'userSpaceOnUse','color-interpolation-filters':'sRGB'}))f.setAttribute(a,z);
  f.innerHTML=`<feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="70" xChannelSelector="R" yChannelSelector="G"/>`;
  el.style.backdropFilter=`blur(5px) url(#ln${i}) saturate(1.6)`};
 const all=$$('.lens'),lo=new ResizeObserver(es=>es.forEach(e=>{clearTimeout(e.target.lt);e.target.lt=setTimeout(()=>lens(e.target,all.indexOf(e.target)),120)}));all.forEach(e=>lo.observe(e))}

// ─── Tu marca en un flyer ───
const TYPES={
 noche:{ev:'Noche',foot:'DJ · 23:00 · Entrada libre',more:['Cóctel','Fiesta','Sorteo']},
 tardeo:{ev:'Tardeo',foot:'Música · 18:00 · Vermut',more:['Vermut','Domingo','Sorteo']},
 brunch:{ev:'Brunch',foot:'10:00 a 13:30 · Reserva',more:['Café','Carta','Meriendas']},
 directo:{ev:'En directo',foot:'Concierto · 22:00 · 8 €',more:['Acústico','Jam','Entradas']}};
const fName=$('#fName'),fDate=$('#fDate'),fly=$('#flyer'),fGrid=$('#fGrid');let fType='noche',popT;
const ISO='<svg class="fw" viewBox="0 0 1000 316"><use href="#iso"/></svg>';
const REAL=['esp-nochebuena.webp','pv-carta.webp','esp-sorteo.webp'];
const renderFlyer=()=>{const n=fName.value.trim()||'Tu Bar',T=TYPES[fType],d=fDate.value.trim()||'SÁB 31.12';
 fly.className='flyer t-'+fType;$('.f-ev',fly).textContent=T.ev;$('.f-name',fly).textContent=n;$('.f-date',fly).textContent=d.toUpperCase();$('.f-foot',fly).textContent=T.foot;
 const ws=n.split(/\s+/).filter(Boolean);$('#fAv').textContent=((ws[0]||'T')[0]+(ws[1]||ws[0]||'B').slice(ws[1]?0:1,ws[1]?1:2)).toUpperCase();
 $('#fHandle').textContent='@'+(n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9._]/g,'')||'tubar');
 const keys=Object.keys(TYPES),cells=[];
 cells.push(`<div class="mini t-${fType}">${ISO}<i>${esc(T.ev)}</i><b>${esc(n)}</b></div>`);
 T.more.forEach((m,k)=>cells.push(`<div class="mini t-${keys[(keys.indexOf(fType)+k+1)%4]}">${ISO}<i>${esc(m)}</i><b>${esc(n)}</b></div>`));
 REAL.forEach((r,k)=>cells.splice(2+k*2,0,`<div class="mini real"><img src="assets/img/${r}" alt="" loading="lazy"></div>`));
 cells.push(`<div class="mini t-${fType}">${ISO}<i>${esc(d)}</i><b>${esc(T.ev)}</b></div>`,`<div class="mini t-brunch">${ISO}<i>Hola</i><b>${esc(n)}</b></div>`);
 fGrid.innerHTML=cells.slice(0,9).join('');
 fly.classList.add('pop');clearTimeout(popT);popT=setTimeout(()=>fly.classList.remove('pop'),500)};
fName.addEventListener('input',renderFlyer);fDate.addEventListener('input',renderFlyer);
$$('#fType button').forEach(b=>b.addEventListener('click',()=>{fType=b.dataset.t;$$('#fType button').forEach(x=>x.classList.toggle('on',x===b));renderFlyer()}));
renderFlyer();
$('#fGo').addEventListener('click',()=>{const n=fName.value.trim();if(n)$('#f2').value=n;const r=$$('.pills input').find(i=>i.value==='Pack evento');if(r)r.checked=true;
 const msg=$('#f4');if(!msg.value)msg.value=`Quiero un flyer de ${TYPES[fType].ev.toLowerCase()} para ${n||'mi negocio'} (${fDate.value.trim()}).`});

// packs: preseleccionar en el formulario
$$('[data-pack]').forEach(b=>b.addEventListener('click',()=>{const r=$$('.pills input').find(i=>i.value===b.dataset.pack);if(r)r.checked=true}));

// vídeos sueltos: solo se reproducen a la vista
const vio=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting){v.preload='auto';v.play().catch(()=>{})}else v.pause()}),{threshold:.1});
$$('.ev-cards video').forEach(v=>vio.observe(v));

// aparición
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
$$('.rv').forEach(e=>io.observe(e));

// móviles de los casos (estilo story)
$$('[data-stage]').forEach(stage=>{
 const sls=$$('.sl',stage),bars=$('.bars',stage),tag=$('.tag',stage),navb=$('.stage-nav',stage),screen=$('.screen',stage),phone=$('.phone',stage);
 let i=0,t0=0,visible=false,raf;
 sls.forEach((s,k)=>{bars.insertAdjacentHTML('beforeend','<i><b></b></i>');const b=document.createElement('button');b.textContent=s.dataset.name;b.onclick=()=>go(k);navb.appendChild(b)});
 const fills=$$('b',bars),btns=$$('button',navb);
 const dur=s=>{const v=$('video',s);return v&&v.duration?v.duration:(+s.dataset.t||6)};
 function go(k){sls.forEach((s,j)=>{const v=$('video',s);s.classList.toggle('on',j===k);if(v){if(j===k&&visible){v.preload='auto';v.currentTime=0;v.play().catch(()=>{})}else v.pause()}});
  fills.forEach((f,j)=>f.style.width=j<k?'100%':'0%');btns.forEach((b,j)=>b.classList.toggle('on',j===k));tag.textContent=sls[k].dataset.name;i=k;t0=performance.now()}
 function tick(now){const s=sls[i],v=$('video',s);const p=v&&v.duration?v.currentTime/v.duration:(now-t0)/1000/dur(s);
  fills[i].style.width=Math.min(p,1)*100+'%';if(p>=.995||(v&&v.ended))go((i+1)%sls.length);raf=requestAnimationFrame(tick)}
 screen.addEventListener('click',e=>{const r=screen.getBoundingClientRect();go((e.clientX-r.left<r.width/3?i-1+sls.length:i+1)%sls.length)});
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;cancelAnimationFrame(raf);if(visible){go(i);raf=requestAnimationFrame(tick)}else $$('video',stage).forEach(v=>v.pause())},{threshold:.25}).observe(stage);
 go(0);
 if(fine){stage.addEventListener('mousemove',e=>{const r=stage.getBoundingClientRect();phone.style.transform=`rotateY(${((e.clientX-r.left)/r.width-.5)*14}deg) rotateX(${(.5-(e.clientY-r.top)/r.height)*10}deg)`});stage.addEventListener('mouseleave',()=>phone.style.transform='')}
});

// formulario
const form=$('#form');
form.addEventListener('submit',e=>{e.preventDefault();const d=new URLSearchParams(new FormData(form)).toString();
 fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:d}).then(r=>{if(!r.ok)throw 0;form.classList.add('sent')}).catch(()=>{form.querySelector('button[type=submit]').textContent='No se pudo enviar. Escríbenos por WhatsApp'})});

// visor
const lb=$('#lb'),lbv=$('video',lb);const closeLb=()=>{lb.classList.remove('on');lbv.pause()};
lb.addEventListener('click',closeLb);addEventListener('keydown',e=>{if(e.key==='Escape')closeLb()});

// rueda 360
const ringw=$('#ringw'),ring=$('#ring'),gis=$$('.gi',ring),N=gis.length;
let ang=0,av=0,drag=false,sx0=0,a0=0,moved=0,hover=false,Rz=500,ringVis=false;
const rmeasure=()=>{const w=ring.offsetWidth;Rz=Math.round((w*(innerWidth<700?.95:1.15)*N)/(2*Math.PI));gis.forEach((g,i)=>g.style.transform=`rotateY(${i*360/N}deg) translateZ(${Rz}px)`)};
addEventListener('load',rmeasure);addEventListener('resize',rmeasure);rmeasure();
ringw.addEventListener('pointerdown',e=>{drag=true;moved=0;sx0=e.clientX;a0=ang;ringw.classList.add('drag');ringw.setPointerCapture(e.pointerId)});
ringw.addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-sx0;moved=Math.max(moved,Math.abs(d));const na=a0+d*.25;av=na-ang;ang=na});
const rend=()=>{drag=false;ringw.classList.remove('drag')};
ringw.addEventListener('pointerup',e=>{rend();if(moved>=6)return;let best=null,bz=-1e9;gis.forEach(g=>{const r=g.getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom&&+g.dataset.z>bz){bz=+g.dataset.z;best=g}});
 if(best){const im=$('img',best),vd=$('video',best);if(im){$('img',lb).src=im.src;lb.classList.remove('isv');lbv.pause()}else{lbv.src=vd.src;lb.classList.add('isv');lbv.play().catch(()=>{})}lb.classList.add('on')}});
ringw.addEventListener('pointercancel',rend);
ringw.addEventListener('mouseenter',()=>hover=true);ringw.addEventListener('mouseleave',()=>hover=false);
new IntersectionObserver(([e])=>{ringVis=e.isIntersecting;$$('video',ring).forEach(v=>{if(ringVis){v.preload='auto';v.play().catch(()=>{})}else v.pause()})}).observe(ringw);

// del flyer al reel
const pz=$('#pz'),pzW=$$('.pz-words span'),pzS=$$('.pz-steps li'),pzBar=$('.pz-bar i'),pf=$('.pz-flyer'),pt=$('.pz-ticket'),ps=$('.pz-story'),ph=$('.pz-phone'),pv=$('.pz-phone video');
let H=innerHeight,W=innerWidth;addEventListener('resize',()=>{H=innerHeight;W=innerWidth});

let last=0;
function frame(t){requestAnimationFrame(frame);if(lite&&t-last<30)return;last=t;
 if(ringVis){if(!drag){av*=.93;ang+=av+(reduce?0:(hover?-.04:-.16))}
  ring.style.transform=`translateZ(${-Rz}px) rotateY(${ang}deg)`;
  gis.forEach((g,i)=>{const a=((i*360/N+ang)%360+540)%360-180,c=Math.cos(a*Math.PI/180),back=(1-c)/2;g.dataset.z=c.toFixed(3);
   if(lite)g.style.opacity=(1-back*.7).toFixed(2);else{g.style.filter=back>.08?`blur(${(back*6).toFixed(1)}px) brightness(${(1-back*.45).toFixed(2)})`:'none';g.style.opacity=(1-back*.4).toFixed(2)}g.classList.toggle('front',c>.97)})}
 if(pz){const r=pz.getBoundingClientRect();
  if(r.top<H&&r.bottom>0){const p=cl(-r.top/(r.height-H)),k=p<.34?0:p<.67?1:2;
   pzS.forEach((s,j)=>s.classList.toggle('on',j===k));pzBar.style.width=p*100+'%';
   pzW.forEach((w,j)=>{const lp=cl((p-j/3)*3),on=ss(0,.12,lp)*(1-ss(.88,1,lp));w.style.opacity=(on*.16).toFixed(3);w.style.transform=`translate3d(${lerp(W*.6,-w.offsetWidth+W*.4,lp)}px,0,0)`});
   const a=ss(0,.28,p),b=ss(.34,.6,p),c=ss(.67,.9,p),vw=Math.min(W,900);
   pf.style.transform=`translate3d(${-b*vw*.26*(1-c)}px,${(1-a)*-H*.9}px,0) rotate(${lerp(-28,-4,a)-b*6*(1-c)}deg) scale(${1-c*.35})`;pf.style.opacity=(1-c).toFixed(3);
   pt.style.transform=`translate3d(${b*vw*.02*(1-c)}px,${b*H*.2*(1-c)}px,0) rotate(${b*5}deg) scale(${lerp(.6,1,b)*(1-c*.4)})`;pt.style.opacity=(b*(1-c)).toFixed(3);
   ps.style.transform=`translate3d(${b*vw*.26*(1-c)}px,${-b*H*.04}px,0) rotate(${b*8*(1-c)}deg) scale(${lerp(.6,1,b)*(1-c*.35)})`;ps.style.opacity=(b*(1-c)).toFixed(3);
   ph.style.transform=`translate(-50%,-50%) scale(${lerp(.4,1,c)})`;ph.style.opacity=c.toFixed(3);
   if(pv){if(c>.5&&pv.paused){pv.preload='auto';pv.play().catch(()=>{})}else if(c<.3&&!pv.paused)pv.pause()}
  }else if(pv&&!pv.paused)pv.pause()}
}
requestAnimationFrame(frame);
}
