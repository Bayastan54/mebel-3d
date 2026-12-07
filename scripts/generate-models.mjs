import fs from 'node:fs';
import * as T from 'three';
import {OBJExporter} from 'three/addons/exporters/OBJExporter.js';
import {OBJLoader} from 'three/addons/loaders/OBJLoader.js';
import {MTLLoader} from 'three/addons/loaders/MTLLoader.js';
const dir='public/models';
const accent=new T.MeshPhongMaterial({color:'#b7a27c'});accent.name='Accent';
const oak=new T.MeshPhongMaterial({color:'#69482e'});oak.name='Oak';
const metal=new T.MeshPhongMaterial({color:'#383b34'});metal.name='Metal';
function mesh(group,geometry,material,position){const m=new T.Mesh(geometry,material);m.position.set(...position);group.add(m);return m;}
function box(g,size,position,mat=accent){return mesh(g,new T.BoxGeometry(...size),mat,position);}
function cylinder(g,top,bottom,height,pos,mat=accent,n=24){return mesh(g,new T.CylinderGeometry(top,bottom,height,n),mat,pos);}
function save(id,g){g.updateMatrixWorld(true);let obj=new OBJExporter().parse(g);obj=obj.replace(/-?\d+\.\d+(?:e[+-]?\d+)?/gi,n=>String(+Number(n).toFixed(5)));fs.writeFileSync(`${dir}/${id}.obj`,`# Original low-poly showroom model\nmtllib ${id}.mtl\n${obj}`);fs.writeFileSync(`${dir}/${id}.mtl`,[accent,oak,metal].map(m=>`newmtl ${m.name}\nKa 0.2 0.2 0.2\nKd ${m.color.toArray().join(' ')}\nKs 0.1 0.1 0.1\nNs 18\nillum 2\n`).join('\n'));}
const table=new T.Group();cylinder(table,.8,.8,.09,[0,.78,0]);for(const x of [-.48,.48])for(const z of [-.48,.48])box(table,[.08,.73,.08],[x,.365,z],oak);save('table',table);
const lamp=new T.Group();cylinder(lamp,.3,.32,.06,[0,.03,0],metal);cylinder(lamp,.025,.025,1.1,[0,.6,0],metal,12);cylinder(lamp,.24,.46,.43,[0,1.24,0]);save('lamp',lamp);
const cabinet=new T.Group();box(cabinet,[1.1,.07,.48],[0,.25,0],oak);box(cabinet,[1.1,.07,.48],[0,1.55,0],oak);box(cabinet,[.07,1.3,.48],[-.515,.9,0],oak);box(cabinet,[.07,1.3,.48],[.515,.9,0],oak);box(cabinet,[1.03,1.3,.035],[0,.9,-.22],oak);for(const x of [-.25,.25]){box(cabinet,[.485,1.23,.045],[x,.9,.246]);box(cabinet,[.025,.19,.035],[x<0?-.055:.055,.92,.285],metal);}for(const x of [-.43,.43])for(const z of [-.15,.15])box(cabinet,[.07,.22,.07],[x,.11,z],oak);save('cabinet',cabinet);
// Static polygon previews use the same OBJ assets. No extra WebGL canvases in the catalog.
fs.mkdirSync('public/previews',{recursive:true});
for(const id of ['chair','table','lamp','cabinet']){
 const mats=new MTLLoader().parse(fs.readFileSync(`${dir}/${id}.mtl`,'utf8'),'');mats.preload();
 const model=new OBJLoader().setMaterials(mats).parse(fs.readFileSync(`${dir}/${id}.obj`,'utf8'));
 const bounds=new T.Box3().setFromObject(model),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
 const scale=1.65/Math.max(size.x,size.y,size.z);model.scale.setScalar(scale);model.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);model.updateMatrixWorld(true);
 const camera=new T.PerspectiveCamera(35,1.25,.1,30);camera.position.set(2.8,2.1,3.6);camera.lookAt(0,.7,0);camera.updateMatrixWorld();
 const light=new T.Vector3(3,5,4).normalize(),faces=[];
 model.traverse(o=>{if(!o.isMesh)return;const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry;const p=geo.attributes.position;for(let i=0;i<p.count;i+=3){const v=[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(p,i+j).applyMatrix4(o.matrixWorld));const normal=new T.Vector3().subVectors(v[1],v[0]).cross(new T.Vector3().subVectors(v[2],v[0])).normalize();const mid=v.reduce((s,v)=>s.add(v),new T.Vector3()).divideScalar(3);if(normal.dot(new T.Vector3().subVectors(camera.position,mid))<=0)continue;const material=Array.isArray(o.material)?o.material[0]:o.material;const c=material.color.clone().multiplyScalar(.58+.42*Math.max(0,normal.dot(light)));faces.push({depth:mid.distanceToSquared(camera.position),poly:`<polygon points="${v.map(p=>{p.project(camera);return `${((p.x+1)*250).toFixed(1)},${((1-p.y)*200).toFixed(1)}`;}).join(' ')}" fill="#${c.getHexString()}" stroke="#${c.getHexString()}" stroke-width="0.6" stroke-linejoin="round"/>`});}});
 faces.sort((a,b)=>b.depth-a.depth);fs.writeFileSync(`public/previews/${id}.svg`,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 400"><ellipse cx="250" cy="330" rx="125" ry="22" fill="#dcd8cc"/>${faces.map(f=>f.poly).join('')}</svg>`);
}
