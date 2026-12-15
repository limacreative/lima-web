(()=>{const n=document.getElementById('nav');n.querySelector('.burger').addEventListener('click',()=>n.classList.toggle('open'));n.querySelectorAll('ul a').forEach(a=>a.addEventListener('click',()=>n.classList.remove('open')));
addEventListener('scroll',()=>n.classList.toggle('solid',scrollY>60),{passive:true});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});document.querySelectorAll('.rv').forEach(el=>io.observe(el));})();
