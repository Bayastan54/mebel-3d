import {useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {MTLLoader} from 'three/addons/loaders/MTLLoader.js';
import {OBJLoader} from 'three/addons/loaders/OBJLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import type {Product} from './products';
type View='front'|'side'|'perspective';
type Engine={load:(p:Product)=>void;color:(value:string)=>void;view:(v:View)=>void};
export function Viewer({product,color}:{product:Product;color:string}){
 const host=useRef<HTMLDivElement>(null),engine=useRef<Engine|null>(null),latestColor=useRef(color);
 latestColor.current=color;
 const [status,setStatus]=useState<'loading'|'ready'|'error'>('loading'),[error,setError]=useState('');
 useEffect(()=>{
  const container=host.current!;
  let renderer:THREE.WebGLRenderer;
  try{renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'low-power',stencil:false});}
  catch{setError('3D недоступно: включите аппаратное ускорение и поддержку WebGL 2 в браузере. Ниже показано изображение товара.');setStatus('error');return;}
  renderer.setPixelRatio(1);container.appendChild(renderer.domElement);
  renderer.domElement.setAttribute('role','img');
  const scene=new THREE.Scene();scene.background=new THREE.Color('#eae7de');
  const camera=new THREE.PerspectiveCamera(36,1,.1,30);
  const controls=new OrbitControls(camera,renderer.domElement);controls.enablePan=false;controls.minDistance=2.6;controls.maxDistance=7;controls.maxPolarAngle=Math.PI*.49;
  const platform=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.05,.065,32),new THREE.MeshLambertMaterial({color:'#ded8c4'}));platform.position.y=-.04;scene.add(platform);
  scene.add(new THREE.AmbientLight(0xffffff,1.7));
  const key=new THREE.DirectionalLight(0xfff4e4,2.5);key.position.set(3,5,4);scene.add(key);
  const fill=new THREE.DirectionalLight(0xffffff,.8);fill.position.set(-3,2,-2);scene.add(fill);
  let disposed=false,frame=0,request:AbortController|undefined,model:THREE.Group|undefined,materials:MTLLoader.MaterialCreator|undefined,accent='';
  // One renderer and one selected model. No continuous animation loop.
  const render=()=>{if(!disposed&&!frame)frame=requestAnimationFrame(()=>{frame=0;renderer.render(scene,camera);});};
  const release=(object?:THREE.Group,mats?:MTLLoader.MaterialCreator)=>{
   object?.traverse(o=>{if(o instanceof THREE.Mesh)o.geometry.dispose();});
   if(mats)Object.values(mats.materials).forEach(m=>m.dispose());
  };
  const clear=()=>{if(model)scene.remove(model);release(model,materials);model=undefined;materials=undefined;};
  const view=(v:View)=>{camera.position.set(...(v==='front'?[0,1.45,4.5]:v==='side'?[4.5,1.45,0]:[2.7,2.1,3.5]) as [number,number,number]);controls.target.set(0,.75,0);controls.update();render();};
  const applyColor=(c:string)=>{const m=materials?.materials[accent];if(m instanceof THREE.MeshPhongMaterial)m.color.set(c);render();};
  const resize=()=>{const w=container.clientWidth,h=container.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);render();};
  controls.addEventListener('change',render);const observer=new ResizeObserver(resize);observer.observe(container);resize();view('perspective');
  const load=async(p:Product)=>{
   request?.abort();const controller=new AbortController();request=controller;clear();setStatus('loading');setError('');accent=p.accent;view('perspective');
   renderer.domElement.setAttribute('aria-label',`3D: ${p.name}. Перетащите для вращения, колесо для приближения.`);
   let nextMaterials:MTLLoader.MaterialCreator|undefined,nextModel:THREE.Group|undefined;
   try{
    const base=import.meta.env.BASE_URL+'models/';
    const read=async(ext:string)=>{const r=await fetch(base+p.id+ext,{signal:controller.signal});if(!r.ok)throw new Error('Model download failed');return r.text();};
    // Load MTL first, then attach its materials to the OBJ loader, as in the lesson.
    nextMaterials=new MTLLoader().parse(await read('.mtl'),base);nextMaterials.preload();
    nextModel=new OBJLoader().setMaterials(nextMaterials).parse(await read('.obj'));
    if(disposed||controller.signal.aborted){release(nextModel,nextMaterials);return;}
    const box=new THREE.Box3().setFromObject(nextModel),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
    const scale=1.65/Math.max(size.x,size.y,size.z);nextModel.scale.setScalar(scale);nextModel.position.set(-center.x*scale,-box.min.y*scale,-center.z*scale);
    model=nextModel;materials=nextMaterials;scene.add(model);applyColor(latestColor.current);setStatus('ready');render();
   }catch{release(nextModel,nextMaterials);if(!disposed&&!controller.signal.aborted){setError('Не удалось загрузить 3D-модель. Обновите страницу и проверьте подключение.');setStatus('error');}}
  };
  engine.current={load:(p)=>{void load(p);},color:applyColor,view};
  return()=>{disposed=true;engine.current=null;request?.abort();cancelAnimationFrame(frame);observer.disconnect();controls.dispose();clear();platform.geometry.dispose();platform.material.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();};
 },[]);
 useEffect(()=>{engine.current?.load(product);},[product]);
 useEffect(()=>{engine.current?.color(color);},[color]);
 return <div className="viewer" aria-busy={status==='loading'}>
  <div className="canvas-host" ref={host}/>
  {status==='error'&&<img className="fallback-preview" src={`${import.meta.env.BASE_URL}previews/${product.id}.svg`} alt={product.name}/>}
  <div className="viewer-top"><span>{status==='error'?'ПРЕДПРОСМОТР':'ИНТЕРАКТИВНЫЙ ОБЗОР'}</span><span className="badge">360°</span></div>
  {status==='loading'&&<p className="loading" role="status">Загрузка модели…</p>}
  {error&&<p className="error" role="alert">{error}</p>}
  <div className="viewer-bottom"><div className="hint-row"><span>{status==='ready'?'Потяните, чтобы повернуть · Колесо — масштаб':'Изображение выбранного товара'}</span><button className="reset" disabled={status!=='ready'} aria-label="Сбросить вид" onClick={()=>engine.current?.view('perspective')}>↺</button></div>
  <div className="views">{(['front','side','perspective'] as const).map((v,i)=><button key={v} disabled={status!=='ready'} onClick={()=>engine.current?.view(v)}>{['Спереди','Сбоку','Перспектива'][i]}</button>)}</div></div>
 </div>;
}
