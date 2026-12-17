(()=>{
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const lerp=(a,b,t)=>a+(b-a)*t;
const lite=matchMedia('(hover:none), (max-width:900px)').matches;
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

// galería: carrusel 3D 360
const ringw=$('#ringw'),ring=$('#ring'),gis=$$('.gi',ring),N=gis.length;
let ang=0,av=0,drag=false,sx0=0,a0=0,moved=0,hover=false,Rz=500;
const rmeasure=()=>{const w=ring.offsetWidth;Rz=Math.round((w*(innerWidth<700?.95:1.15)*N)/(2*Math.PI));gis.forEach((g,i)=>g.style.transform=`rotateY(${i*360/N}deg) translateZ(${Rz}px)`);ring.style.setProperty('--rz',Rz+'px')};
addEventListener('load',rmeasure);addEventListener('resize',rmeasure);rmeasure();
ringw.addEventListener('pointerdown',e=>{drag=true;moved=0;sx0=e.clientX;a0=ang;ringw.classList.add('drag');ringw.setPointerCapture(e.pointerId)});
ringw.addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-sx0;moved=Math.max(moved,Math.abs(d));const na=a0+d*.25;av=na-ang;ang=na});
const rend=()=>{drag=false;ringw.classList.remove('drag')};
ringw.addEventListener('pointerup',e=>{rend();if(moved<6){let best=null,bz=-1e9;gis.forEach(g=>{const r=g.getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom&&+g.dataset.z>bz){bz=+g.dataset.z;best=g}});
  if(best){const lb=$('#lb'),im=$('img',best),vd=$('video',best),lv=$('video',lb);if(im){$('img',lb).src=im.src;lb.classList.remove('isv');lv.pause()}else{lv.src=vd.src;lb.classList.add('isv');lv.play().catch(()=>{})}lb.classList.add('on')}}});
ringw.addEventListener('pointercancel',rend);
ringw.addEventListener('mouseenter',()=>hover=true);ringw.addEventListener('mouseleave',()=>hover=false);
$('#lb').addEventListener('click',()=>{$('#lb').classList.remove('on');$('#lb video').pause()});
addEventListener('keydown',e=>{if(e.key==='Escape'){$('#lb').classList.remove('on');$('#lb video').pause()}});
let ringVis=false;new IntersectionObserver(([e])=>{ringVis=e.isIntersecting;$$('video',ring).forEach(v=>{if(ringVis){v.preload='auto';v.play().catch(()=>{})}else v.pause()})}).observe(ringw);
const vio=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting){v.preload='auto';v.play().catch(()=>{})}else v.pause()}),{threshold:.1});
$$('.est-reel video').forEach(v=>vio.observe(v));
function rstep(){if(!drag){av*=.93;ang+=av+(reduce?0:(hover?-.04:-.16))}
  if(ringVis){ring.style.transform=`translateZ(${-Rz}px) rotateY(${ang}deg)`;
    gis.forEach((g,i)=>{let a=((i*360/N+ang)%360+540)%360-180;const c=Math.cos(a*Math.PI/180);g.dataset.z=c.toFixed(3);
      const back=(1-c)/2;if(lite){g.style.opacity=(1-back*.7).toFixed(2)}else{g.style.filter=back>.08?`blur(${(back*7).toFixed(1)}px) saturate(${(1-back*.5).toFixed(2)}) brightness(${(1-back*.45).toFixed(2)})`:'none';g.style.opacity=(1-back*.4).toFixed(2)}g.classList.toggle('front',c>.97)})}
  requestAnimationFrame(rstep)}
requestAnimationFrame(rstep);

// intro 0-100
const intro=$('#intro'),heroRv=$$('#hero .rv');
heroRv.forEach(el=>io.unobserve(el));
function endIntro(){if(!document.body.classList.contains('intro'))return;intro.classList.add('out');document.body.classList.remove('intro');heroRv.forEach(el=>el.classList.add('in'));setTimeout(()=>{intro.style.display='none'},1300)}
if(reduce){intro.style.display='none';document.body.classList.remove('intro');heroRv.forEach(el=>el.classList.add('in'))}else{
  const D=3000,t0=performance.now(),num=$('.num b',intro),fill=$('.fill',intro);
  const it=now=>{const p=Math.min((now-t0)/D,1),e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;num.textContent=Math.round(e*100);fill.style.clipPath=`inset(0 ${100-e*100}% 0 0)`;if(!document.body.classList.contains('intro'))return;if(p<1)requestAnimationFrame(it);else setTimeout(endIntro,250)};
  requestAnimationFrame(it);
  $('.skip',intro).addEventListener('click',endIntro);
}

// onda líquida, foco de luz y estela
const liqD=$('#liqD'),liqT=$('#liqT'),spot=$('.spot');let lx=mx,ly=my,ls=0,spx=mx,spy=my,lastTrail=0,ptx=mx,pty=my,lt=0;
function trail(x,y){const now=performance.now();if(now-lastTrail<45)return;const dx=x-ptx,dy=y-pty;if(Math.hypot(dx,dy)<14)return;lastTrail=now;ptx=x;pty=y;
  const el=document.createElementNS('http://www.w3.org/2000/svg','svg');el.setAttribute('viewBox','0 0 1000 316');el.setAttribute('class','trail');el.innerHTML='<use href="#iso"/>';
  el.style.setProperty('--x',x+'px');el.style.setProperty('--y',y+'px');el.style.setProperty('--r',(Math.atan2(dy,dx)*57.3|0)+'deg');el.style.setProperty('--dx',(Math.random()*40-20)+'px');el.style.setProperty('--dy',(Math.random()*30+10)+'px');
  document.body.appendChild(el);el.addEventListener('animationend',()=>el.parentNode&&el.parentNode.removeChild(el))}
if(!reduce){
  addEventListener('mousemove',e=>{spot.classList.add('on');if(fine)trail(e.clientX,e.clientY)},{passive:true});
  
  document.addEventListener('mouseleave',()=>spot.classList.remove('on'));
}
const heroEl=$('#hero');
function liquid(){if(lite||true){spot.style.display="none";return}if(!reduce){const sp=Math.hypot(mx-lx,my-ly);lx=mx;ly=my;ls=lerp(ls,Math.min(sp*.7,26),.06);
  if(heroEl.getBoundingClientRect().bottom>0){liqD.setAttribute('scale',(4+ls).toFixed(1));lt+=.004+ls*.0002;liqT.setAttribute('baseFrequency',`${(0.006+Math.sin(lt)*.002).toFixed(4)} ${(0.012+Math.cos(lt*.8)*.004).toFixed(4)}`)}
  spx=lerp(spx,mx,.12);spy=lerp(spy,my,.12);spot.style.transform=`translate(${spx}px,${spy}px)`}
  requestAnimationFrame(liquid)}
requestAnimationFrame(liquid);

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
    
    if(!lite)pars.forEach(p=>{const r=p.parentElement.getBoundingClientRect();if(r.bottom<0||r.top>H)return;p.style.transform=`translateY(${-r.top*(+p.dataset.par)}px) scale(1.25)`});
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
