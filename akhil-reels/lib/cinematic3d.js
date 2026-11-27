import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js';
export {THREE};
export const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export function studio(canvas,{width=1080,height=1920,background=0x071923}={}){
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
 renderer.setPixelRatio(1);renderer.setSize(width,height);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
 const scene=new THREE.Scene();scene.background=new THREE.Color(background);
 const camera=new THREE.PerspectiveCamera(38,width/height,.05,200);
 scene.add(new THREE.HemisphereLight(0xc9eaff,0x514331,1.5));
 const key=new THREE.DirectionalLight(0xffe0b9,3);key.position.set(5,8,5);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-12,right:12,top:12,bottom:-12});key.shadow.bias=-.0002;scene.add(key);
 const rim=new THREE.DirectionalLight(0x70bbff,2);rim.position.set(-5,3,-6);scene.add(rim);
 return {renderer,scene,camera,render:()=>renderer.render(scene,camera)};
}
export function material({color=0xffffff,metalness=0,roughness=.55,map=null,normalMap=null,roughnessMap=null}={}){
 return new THREE.MeshStandardMaterial({color,metalness,roughness,map,normalMap,roughnessMap});
}
export function geoPoint(lat,lon,r=1){const a=lat*Math.PI/180,b=lon*Math.PI/180;return new THREE.Vector3(r*Math.cos(a)*Math.cos(b),r*Math.sin(a),-r*Math.cos(a)*Math.sin(b))}
export function globe(texture,r=3){if(!texture)throw Error('Earth requires a licensed geographic texture');texture.colorSpace=THREE.SRGBColorSpace;const g=new THREE.Mesh(new THREE.SphereGeometry(r,96,64),material({map:texture,roughness:.85}));g.rotation.y=Math.PI;return g}
export function route(from,to,{radius=3,height=.5,color=0xffc45a}={}){
 const a=geoPoint(...from,1),b=geoPoint(...to,1),angle=a.angleTo(b);
 if(angle<1e-6||Math.PI-angle<1e-6)throw Error('Route endpoints require distinct non-antipodal coordinates');
 const points=Array.from({length:97},(_,i)=>{const t=i/96;return a.clone().multiplyScalar(Math.sin((1-t)*angle)/Math.sin(angle)).addScaledVector(b,Math.sin(t*angle)/Math.sin(angle)).normalize().multiplyScalar(radius+height*Math.sin(Math.PI*t))});
 const curve=new THREE.CatmullRomCurve3(points);const group=new THREE.Group();const geometry=new THREE.BufferGeometry().setFromPoints(points);const line=new THREE.Line(geometry,new THREE.LineBasicMaterial({color}));group.add(line);const arrow=new THREE.Mesh(new THREE.ConeGeometry(.09,.25,24),new THREE.MeshBasicMaterial({color}));group.add(arrow);
 return {group,seek(t){t=Math.max(0,Math.min(1,t));geometry.setDrawRange(0,Math.max(2,Math.floor(t*96)+1));arrow.position.copy(curve.getPoint(t));arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),curve.getTangent(t).normalize());}};
}
export function bindSeek(render){window.addEventListener('hf-seek',e=>render(e.detail.time));render(0)}
