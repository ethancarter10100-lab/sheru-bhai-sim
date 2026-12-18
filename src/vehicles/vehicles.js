
import * as THREE from 'three';
const gold=new THREE.MeshStandardMaterial({color:0xd9a921,metalness:0.92,roughness:0.22});
const gold2=new THREE.MeshStandardMaterial({color:0xf0c33c,metalness:0.9,roughness:0.3});
const chrome=new THREE.MeshStandardMaterial({color:0xd7dde6,metalness:0.95,roughness:0.16});
const black=new THREE.MeshStandardMaterial({color:0x14151a,roughness:0.45,metalness:0.4});
const glass=new THREE.MeshStandardMaterial({color:0x10283c,roughness:0.1,metalness:0.7,emissive:0x0a2036,emissiveIntensity:0.6});
const tyre=new THREE.MeshStandardMaterial({color:0x1a1a1e,roughness:0.95});
const lightMat=new THREE.MeshStandardMaterial({color:0xfff6c9,emissive:0xffe98a,emissiveIntensity:2.2});
const redMat=new THREE.MeshStandardMaterial({color:0x7a0f16,emissive:0xd91e2c,emissiveIntensity:1.1});
function box(w,h,d,mat,x,y,z,p){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m;}
function wheel(r,w,x,y,z,p,wheels){
  const g=new THREE.Group();g.position.set(x,y,z);
  const t=new THREE.Mesh(new THREE.CylinderGeometry(r,r,w,20),tyre);
  t.rotation.z=Math.PI/2;t.castShadow=true;g.add(t);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(r*0.55,r*0.55,w+0.04,12),gold);
  hub.rotation.z=Math.PI/2;g.add(hub);
  p.add(g);wheels.push(g);return g;
}
function headlights(p,y,z,spread){
  for(const s of[-1,1]){
    box(0.42,0.16,0.1,lightMat,s*spread,y,z,p);
    const cone=new THREE.Mesh(new THREE.ConeGeometry(0.85,4.6,14,1,true),
      new THREE.MeshBasicMaterial({color:0xffeeb0,transparent:true,opacity:0.13,depthWrite:false,side:THREE.DoubleSide}));
    cone.rotation.x=-Math.PI/2-0.06;cone.position.set(s*spread,y-0.1,z+2.4);p.add(cone);
  }
}
export function createSupercar(){
  const g=new THREE.Group(),wheels=[];
  const body=box(2.05,0.52,4.7,gold,0,0.52,0,g);body.geometry.translate(0,0,0);
  box(1.9,0.34,1.5,gold2,0,0.42,1.85,g);                 // nose
  const cabin=box(1.55,0.55,2.0,glass,0,0.98,-0.25,g);cabin.scale.x=0.92;
  box(1.7,0.1,0.55,gold,0,1.28,-0.35,g);                  // roof stripe
  box(2.15,0.1,0.55,black,0,1.02,-2.25,g);                // rear spoiler
  box(0.12,0.42,0.4,black,-0.8,0.78,-2.2,g);box(0.12,0.42,0.4,black,0.8,0.78,-2.2,g);
  box(1.8,0.18,0.12,redMat,0,0.66,-2.38,g);
  headlights(g,0.58,2.62,0.68);
  wheel(0.42,0.34,-0.98,0.42,1.55,g,wheels);wheel(0.42,0.34,0.98,0.42,1.55,g,wheels);
  wheel(0.46,0.38,-0.98,0.46,-1.6,g,wheels);wheel(0.46,0.38,0.98,0.46,-1.6,g,wheels);
  return {group:g,wheels,type:'supercar',name:'Gold Supercar',radius:2.2,maxSpeed:34,accel:17,seatY:0.55};
}
export function createSUV(){
  const g=new THREE.Group(),wheels=[];
  box(2.2,0.95,4.9,gold,0,0.95,0,g);
  box(2.05,0.9,3.1,glass,0,1.82,-0.35,g);
  box(2.2,0.16,3.3,gold2,0,2.34,-0.35,g);
  box(2.25,0.35,0.5,black,0,0.42,2.5,g);box(2.25,0.35,0.5,black,0,0.42,-2.5,g);
  box(1.2,0.5,0.14,black,0,0.95,2.48,g);                  // grille
  box(1.9,0.2,0.12,redMat,0,1.15,-2.48,g);
  headlights(g,1.08,2.56,0.78);
  wheel(0.52,0.4,-1.05,0.52,1.65,g,wheels);wheel(0.52,0.4,1.05,0.52,1.65,g,wheels);
  wheel(0.52,0.4,-1.05,0.52,-1.65,g,wheels);wheel(0.52,0.4,1.05,0.52,-1.65,g,wheels);
  return {group:g,wheels,type:'suv',name:'Gold SUV',radius:2.4,maxSpeed:27,accel:13,seatY:0.95};
}
export function createSuperbike(){
  const g=new THREE.Group(),wheels=[];
  const body=box(0.42,0.5,1.9,chrome,0,0.78,0.1,g);body.rotation.x=0.08;
  box(0.5,0.34,0.9,gold,0,0.92,0.55,g);                   // tank
  box(0.44,0.16,0.85,black,0,1.02,-0.55,g);               // seat
  const shield=box(0.52,0.55,0.08,glass,0,1.18,1.02,g);shield.rotation.x=-0.45;
  box(0.95,0.09,0.09,black,0,1.22,0.82,g);                // handlebar
  box(0.3,0.18,0.1,lightMat,0,0.92,1.18,g);
  const fork=box(0.1,1.05,0.1,chrome,0,0.62,1.02,g);fork.rotation.x=0.32;
  wheel(0.42,0.2,0,0.42,1.18,g,wheels);wheel(0.44,0.26,0,0.44,-0.95,g,wheels);
  const exhaust=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.11,0.95,10),chrome);
  exhaust.rotation.x=Math.PI/2;exhaust.position.set(0.28,0.55,-0.75);exhaust.castShadow=true;g.add(exhaust);
  return {group:g,wheels,type:'bike',name:'Silver Superbike',radius:1.25,maxSpeed:38,accel:21,seatY:1.02};
}
export function createHelicopter(){
  const g=new THREE.Group(),wheels=[];
  const body=new THREE.Mesh(new THREE.SphereGeometry(1.35,20,16),gold);
  body.scale.set(0.95,0.9,1.45);body.position.y=1.55;body.castShadow=true;g.add(body);
  const cockpit=new THREE.Mesh(new THREE.SphereGeometry(1.02,18,14),glass);
  cockpit.scale.set(0.88,0.78,0.95);cockpit.position.set(0,1.72,0.85);g.add(cockpit);
  box(0.42,0.42,3.4,gold2,0,1.85,-2.9,g);                 // tail boom
  box(0.12,1.0,0.6,black,0,2.15,-4.55,g);
  const tailRotor=box(0.08,1.15,0.16,black,0.16,2.2,-4.55,g);
  const rotor=new THREE.Group();rotor.position.y=3.05;g.add(rotor);
  box(8.6,0.07,0.34,black,0,0,0,rotor);box(0.34,0.07,8.6,black,0,0,0,rotor);
  box(0.24,0.5,0.24,black,0,2.8,0,g);
  for(const s of[-1,1]){
    const skid=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.07,3.0,8),chrome);
    skid.rotation.x=Math.PI/2;skid.position.set(s*0.95,0.22,0.15);g.add(skid);
    box(0.09,0.65,0.09,chrome,s*0.85,0.55,0.85,g);box(0.09,0.65,0.09,chrome,s*0.85,0.55,-0.6,g);
  }
  headlights(g,1.25,1.95,0.55);
  return {group:g,wheels,type:'heli',name:'Gold Helicopter',radius:2.6,maxSpeed:30,accel:15,seatY:1.3,rotor,tailRotor};
}
export function createVehicle(type){
  if(type==='suv')return createSUV();
  if(type==='bike')return createSuperbike();
  if(type==='heli')return createHelicopter();
  return createSupercar();
}
