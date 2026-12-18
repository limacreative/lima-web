// Logo 3D de Lima que gira con el scroll y cambia de color según la sección
import * as THREE from 'three';
import {SVGLoader} from './vendor/SVGLoader.js';
import {RoomEnvironment} from './vendor/RoomEnvironment.js';

const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const lite=matchMedia('(hover:none), (max-width:900px)').matches;
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,v)=>{const t=cl((v-a)/(b-a));return t*t*(3-2*t)};

const cv=document.getElementById('logo3d');
const renderer=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:!lite,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,lite?1.25:1.6));
renderer.toneMapping=THREE.NoToneMapping;
const scene=new THREE.Scene();
scene.environment=new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),.04).texture;
const cam=new THREE.PerspectiveCamera(30,1,1,20000);
const key=new THREE.DirectionalLight(0xffffff,1.6);key.position.set(-.6,1,1.2);scene.add(key);
const rim=new THREE.DirectionalLight(0xCFEF4F,1.2);rim.position.set(1,-.4,-1);scene.add(rim);

// geometría: el isotipo (la onda) extruido con bisel
const path=document.querySelector('#iso path');
const data=new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg">${path.outerHTML}</svg>`);
const shapes=data.paths.flatMap(p=>SVGLoader.createShapes(p));
const geo=new THREE.ExtrudeGeometry(shapes,{depth:70,bevelEnabled:true,bevelThickness:14,bevelSize:9,bevelSegments:lite?3:6,curveSegments:lite?8:14});
geo.rotateX(Math.PI);geo.center();geo.computeBoundingBox();
const gw=geo.boundingBox.max.x-geo.boundingBox.min.x;geo.scale(1/gw,1/gw,1/gw);
// cristal líquido: cuerpo casi transparente, bordes y brillos marcados (no tapa el texto)
const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,
  uniforms:{uTint:{value:new THREE.Color(0xF6F5F0)},uOp:{value:1}},
  vertexShader:`varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform vec3 uTint;uniform float uOp;varying vec3 vN;varying vec3 vV;
  void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(vV);
    float f=pow(1.-abs(dot(N,V)),2.4);
    vec3 L1=normalize(vec3(-.5,.8,.6)),L2=normalize(vec3(.7,-.3,.4));
    float s1=pow(max(dot(reflect(-L1,N),V),0.),60.),s2=pow(max(dot(reflect(-L2,N),V),0.),24.)*.5;
    float band=smoothstep(.55,.6,N.y*.5+.5)*.08;
    vec3 c=mix(uTint,vec3(1.),f*.35)+vec3(s1+s2);
    float a=clamp(.07+band+f*.7+(s1+s2)*.9,0.,1.)*uOp;
    gl_FragColor=vec4(c,a);}`});
const logo=new THREE.Mesh(geo,mat);scene.add(logo);

// color por sección: blanco sobre verde, lima sobre negro, tinta sobre crema
const C={w:new THREE.Color(0xF6F5F0),l:new THREE.Color(0xCFEF4F),t:new THREE.Color(0x2E3A1F)};
const tones=[['hero','w'],['galeria','l'],['trabajos','l'],['estudio','t'],['servicios','l'],['proceso','t'],['tunel','l'],['contacto','w']].map(([id,t])=>[document.getElementById(id),t]).filter(x=>x[0]);
const col=new THREE.Color(0xF6F5F0);

let W=0,H=0;
function size(){W=innerWidth;H=innerHeight;renderer.setSize(W,H,false);cam.aspect=W/H;cam.position.set(0,0,(H/2)/Math.tan(THREE.MathUtils.degToRad(15)));cam.near=10;cam.far=cam.position.z*4;cam.updateProjectionMatrix()}
size();addEventListener('resize',size);
let mx=0,my=0,smx=0,smy=0;addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});

let last=0,spin=0;
function frame(t){
  requestAnimationFrame(frame);
  if(lite&&t-last<33)return;const dt=Math.min(t-last,60);last=t;
  const L=window.LIMA||{g:0,q:0},g=L.g,q=L.q,sy=scrollY;
  // tono según la sección que hay en el centro
  for(const[el,tn]of tones){const r=el.getBoundingClientRect();if(r.top<=H*.55&&r.bottom>H*.55){col.lerp(C[tn],.09);break}}
  mat.uniforms.uTint.value.copy(col);
  if(fine){smx=lerp(smx,mx,.05);smy=lerp(smy,my,.05)}
  spin+=reduce?0:dt*.00042;                             // giro constante
  const hero=1-ss(0,H*.9,sy);
  const base=Math.min(W*(lite?.82:.46),H*1.25)*lerp(1,lite?.95:1.3,hero);   // ancho en px
  let x=Math.sin(sy/H*.75)*W*(lite?.12:.24)*(1-hero)+(lite?0:W*.17*hero),y=lerp(-H*.02,H*.18,hero)*(lite?1.2:1);
  let ry=spin+sy/H*.9,rx=smy*.35+Math.sin(sy/H*.6)*.18,rz=Math.sin(sy/H*.5)*.08;
  // final: se pone de frente, crece y lo atraviesas
  const f=ss(0,.3,q),grow=Math.pow(ss(.56,.98,q),2.2);
  const target=Math.round(ry/(Math.PI*2))*Math.PI*2;
  ry=lerp(ry,target,f);rx=lerp(rx,0,f);rz=lerp(rz,0,f);x=lerp(x,0,f);y=lerp(y,0,f);
  const sc=base*lerp(.35,1,g)*(1+grow*38);
  logo.scale.setScalar(sc);logo.position.set(x,y,0);logo.rotation.set(rx+smy*.1,ry+smx*.5,rz);
  const op=g*(1-ss(.9,1,q))*(1-.55*ss(.22,.36,q)*(1-ss(.5,.6,q)));
  mat.uniforms.uOp.value=op;cv.style.opacity=op>.01?1:0;
  if(op>.01)renderer.render(scene,cam);
}
requestAnimationFrame(frame);
