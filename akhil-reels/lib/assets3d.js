import {THREE} from './cinematic3d.js';
import {GLTFLoader} from 'https://esm.sh/three@0.160.1/examples/jsm/loaders/GLTFLoader.js';
import {RGBELoader} from 'https://esm.sh/three@0.160.1/examples/jsm/loaders/RGBELoader.js';
const textures=new THREE.TextureLoader();
function check(asset){if(!asset?.url||!asset?.license||!asset?.source)throw Error('Asset requires URL, license and source attribution');return asset.url}
export async function loadTexture(asset,{color=false,repeat=[1,1]}={}){
 const t=await textures.loadAsync(check(asset));t.colorSpace=color?THREE.SRGBColorSpace:THREE.NoColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...repeat);t.anisotropy=8;return t;
}
export async function pbr(spec={}){
 const maps={};for(const [key,asset] of Object.entries(spec.textures||{})){
 if(!['map','normalMap','roughnessMap','metalnessMap','aoMap','displacementMap'].includes(key))throw Error('Unsupported texture slot '+key);
 maps[key]=await loadTexture(asset,{color:key==='map',repeat:spec.repeat||[1,1]});
 }
 return new THREE.MeshStandardMaterial({color:spec.color??0xffffff,roughness:spec.roughness??.65,metalness:spec.metalness??0,displacementScale:spec.displacementScale??0,...maps});
}
export async function loadModel(asset,{size=null,center=true}={}){
 const gltf=await new GLTFLoader().loadAsync(check(asset));const root=new THREE.Group();root.add(gltf.scene);
 gltf.scene.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(gltf.scene);if(box.isEmpty())throw Error('Model has no visible bounds');
 const dims=box.getSize(new THREE.Vector3());if(center)gltf.scene.position.sub(box.getCenter(new THREE.Vector3()));
 if(size!==null)root.scale.setScalar(size/Math.max(dims.x,dims.y,dims.z));
 root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
 const mixer=new THREE.AnimationMixer(gltf.scene);let active=null;
 return {root,clips:gltf.animations,seek(t,clipName){const clip=clipName?THREE.AnimationClip.findByName(gltf.animations,clipName):gltf.animations[0];if(!clip)return;if(active!==clip){mixer.stopAllAction();mixer.clipAction(clip).play();active=clip;}mixer.setTime(Math.max(0,t)%Math.max(.001,clip.duration));}};
}
export async function environment(renderer,scene,asset,{intensity=1}={}){
 const hdr=await new RGBELoader().loadAsync(check(asset));const pmrem=new THREE.PMREMGenerator(renderer);const target=pmrem.fromEquirectangular(hdr);scene.environment=target.texture;scene.environmentIntensity=intensity;hdr.dispose();pmrem.dispose();return target;
}
export function registerBuild(key,promise){window.__hf=window.__hf||{};window.__hf.buildReady=window.__hf.buildReady||{};window.__hf.buildReady[key]=promise;return promise}
