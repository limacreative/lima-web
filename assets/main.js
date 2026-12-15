(()=>{
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const lerp=(a,b,t)=>a+(b-a)*t;
let mx=innerWidth/2,my=innerHeight/2,sy=scrollY,lastSy=scrollY,vel=0;
addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY},{passive:true});

// hero title split into letters
$$('.split .ln').forEach((ln,li)=>{
  let d=.15+li*.12;
  const walk=n=>{[...n.childNodes].forEach(c=>{
    if(c.nodeType===3){const f=document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){f.appendChild(document.createTextNode(' '));return}const wd=document.createElement('span');wd.className='wd';[...w].forEach(ch=>{const sp=document.createElement('span');sp.className='ch';sp.textContent=ch;sp.style.animationDelay=(d+=.028)+'s';wd.appendChild(sp)});f.appendChild(wd)});
      c.replaceWith(f)} else walk(c)})};
  walk(ln);
});

// statement words
const st=$('#statement');
if(st){const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){f.appendChild(document.createTextNode(w));return}const s=document.createElement('span');s.className='w';s.textContent=w;f.appendChild(s)});c.replaceWith(f)}else walk(c)})};walk(st)}
const words=st?$$('.w',st):[];

// reveal
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15,rootMargin:'0px 0px -5% 0px'});
$$('.rv').forEach(el=>io.observe(el));

// marquees
const marqs=$$('.marq').map(m=>{const t=$('.track',m),tp=$('template',m);for(let i=0;i<4;i++)t.appendChild(tp.content.cloneNode(true));return{m,t,x:0,base:+m.dataset.speed||1,w:0}});
const measure=()=>marqs.forEach(q=>q.w=q.t.firstElementChild.getBoundingClientRect().width);
addEventListener('load',measure);addEventListener('resize',measure);measure();

// nav
const nav=$('#nav');
$('.burger').addEventListener('click',()=>nav.classList.toggle('open'));
$$('nav ul a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));

// cursor
const c1=$('.cur'),c2=$('.cur2');let cx=mx,cy=my;
if(fine){$$('a,button,.screen,.pack,label').forEach(el=>{el.addEventListener('mouseenter',()=>c2.classList.add('big'));el.addEventListener('mouseleave',()=>c2.classList.remove('big'))})}

// magnetic buttons
if(fine)$$('.mag').forEach(b=>{b.addEventListener('mousemove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.3}px,${(e.clientY-r.top-r.height/2)*.4}px)`});b.addEventListener('mouseleave',()=>b.style.transform='')});

// tilt cards + spotlight
if(fine)$$('.tiltc').forEach(c=>{c.addEventListener('mousemove',e=>{const r=c.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;c.style.setProperty('--mx',px*100+'%');c.style.setProperty('--my',py*100+'%');c.style.transform=`rotateY(${(px-.5)*10}deg) rotateX(${(.5-py)*10}deg) translateZ(0)`});c.addEventListener('mouseleave',()=>c.style.transform='')});

// pack buttons preselect form
$$('[data-pack]').forEach(b=>b.addEventListener('click',()=>{const r=$$('.pills input').find(i=>i.value===b.dataset.pack);if(r)r.checked=true}));

// phone stages (story style)
$$('[data-stage]').forEach(stage=>{
  const sls=$$('.sl',stage),bars=$('.bars',stage),tag=$('.tag',stage),navb=$('.stage-nav',stage),screen=$('.screen',stage),phone=$('.phone',stage);
  let i=0,t0=0,visible=false,raf;
  sls.forEach((s,k)=>{bars.insertAdjacentHTML('beforeend','<i><b></b></i>');const b=document.createElement('button');b.textContent=s.dataset.name;b.onclick=()=>go(k);navb.appendChild(b)});
  const fills=$$('b',bars),btns=$$('button',navb);
  const dur=s=>{const v=$('video',s);return v&&v.duration?v.duration:(+s.dataset.t||6)};
  function go(k){sls.forEach((s,j)=>{const v=$('video',s);s.classList.toggle('on',j===k);if(v){if(j===k&&visible){v.preload='auto';v.currentTime=0;v.play().catch(()=>{})}else v.pause()}});
    fills.forEach((f,j)=>f.style.width=j<k?'100%':'0%');btns.forEach((b,j)=>b.classList.toggle('on',j===k));tag.textContent=sls[k].dataset.name;i=k;t0=performance.now()}
  function tick(now){const s=sls[i],v=$('video',s);let p=v&&v.duration?v.currentTime/v.duration:(now-t0)/1000/dur(s);
    fills[i].style.width=Math.min(p,1)*100+'%';if(p>=.995||(v&&v.ended))go((i+1)%sls.length);raf=requestAnimationFrame(tick)}
  screen.addEventListener('click',e=>{const r=screen.getBoundingClientRect();go((e.clientX-r.left<r.width/3?i-1+sls.length:i+1)%sls.length)});
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible){go(i);cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)}else{cancelAnimationFrame(raf);$$('video',stage).forEach(v=>v.pause())}},{threshold:.25}).observe(stage);
  go(0);
  if(fine)stage.addEventListener('mousemove',e=>{const r=stage.getBoundingClientRect();phone.style.transform=`rotateY(${((e.clientX-r.left)/r.width-.5)*14}deg) rotateX(${(.5-(e.clientY-r.top)/r.height)*10}deg)`});
  stage.addEventListener('mouseleave',()=>phone.style.transform='');
});

// form
const form=$('#form');
form.addEventListener('submit',e=>{e.preventDefault();const d=new URLSearchParams(new FormData(form)).toString();
  fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:d}).then(r=>{if(!r.ok)throw 0;form.classList.add('sent')}).catch(()=>{const b=form.querySelector('button[type=submit]');b.textContent='No se pudo enviar. Escríbenos por WhatsApp o Instagram'})});
$('#yr').textContent=new Date().getFullYear();

// galería: cinta infinita arrastrable
const strip=$('#strip'),trk=$('.strip-track',strip);
trk.innerHTML+=trk.innerHTML;
let gx=0,gw=0,drag=false,sx0=0,gx0=0,moved=0,hover=false,gv=0;
const gmeasure=()=>gw=trk.scrollWidth/2;addEventListener('load',gmeasure);addEventListener('resize',gmeasure);gmeasure();
strip.addEventListener('pointerdown',e=>{drag=true;moved=0;sx0=e.clientX;gx0=gx;strip.classList.add('drag');strip.setPointerCapture(e.pointerId)});
strip.addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-sx0;moved=Math.max(moved,Math.abs(d));const nx=gx0+d;gv=nx-gx;gx=nx});
const end=()=>{drag=false;strip.classList.remove('drag')};
strip.addEventListener('pointerup',e=>{end();if(moved<6){const f=document.elementFromPoint(e.clientX,e.clientY)?.closest('.gi');const im=f&&$('img',f);if(im){$('#lb img').src=im.src;$('#lb img').alt=im.alt;$('#lb').classList.add('on')}}});
strip.addEventListener('pointercancel',end);
strip.addEventListener('mouseenter',()=>hover=true);strip.addEventListener('mouseleave',()=>hover=false);
$('#lb').addEventListener('click',()=>$('#lb').classList.remove('on'));
addEventListener('keydown',e=>{if(e.key==='Escape')$('#lb').classList.remove('on')});
const vio=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting){v.preload='auto';v.play().catch(()=>{})}else v.pause()}),{threshold:.1});
$$('.gi video,.lab-it video').forEach(v=>vio.observe(v));
function gstep(){if(!drag){gv*=.94;gx+=gv+(reduce?0:(hover?-.15:-.7)*(1+Math.abs(vel)*.05))}if(gw){while(gx<=-gw)gx+=gw;while(gx>0)gx-=gw}trk.style.transform=`translateX(${gx}px)`;requestAnimationFrame(gstep)}
requestAnimationFrame(gstep);

// main loop
const heroW=$('.wave-hero .tilt'),hero=$('#hero'),pars=$$('[data-par]'),floats=$$('[data-speed]').filter(e=>!e.classList.contains('marq')),giant=$('.scrolldraw'),pline=$('#pline');
let plen=0;if(pline){plen=pline.getTotalLength();pline.style.strokeDasharray=plen;pline.style.strokeDashoffset=plen}
let hx=0,hy=0;
function loop(){
  sy=scrollY;vel=lerp(vel,sy-lastSy,.1);lastSy=sy;const H=innerHeight;
  // cursor
  if(fine){c1.style.transform=`translate(${mx}px,${my}px)`;cx=lerp(cx,mx,.15);cy=lerp(cy,my,.15);c2.style.transform=`translate(${cx}px,${cy}px)`}
  // nav
  nav.classList.toggle('solid',sy>60);nav.classList.toggle('hide',vel>2&&sy>H&&!nav.classList.contains('open'));
  if(!reduce){
    // hero wave follows mouse + scroll
    hx=lerp(hx,(mx/innerWidth-.5),.06);hy=lerp(hy,(my/innerHeight-.5),.06);
    const hp=Math.min(sy/H,1.2);
    heroW.style.transform=`translate(${hx*50}px,${hy*30+sy*.35}px) rotate(${hx*5}deg) scale(${1+hp*.35})`;
    heroW.style.opacity=1-hp*.9;
    pars.forEach(p=>{const r=p.parentElement.getBoundingClientRect();if(r.bottom<0||r.top>H)return;p.style.transform=`translateY(${-r.top*(+p.dataset.par)}px) scale(1.25)`});
    floats.forEach(f=>{const r=f.parentElement.getBoundingClientRect();if(r.bottom<0||r.top>H)return;const base=f.style.transform.replace(/ translateY\([^)]*\)/,'');f.style.transform=base+` translateY(${(r.top+r.height/2-H/2)*(+f.dataset.speed)}px)`});
    marqs.forEach(q=>{q.x-=(q.base*(1+Math.abs(vel)*.12))*(vel<-.5?-1:1);if(q.w){if(q.x<=-q.w)q.x+=q.w;if(q.x>0)q.x-=q.w}q.t.style.transform=`translateX(${q.x}px)`});
    if(giant){const r=giant.closest('section').getBoundingClientRect();const p=Math.min(Math.max((H-r.top)/(r.height*.7),0),1);giant.style.clipPath=`inset(0 ${100-p*100}% 0 0)`}
    if(pline){const r=pline.closest('section').getBoundingClientRect();const p=Math.min(Math.max((H*.85-r.top)/(r.height*.6),0),1);pline.style.strokeDashoffset=plen*(1-p)}
  }
  if(words.length){const r=st.getBoundingClientRect();const p=(H*.85-r.top)/(r.height+H*.25);const n=Math.floor(p*words.length);words.forEach((w,k)=>w.classList.toggle('on',k<n||reduce))}
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
})();
