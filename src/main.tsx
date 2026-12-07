import { StrictMode, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import * as THREE from 'three';
import { MTLLoader } from 'three/addons/loaders/MTLLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import './style.css';

function Viewer() {
 const host = useRef<HTMLDivElement>(null);
 const [error,setError]=useState('');
 useEffect(()=>{
  const container=host.current!;
  let disposed=false, frame=0;
  let materials: MTLLoader.MaterialCreator | undefined;
  const scene=new THREE.Scene();
  scene.background=new THREE.Color('#eeeeee');
  const camera=new THREE.PerspectiveCamera(36,1,.1,30);
  camera.position.set(2.7,2.1,3.5);
  let renderer: THREE.WebGLRenderer;
  try { renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'low-power',stencil:false}); }
  catch {setError('Не удалось запустить WebGL. Откройте страницу в браузере с поддержкой WebGL 2.'); return;}
  // One physical pixel per CSS pixel limits GPU framebuffer memory.
  renderer.setPixelRatio(1);
  container.appendChild(renderer.domElement);
  renderer.domElement.setAttribute('aria-label','3D-модель кресла: перетащите для вращения, колесо для приближения');
  renderer.domElement.setAttribute('role','img');
  const controls=new OrbitControls(camera,renderer.domElement);
  controls.target.set(0,.72,0); controls.minDistance=2; controls.maxDistance=7;
  controls.enablePan=false; controls.maxPolarAngle=Math.PI*.49;
  controls.update();
  // Render only after an interaction, loading or resize.
  const render=()=>{if(!disposed&&!frame)frame=requestAnimationFrame(()=>{frame=0;renderer.render(scene,camera);});};
  controls.addEventListener('change',render);
  scene.add(new THREE.AmbientLight(0xffffff,1.7));
  const key=new THREE.DirectionalLight(0xfff4e4,2.5); key.position.set(3,5,4); scene.add(key);
  const fill=new THREE.DirectionalLight(0xffffff,.8);fill.position.set(-3,2,-2);scene.add(fill);
  const resize=()=>{const w=container.clientWidth,h=container.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);render();};
  const observer=new ResizeObserver(resize); observer.observe(container);resize();
  const disposeMaterials=()=>{if(materials)Object.values(materials.materials).forEach(m=>m.dispose());};
  const base=import.meta.env.BASE_URL+'models/';
  async function load(){
   try {
    materials=await new MTLLoader().loadAsync(base+'chair.mtl');
    if(disposed)return;
    materials.preload();
    const model=await new OBJLoader().setMaterials(materials).loadAsync(base+'chair.obj');
    if(disposed){model.traverse(o=>{if(o instanceof THREE.Mesh)o.geometry.dispose();});disposeMaterials();return;}
    scene.add(model);
    render();
   }catch{if(!disposed)setError('Не удалось загрузить модель. Проверьте файлы models/chair.obj и chair.mtl и обновите страницу.');}
  }
  void load();
  return()=>{disposed=true;cancelAnimationFrame(frame);observer.disconnect();controls.dispose();scene.traverse(o=>{if(o instanceof THREE.Mesh)o.geometry.dispose();});disposeMaterials();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();};
 },[]);
 return <div className="canvas-host" ref={host}>{error&&<p className="error" role="alert">{error}</p>}</div>;
}
function App(){
 return <><header className="project-header"><h1>Мебель 3D</h1></header>
 <main className="product-card">
  <Viewer />
  <section className="product-info">
   <h2>Кресло «Линия 01»</h2>
   <p>Мягкое кресло с подлокотниками для гостиной. Обивка из ткани, основание из дерева.</p>
   <p><strong>Размер:</strong> 77 × 64 × 105 см (Ш × Г × В)</p>
   <p><strong>Цена:</strong> 18 900 сом</p>
  </section>
 </main>
 <footer className="project-footer">Автор проекта: Суйуналы уулу Баястан</footer></>;
}
createRoot(document.getElementById('root')!).render(<StrictMode><App/></StrictMode>);
