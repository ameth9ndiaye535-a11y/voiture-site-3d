import * as THREE from "three";

const canvas = document.querySelector("#carCanvas");
const loader = document.querySelector("#loader");
const sceneFallback = document.querySelector("#sceneFallback");
const label = document.querySelector("#sceneLabel");
const number = document.querySelector("#sceneNumber");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let renderer, scene, camera, car, raf = 0, targetProgress = 0, currentProgress = 0;
const wheelMeshes = [];
const roadMarks = [];
const clock = new THREE.Clock();

function roundedBox(w,h,d,r,material,segments=5){
  const shape=new THREE.Shape(),x=-w/2,y=-h/2;
  shape.moveTo(x+r,y);shape.lineTo(x+w-r,y);shape.quadraticCurveTo(x+w,y,x+w,y+r);
  shape.lineTo(x+w,y+h-r);shape.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  shape.lineTo(x+r,y+h);shape.quadraticCurveTo(x,y+h,x,y+h-r);
  shape.lineTo(x,y+r);shape.quadraticCurveTo(x,y,x+r,y);
  const geo=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelSegments:segments,steps:1,bevelSize:r*.45,bevelThickness:r*.45,curveSegments:10});
  geo.center();return new THREE.Mesh(geo,material);
}

function makeCar(){
  const group=new THREE.Group();
  const paint=new THREE.MeshPhysicalMaterial({color:0x777b7d,metalness:.86,roughness:.2,clearcoat:1,clearcoatRoughness:.1});
  const dark=new THREE.MeshPhysicalMaterial({color:0x080b0e,metalness:.5,roughness:.17,clearcoat:1});
  const glass=new THREE.MeshPhysicalMaterial({color:0x101a20,metalness:.25,roughness:.07,transparent:true,opacity:.9,clearcoat:1});
  const trim=new THREE.MeshStandardMaterial({color:0x17191a,metalness:.8,roughness:.28});
  const gold=new THREE.MeshBasicMaterial({color:0xc7a66a});
  const red=new THREE.MeshBasicMaterial({color:0xb72e25});
  const body=roundedBox(2.25,.48,4.55,.2,paint);body.position.y=.77;group.add(body);
  const hood=roundedBox(2.12,.25,1.3,.14,paint);hood.position.set(0,1.02,-1.35);group.add(hood);
  const rear=roundedBox(2.12,.3,1.05,.13,paint);rear.position.set(0,1.02,1.55);group.add(rear);
  const cabin=roundedBox(1.72,.82,2.05,.28,glass);cabin.position.set(0,1.48,.12);cabin.rotation.x=-.04;group.add(cabin);
  const roof=roundedBox(1.48,.13,1.15,.12,paint);roof.position.set(0,1.91,.1);group.add(roof);
  const windshield=new THREE.Mesh(new THREE.BoxGeometry(1.58,.55,.035),glass);windshield.position.set(0,1.58,-.78);windshield.rotation.x=-.38;group.add(windshield);
  const rearGlass=new THREE.Mesh(new THREE.BoxGeometry(1.5,.48,.035),glass);rearGlass.position.set(0,1.55,1.08);rearGlass.rotation.x=.42;group.add(rearGlass);
  const leather=new THREE.MeshStandardMaterial({color:0x171819,roughness:.82});
  const leatherEdge=new THREE.MeshStandardMaterial({color:0x6e5940,roughness:.62});
  for(const x of [-.43,.43]){
    const seatBase=roundedBox(.48,.16,.54,.08,leather);seatBase.position.set(x,1.05,.35);group.add(seatBase);
    const seatBack=roundedBox(.46,.62,.16,.11,leather);seatBack.position.set(x,1.38,.58);seatBack.rotation.x=-.08;group.add(seatBack);
    const head=roundedBox(.27,.25,.14,.07,leather);head.position.set(x,1.78,.61);group.add(head);
    const seam=new THREE.Mesh(new THREE.BoxGeometry(.012,.48,.012),leatherEdge);seam.position.set(x,1.4,.49);group.add(seam);
  }
  const dash=roundedBox(1.52,.19,.28,.06,leather);dash.position.set(0,1.31,-.67);group.add(dash);
  const display=new THREE.Mesh(new THREE.BoxGeometry(.48,.12,.018),new THREE.MeshBasicMaterial({color:0x91a9ad}));display.position.set(0,1.39,-.7);group.add(display);
  const console=roundedBox(.34,.18,.92,.08,leather);console.position.set(0,1.13,-.02);group.add(console);
  const steering=new THREE.Mesh(new THREE.TorusGeometry(.16,.025,10,28),leatherEdge);steering.position.set(-.48,1.43,-.49);steering.rotation.y=Math.PI/2;group.add(steering);
  const wheelHub=new THREE.Mesh(new THREE.SphereGeometry(.055,14,10),trim);wheelHub.position.set(-.48,1.43,-.49);group.add(wheelHub);
  for(const x of [-1.12,1.12]){
    const mirror=new THREE.Mesh(new THREE.SphereGeometry(.13,16,10),paint);mirror.scale.set(1,.55,1.25);mirror.position.set(x*1.02,1.42,-.48);group.add(mirror);
    const handle=new THREE.Mesh(new THREE.BoxGeometry(.22,.035,.035),trim);handle.position.set(x*1.005,1.02,.32);group.add(handle);
    const sill=new THREE.Mesh(new THREE.BoxGeometry(.08,.09,2.7),trim);sill.position.set(x*.98,.59,0);group.add(sill);
  }
  const grille=new THREE.Mesh(new THREE.BoxGeometry(1.15,.18,.045),dark);grille.position.set(0,.72,-2.29);group.add(grille);
  for(const x of [-.78,.78]){
    const lamp=new THREE.Mesh(new THREE.BoxGeometry(.48,.07,.055),gold);lamp.position.set(x,.91,-2.28);group.add(lamp);
    const tail=new THREE.Mesh(new THREE.BoxGeometry(.55,.055,.04),red);tail.position.set(x,.9,2.29);group.add(tail);
  }
  for(const x of [-1.12,1.12])for(const z of [-1.48,1.48]){
    const tire=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.23,48),dark);tire.rotation.z=Math.PI/2;tire.position.set(x,.48,z);group.add(tire);wheelMeshes.push(tire);
    const rim=new THREE.Mesh(new THREE.CylinderGeometry(.29,.29,.245,40),trim);rim.rotation.z=Math.PI/2;rim.position.set(x*1.005,.48,z);group.add(rim);
    const hub=new THREE.Mesh(new THREE.CylinderGeometry(.095,.095,.255,24),gold);hub.rotation.z=Math.PI/2;hub.position.set(x*1.01,.48,z);group.add(hub);
    for(let i=0;i<10;i++){
      const spoke=new THREE.Mesh(new THREE.BoxGeometry(.025,.34,.045),paint);
      spoke.position.set(x*1.015,.48,z);spoke.rotation.x=i*Math.PI/5;group.add(spoke);
    }
  }
  const under=new THREE.Mesh(new THREE.BoxGeometry(1.85,.12,3.6),dark);under.position.set(0,.48,0);group.add(under);
  group.scale.setScalar(1.18);
  return group;
}

function addStudio(){
  scene.add(new THREE.HemisphereLight(0xc8d4e0,0x18100a,2.1));
  const key=new THREE.DirectionalLight(0xffe2b4,3.4);key.position.set(-4,7,5);scene.add(key);
  const rim=new THREE.DirectionalLight(0x9bb9d3,3.2);rim.position.set(5,4,-5);scene.add(rim);
  const strip=new THREE.DirectionalLight(0xc7a66a,1.6);strip.position.set(-2,2,-4);scene.add(strip);
  const floor=new THREE.Mesh(new THREE.CircleGeometry(10,96),new THREE.MeshStandardMaterial({color:0x171a1c,roughness:.48,metalness:.25}));
  floor.rotation.x=-Math.PI/2;floor.position.y=-.06;scene.add(floor);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(3.8,.012,8,160),new THREE.MeshBasicMaterial({color:0x8b7047,transparent:true,opacity:.65}));
  ring.rotation.x=Math.PI/2;ring.position.y=-.035;scene.add(ring);
  const outerRing=new THREE.Mesh(new THREE.TorusGeometry(5.25,.006,6,180),new THREE.MeshBasicMaterial({color:0x8b7047,transparent:true,opacity:.24}));
  outerRing.rotation.x=Math.PI/2;outerRing.position.y=-.045;scene.add(outerRing);
  const dashMaterial=new THREE.MeshBasicMaterial({color:0xc7a66a,transparent:true,opacity:.38});
  for(let i=0;i<18;i++){
    const mark=new THREE.Mesh(new THREE.BoxGeometry(.035,.008,.48),dashMaterial);
    mark.position.set(i%2===0?-2.7:2.7,.005,-8+i*.92);scene.add(mark);roadMarks.push(mark);
  }
}

function init(){
  try{
    renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:"high-performance"});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));
    renderer.setSize(innerWidth,innerHeight,false);
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.2;
    scene=new THREE.Scene();
    camera=new THREE.PerspectiveCamera(34,innerWidth/innerHeight,.1,100);
    camera.position.set(6,3.2,7.8);camera.lookAt(0,.9,0);
    addStudio();
    car=makeCar();scene.add(car);
    resize();animate();
  }catch(e){
    sceneFallback.style.display="block";
    console.error("WebGL indisponible",e);
  }
}
function resize(){
  if(!renderer||!camera)return;
  renderer.setSize(innerWidth,innerHeight,false);
  camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();
}
function animate(){
  raf=requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.05);
  const elapsed=clock.elapsedTime;
  currentProgress+=(targetProgress-currentProgress)*.045;
  if(car&&!reduceMotion){
    const autoTurn=elapsed*(Math.PI*2/18);
    const scrollTurn=currentProgress*Math.PI*2*1.25;
    const angle=-.42+autoTurn+scrollTurn;
    car.rotation.y=angle;
    car.position.y=Math.sin(elapsed*2.1)*.035+Math.sin(currentProgress*Math.PI*4)*.025;
    camera.position.x=6*Math.cos(angle*.34);
    camera.position.z=7.8+1.05*Math.sin(elapsed*.55);
    camera.position.y=3.15+Math.sin(elapsed*.7)*.22;
    camera.lookAt(0,.9,0);
    wheelMeshes.forEach(w=>{w.rotation.x+=dt*5.2;});
    roadMarks.forEach(mark=>{
      mark.position.z+=dt*3.2;
      if(mark.position.z>1)mark.position.z=-15;
    });
  }
  if(renderer&&scene&&camera)renderer.render(scene,camera);
}
function updateScroll(){
  const section=document.querySelector(".showcase");
  const rect=section.getBoundingClientRect();
  const distance=section.offsetHeight-innerHeight;
  targetProgress=THREE.MathUtils.clamp(-rect.top/Math.max(distance,1),0,1);
  const step=Math.min(3,Math.floor(targetProgress*4));
  number.textContent=String(step+1).padStart(2,"0");
  label.textContent=["SCULPTURE EXTÉRIEURE","SIGNATURE AVANT","PROFIL GRAND TOURISME","VISION NOIRÉ"][step];
}
window.addEventListener("scroll",updateScroll,{passive:true});
window.addEventListener("resize",resize);
document.querySelector("#menuToggle").addEventListener("click",()=>document.querySelector(".topbar nav").classList.toggle("open"));
document.querySelectorAll(".topbar nav a").forEach(a=>a.addEventListener("click",()=>document.querySelector(".topbar nav").classList.remove("open")));
window.addEventListener("load",()=>{setTimeout(()=>loader.classList.add("done"),650);});
if(!("WebGLRenderingContext" in window)){sceneFallback.style.display="block";loader.classList.add("done");}
else init();
updateScroll();
