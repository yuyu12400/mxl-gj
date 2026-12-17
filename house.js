import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
import {OrbitControls} from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js';
import {GLTFLoader} from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js';

const canvas=document.querySelector('#scene'), stage=document.querySelector('.stage');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true}); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(); scene.background=new THREE.Color('#e6dfeb');
const camera=new THREE.PerspectiveCamera( thirty(), 1,.1,100); function thirty(){return 34}
camera.position.set(7,6.3,8); const controls=new OrbitControls(camera,canvas); controls.target.set(0,1.2,0); controls.enableDamping=true; controls.minDistance=5; controls.maxDistance=13; controls.maxPolarAngle=Math.PI*.48;
scene.add(new THREE.HemisphereLight('#fff8ff','#8e7c9c',2.1)); const sun=new THREE.DirectionalLight('#fff3dd',3); sun.position.set(-4,8,5); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);
const room=new THREE.Group(); scene.add(room); const furniture=new THREE.Group(); scene.add(furniture); const loader=new GLTFLoader(); const loaded=new Map(); let mode='view';
function mat(color,rough=.7){return new THREE.MeshStandardMaterial({color,roughness:rough,metalness:.05})} function box(name,size,pos,color){const m=new THREE.Mesh(new THREE.BoxGeometry(...size),mat(color));m.name=name;m.position.set(...pos);m.castShadow=true;m.receiveShadow=true;room.add(m);return m}
box('floor',[8,.25,7],[0,-.15,0],'#b99683'); box('back wall',[8,4.5,.2],[0,2.1,-3.5],'#eee0e7'); box('left wall',[.2,4.5,7],[-4,2.1,0],'#e5d8e8');
box('rug',[4,.06,3],[.2,.03,.4],'#cdb5cd'); box('window',[2.7,2.1,.12],[-1.3,2.4,-3.34],'#a8c9d2'); box('window-frame',[.12,2.2,.16],[-1.3,2.4,-3.25],'#faf4eb');
const bedMarker=box('bed-slot',[2.8,.08,3],[1.5,.12,-1.9],'#d6bac5'); bedMarker.visible=false;
function resize(){const r=canvas.getBoundingClientRect();renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix()} addEventListener('resize',resize); resize();
function reset(){camera.position.set(7,6.3,8);controls.target.set(0,1.2,0);controls.update()} document.querySelector('#reset').onclick=reset;
async function loadCatalog(){const data=await fetch('./assets/3d/furniture/manifest.json').then(r=>r.json());const catalog=document.querySelector('#catalog');catalog.innerHTML=data.models.map(x=>`<button class="item" data-id="${x.id}"><strong>${x.name}</strong><span>${x.category} · ${x.tags.slice(0,2).join(' · ')}</span></button>`).join('');catalog.onclick=e=>{const b=e.target.closest('.item');if(b) addFurniture(data.models.find(x=>x.id===b.dataset.id))};return data.models}
function addFurniture(meta){if(loaded.has(meta.id)){const old=loaded.get(meta.id);old.visible=true;return} loader.load('./assets/3d/furniture/'+meta.file.replace('models/','models/'),g=>{const obj=g.scene;obj.name=meta.id;obj.traverse(n=>{if(n.isMesh){n.castShadow=true;n.receiveShadow=true}});const scale=.95/Math.max(...meta.approxSize);obj.scale.setScalar(scale);const i=loaded.size;obj.position.set(-2.5+(i%4)*1.7,0.05,1.8-Math.floor(i/4)*1.7);furniture.add(obj);loaded.set(meta.id,obj)},undefined,err=>console.warn('家具加载失败',meta.file,err))}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;document.querySelectorAll('[data-mode]').forEach(x=>x.classList.toggle('active',x===b));document.querySelector('#house-subtitle').textContent=`精致卧室 · ${mode==='view'?'浏览模式':'装修模式'}`;controls.enabled=mode==='view'});
const panel=document.querySelector('#panel'); document.querySelector('#togglePanel').onclick=()=>panel.classList.toggle('open'); document.querySelector('#closePanel').onclick=()=>panel.classList.remove('open'); document.querySelector('#back').onclick=()=>history.back();
loadCatalog().then(()=>{stage.classList.add('loaded');addFurniture({id:'canopy-bed',file:'models/fairytale_canopy_bed.glb',approxSize:[2.4,2.8,2.8]})}).catch(e=>{document.querySelector('#loading').textContent='家具清单加载失败';console.error(e)});
function animate(){requestAnimationFrame(animate);controls.update();renderer.render(scene,camera)}animate();
