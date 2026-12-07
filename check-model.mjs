import fs from 'node:fs';
import assert from 'node:assert/strict';
import {MTLLoader} from 'three/addons/loaders/MTLLoader.js';
import {OBJLoader} from 'three/addons/loaders/OBJLoader.js';
import {Box3,Vector3} from 'three';
const materials=new MTLLoader().parse(fs.readFileSync('public/models/chair.mtl','utf8'),'');materials.preload();
const model=new OBJLoader().setMaterials(materials).parse(fs.readFileSync('public/models/chair.obj','utf8'));
let triangles=0;model.traverse(o=>{if(o.isMesh){assert(o.material);assert(o.geometry.attributes.position.count>0);triangles+=o.geometry.attributes.position.count/3;}});
const size=new Box3().setFromObject(model).getSize(new Vector3());assert(size.y>1);assert(triangles<1000);assert(materials.materials.Fabric);console.log(JSON.stringify({meshes:model.children.length,triangles,size:size.toArray(),modelBytes:fs.statSync('public/models/chair.obj').size+fs.statSync('public/models/chair.mtl').size}));
