import { StrictMode, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import * as THREE from 'three';
import { MTLLoader } from 'three/addons/loaders/MTLLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import './style.css';

type View = 'front' | 'side' | 'perspective';
function Viewer({color}: {color:string}) {
 const actions=useRef<{view:(v:View)=>void; color:(c:string)=>void} | null>(null);
 const currentColor=useRef(color); currentColor.current=color;
 useEffect(()=>{actions.current?.color(color);},[color]);
 const host = useRef<HTMLDivElement>(null);
 const [error,setError]=useState('');
 useEffect(()=>{
  const container=host.current!;
  let disposed=false, frame=0;
  let materials: MTLLoader.MaterialCreator | undefined;
  const scene=new THREE.Scene();
  scene.background=new THREE.Color('#eae7de');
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
  const platform=new THREE.Mesh(new THREE.CylinderGeometry(.95,.95,.065,48),new THREE.MeshLambertMaterial({color:'#ded8c4'}));
  platform.position.y=-.045;scene.add(platform);
  // Render only after an interaction, loading or resize.
  const render=()=>{if(!disposed&&!frame)frame=requestAnimationFrame(()=>{frame=0;renderer.render(scene,camera);});};
  controls.addEventListener('change',render);
  const setColor=(value:string)=>{const fabric=materials?.materials.Fabric;if(fabric instanceof THREE.MeshPhongMaterial)fabric.color.set(value);render();};
  actions.current={color:setColor,view:(view)=>{camera.position.set(...(view==='front'?[0,1.45,4.5]:view==='side'?[4.5,1.45,0]:[2.7,2.1,3.5]) as [number,number,number]);controls.target.set(0,.72,0);controls.update();render();}};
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
    scene.add(model); setColor(currentColor.current);
    render();
   }catch{if(!disposed)setError('Не удалось загрузить модель. Проверьте файлы models/chair.obj и chair.mtl и обновите страницу.');}
  }
  void load();
  return()=>{actions.current=null;platform.material.dispose();disposed=true;cancelAnimationFrame(frame);observer.disconnect();controls.dispose();scene.traverse(o=>{if(o instanceof THREE.Mesh)o.geometry.dispose();});disposeMaterials();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();};
 },[]);
 return <div className="viewer"><div className="canvas-host" ref={host}>{error&&<p className="error" role="alert">{error}</p>}</div>
 <div className="viewer-top"><span>ИНТЕРАКТИВНЫЙ ОБЗОР</span><span className="badge">360°</span></div>
 <div className="viewer-bottom"><div className="hint-row"><span>Потяните, чтобы повернуть · Колесо — масштаб</span><button className="reset" aria-label="Сбросить вид" onClick={()=>actions.current?.view('perspective')}>↺</button></div>
 <div className="views"><button onClick={()=>actions.current?.view('front')}>Спереди</button><button onClick={()=>actions.current?.view('side')}>Сбоку</button><button onClick={()=>actions.current?.view('perspective')}>Перспектива</button></div></div></div>;
}
const colors=[{name:'Оливковый',value:'#71785b'},{name:'Терракотовый',value:'#ad7058'},{name:'Песочный',value:'#b7a27c'}];
function App(){
 const [selected,setSelected]=useState(2);
 return <div className="page"><nav className="breadcrumbs" aria-label="Категория">Коллекция <span>/</span> Кресла <span>/</span> Линия 01</nav>
 <main className="product-card"><Viewer color={colors[selected].value}/>
 <section className="product-info"><p className="eyebrow">ТИШИНА В ДЕТАЛЯХ</p><h1>Место для<br/><em>паузы.</em></h1>
 <div className="product-title"><h2>Кресло «Линия 01»</h2><span>01 / 01</span></div>
 <p className="description">Чёткий силуэт, мягкое сиденье и тёплый оттенок дерева.<br/>Небольшое пространство, которое принадлежит только вам.</p>
 <p className="price">18 900 <span>сом</span></p>
 <div className="color-label">Цвет обивки <span>{colors[selected].name}</span></div>
 <div className="swatches" role="group" aria-label="Цвет обивки">{colors.map((c,i)=><button key={c.name} className={selected===i?'selected':''} style={{'--swatch':c.value} as React.CSSProperties} aria-label={c.name} aria-pressed={selected===i} onClick={()=>setSelected(i)}/>)}</div>
 <dl className="specs"><div><dt>Габариты, Ш × Г × В</dt><dd>77 × 64 × 105 см</dd></div><div><dt>Основание</dt><dd>Дерево</dd></div><div><dt>Обивка</dt><dd>Ткань</dd></div></dl>
 <div className="view-note"><span>↗</span><div>Рассмотрите со всех сторон.<p>Вращайте модель мышью или касанием.</p></div></div>
 </section></main><footer>Мебель 3D · Автор проекта: Суйуналы уулу Баястан</footer></div>;
}
createRoot(document.getElementById('root')!).render(<StrictMode><App/></StrictMode>);
