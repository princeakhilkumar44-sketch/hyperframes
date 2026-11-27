import {THREE,geoPoint,smooth} from './cinematic3d.js';
// Input must be verified WGS84 GeoJSON. Longitude, latitude order.
export function countryOutline(feature,{radius=3,color=0xffcc55}={}){
 const g=feature.geometry;if(!g||!['Polygon','MultiPolygon'].includes(g.type))throw Error('Expected Polygon or MultiPolygon');
 const polygons=g.type==='Polygon'?[g.coordinates]:g.coordinates;
 const group=new THREE.Group(),lines=[];
 for(const polygon of polygons)for(const ring of polygon){
 const points=[];
 for(let i=1;i<ring.length;i++){
 const a=geoPoint(ring[i-1][1],ring[i-1][0]),b=geoPoint(ring[i][1],ring[i][0]);
 const angle=a.angleTo(b),n=Math.max(1,Math.ceil(angle/.012));
 for(let j=0;j<=n;j++){const t=j/n;points.push(a.clone().lerp(b,t).normalize().multiplyScalar(radius+.018))}
 }
 if(points.length<2)continue;
 const geometry=new THREE.BufferGeometry().setFromPoints(points);
 const mat=new THREE.LineBasicMaterial({color,transparent:true,opacity:1,depthWrite:false});
 const line=new THREE.Line(geometry,mat);group.add(line);lines.push({geometry,mat,count:points.length});
 }
 return {group,seek(progress,pulse=0){const t=smooth(progress);for(const l of lines){l.geometry.setDrawRange(0,Math.floor(l.count*t));l.mat.opacity=.75+.25*Math.cos(pulse*2*Math.PI)}}};
}
export function locationMarker(lat,lon,{radius=3,color=0xffb83e}={}){
 const group=new THREE.Group();const normal=geoPoint(lat,lon).normalize();group.position.copy(normal.clone().multiplyScalar(radius+.03));group.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),normal);
 const mat=new THREE.MeshBasicMaterial({color});const pin=new THREE.Mesh(new THREE.ConeGeometry(.065,.25,24),mat);pin.rotation.z=Math.PI;pin.position.y=.125;group.add(pin);
 const ring=new THREE.Mesh(new THREE.RingGeometry(.10,.12,48),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,transparent:true,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.025;group.add(ring);
 return {group,seek(t){const p=((t%1)+1)%1;ring.scale.setScalar(1+p*2);ring.material.opacity=1-p;pin.position.y=.125+.025*Math.sin(t*6.283)}};
}
export function focusCountry(camera,lat,lon,{radius=3,distance=9,progress=1,from=null}={}){
 const target=geoPoint(lat,lon,distance);camera.position.copy(from?from.clone().lerp(target,smooth(progress)):target);camera.lookAt(geoPoint(lat,lon,radius*.25));
}
export function selectCountry(collection,iso){const key=iso.toUpperCase();const matches=collection.features.filter(f=>[f.properties?.ISO_A3,f.properties?.ADM0_A3,f.properties?.ISO_A2,f.id].some(v=>String(v).toUpperCase()===key));if(matches.length!==1)throw Error('Country identifier missing or ambiguous: '+iso);return matches[0]}
