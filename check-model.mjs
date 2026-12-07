import fs from 'node:fs';
import assert from 'node:assert/strict';
import {MTLLoader} from 'three/addons/loaders/MTLLoader.js';
import {OBJLoader} from 'three/addons/loaders/OBJLoader.js';
import {Box3,Vector3} from 'three';
let bytes=0;
for(const id of ['chair','table','lamp','cabinet']){
 const obj=fs.readFileSync(`public/models/${id}.obj`,'utf8'),mtl=fs.readFileSync(`public/models/${id}.mtl`,'utf8');
 const materialNames=[...mtl.matchAll(/^newmtl (.+)$/gm)].map(m=>m[1]);
 for(const [,name] of obj.matchAll(/^usemtl (.+)$/gm))assert(materialNames.includes(name),`${id}: missing ${name}`);
 const materials=new MTLLoader().parse(mtl,'');materials.preload();
 const model=new OBJLoader().setMaterials(materials).parse(obj);
 let triangles=0;model.traverse(o=>{if(o.isMesh){assert(o.material);const p=o.geometry.attributes.position;assert(p.count>0);for(const n of p.array)assert(Number.isFinite(n));triangles+=p.count/3;}});
 const size=new Box3().setFromObject(model).getSize(new Vector3());assert(size.x>0&&size.y>0&&size.z>0);assert(triangles<1500);assert(materials.materials[id==='chair'?'Fabric':'Accent']);
 assert(fs.existsSync(`public/previews/${id}.svg`));
 const modelBytes=Buffer.byteLength(obj+mtl);bytes+=modelBytes;console.log(JSON.stringify({id,meshes:model.children.length,triangles,modelBytes}));
 model.traverse(o=>{if(o.isMesh)o.geometry.dispose();});Object.values(materials.materials).forEach(m=>m.dispose());
}
assert(bytes<100000);console.log(`All four OBJ + MTL assets: ${bytes} bytes`);
