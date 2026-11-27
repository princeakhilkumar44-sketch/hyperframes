import {THREE as T,material,globe,route,geoPoint} from './cinematic3d.js';
export async function buildScenes(stage){
const tex=await new T.TextureLoader().loadAsync('https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg');
const timeline=await fetch('./scene-timeline.json').then(r=>r.json());
const mesh=(g,geo,c,x=0,y=0,z=0,m=.2)=>{const o=new T.Mesh(geo,material({color:c,metalness:m}));o.position.set(x,y,z);g.add(o);return o};
const box=(g,w,h,d,c,x,y,z)=>mesh(g,new T.BoxGeometry(w,h,d),c,x,y,z);
const tube=(g,points,r,c)=>mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),64,r,16,false),c);
const cable=(g,x=0)=>{const o=mesh(g,new T.CylinderGeometry(.22,.22,10,32),0x18242b,x,-.7,0);o.rotation.z=Math.PI/2;return o};
const floor=g=>{const geo=new T.PlaneGeometry(40,40,80,80);const p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.12*Math.sin(p.getX(i)*2)*Math.cos(p.getY(i)*1.4));geo.computeVertexNormals();const o=mesh(g,geo,0x415a53,0,-1,0,0);o.rotation.x=-Math.PI/2;};
return timeline.scenes.map((s,i)=>{
const group=new T.Group();let animate=()=>{};let bg=0x082b40;
if(i===0||i===2||i===8){bg=0x020a16;const earth=globe(tex,2.5);group.add(earth);const r=route([19.076,72.8777],[40.7128,-74.006],{radius:2.53,height:i===0?.35:.03});group.add(r.group);animate=t=>{r.seek(t/(s.end-s.start));const a=geoPoint(24,30-t*9,10);stage.camera.position.copy(a);stage.camera.lookAt(0,0,0)};}
else if(i===1){bg=0x030a18;group.add(globe(tex,2));const sat=new T.Group();group.add(sat);box(sat,.8,.7,.7,0xc7b99b,0,0,0);for(const sign of [-1,1]){box(sat,1.7,.07,.85,0x214d99,sign*1.3,0,0);for(let j=0;j<5;j++)box(sat,.025,.08,.85,0xb9c9dd,sign*1.3+(j-2)*.3,0,0)}animate=t=>{sat.position.set(2*Math.cos(t*.4),2.6,2*Math.sin(t*.4));sat.rotation.y=t*.5;stage.camera.position.set(5,3,10);stage.camera.lookAt(0,.7,0)};}
else if(i===3||i===4){floor(group);const layers=[];for(const [r,l,c,x] of [[.8,4,0x19232b,-2],[.65,2,0xa4aeb7,0],[.48,1.5,0xb96b32,1],[.3,1,0x24435c,2]]){const o=mesh(group,new T.CylinderGeometry(r,r,l,48),c,x,0,0,.6);o.rotation.z=Math.PI/2;layers.push(o)}const pulses=[];for(let j=0;j<7;j++){const a=j*2*Math.PI/7,y=.19*Math.cos(a),z=.19*Math.sin(a);tube(group,[[2,y,z],[4,y,z],[6,y,z]],.035,0x63c9ed);const p=new T.Mesh(new T.SphereGeometry(.075,16,12),new T.MeshBasicMaterial({color:0xc7ffff}));p.position.set(2,y,z);group.add(p);pulses.push(p)}animate=t=>{layers.forEach((o,j)=>o.position.x=[-2,0,1,2][j]+j*Math.min(t,2)*.35);pulses.forEach((p,j)=>{p.visible=i===4;p.position.x=2+(t*3+j*.55)%4});stage.camera.position.set(4,3,12);stage.camera.lookAt(1,0,0)};}
else if(i===5){floor(group);const ship=new T.Group();group.add(ship);box(ship,4,.65,1.4,0x983b2c,0,2,0);box(ship,3.7,.25,1.35,0xd0d2cf,0,2.45,0);box(ship,1,1,.95,0xe1e4df,-1,3,0);const drum=mesh(ship,new T.CylinderGeometry(.55,.55,.8,32),0x283740,1,2.9,0);drum.rotation.x=Math.PI/2;tube(group,[[1,2.6,0],[2,1.6,0],[3,-.6,0],[6,-.7,0]],.08,0x18242b);animate=t=>{drum.rotation.y=t*2;ship.position.y=.05*Math.sin(t*2);stage.camera.position.set(6-t*.3,4,12);stage.camera.lookAt(1,1,0)};}
else if(i===6||i===7){floor(group);const left=cable(group,-5),right=cable(group,5);const anchor=new T.Group();group.add(anchor);box(anchor,.18,2,.18,0x89949b,0,0,0);tube(anchor,[[-.9,.1,0],[-.65,-.7,0],[0,-.9,0],[.65,-.7,0],[.9,.1,0]],.14,0x89949b);animate=t=>{anchor.visible=i===6;anchor.position.y=2-Math.min(t,2)*1.0;const d=Math.max(0,t-1.7)*.4;left.position.x=-5-d;right.position.x=5+d;group.rotation.z=i===7?.025*Math.sin(t*18):0;stage.camera.position.set(3,3,10);stage.camera.lookAt(0,0,0)};}
else{bg=0x030b18;const e=globe(tex,2);group.add(e);animate=t=>{e.rotation.y=Math.PI+t*.2;stage.camera.position.set(0,1,9);stage.camera.lookAt(0,0,0)};}
return {...s,group,seek(t){stage.scene.background.setHex(bg);animate(t)}};
});
}
