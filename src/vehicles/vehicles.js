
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
  const rim=new THREE.Mesh(new THREE.CylinderGeometry(r*0.62,r*0.62,w+0.05,20),chrome);
  rim.rotation.z=Math.PI/2;g.add(rim);
  for(let i=0;i<5;i++){
    const spoke=new THREE.Mesh(new THREE.BoxGeometry(w+0.09,r*1.08,r*0.20),black);
    spoke.rotation.x=i/5*Math.PI;g.add(spoke);
  }
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(r*0.24,r*0.24,w+0.1,12),gold);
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
// Smooth supercar silhouette: extruded side profile with bevel
function profileBody(mat,width){
  const s=new THREE.Shape();
  // x = length axis (front +), y = height
  s.moveTo(-2.35,0.28);
  s.quadraticCurveTo(-2.42,0.72,-2.05,0.82);   // rear deck
  s.quadraticCurveTo(-1.15,0.98,-0.55,1.02);   // engine cover
  s.quadraticCurveTo(0.35,1.06,1.05,0.88);     // cabin base / hood fall
  s.quadraticCurveTo(1.95,0.70,2.38,0.52);     // nose slope
  s.quadraticCurveTo(2.52,0.42,2.44,0.30);     // nose tip
  s.lineTo(2.30,0.20);s.lineTo(-2.25,0.20);
  s.quadraticCurveTo(-2.38,0.22,-2.35,0.28);
  const geo=new THREE.ExtrudeGeometry(s,{depth:width,bevelEnabled:true,bevelThickness:0.16,bevelSize:0.15,bevelSegments:3,steps:1});
  geo.translate(0,0,-width/2);
  const m=new THREE.Mesh(geo,mat);
  m.rotation.y=-Math.PI/2; // shape x -> world +z (front)
  m.castShadow=true;m.receiveShadow=true;
  return m;
}
function cabinGlass(mat){
  const s=new THREE.Shape();
  s.moveTo(-1.25,0.86);
  s.quadraticCurveTo(-0.95,1.34,-0.25,1.42);
  s.quadraticCurveTo(0.55,1.44,1.02,1.02);
  s.quadraticCurveTo(1.18,0.88,0.95,0.86);
  s.lineTo(-1.25,0.86);
  const geo=new THREE.ExtrudeGeometry(s,{depth:1.28,bevelEnabled:true,bevelThickness:0.13,bevelSize:0.12,bevelSegments:3,steps:1});
  geo.translate(0,0,-0.64);
  const m=new THREE.Mesh(geo,mat);
  m.rotation.y=-Math.PI/2;m.castShadow=true;
  return m;
}
export function createSupercar(){
  const g=new THREE.Group(),wheels=[];
  g.add(profileBody(gold,1.62));
  g.add(cabinGlass(glass));
  box(0.34,0.07,2.6,gold2,0,1.06,0.55,g);                 // spine stripe
  box(2.15,0.1,0.55,black,0,1.02,-2.25,g);                // rear spoiler
  box(0.12,0.42,0.4,black,-0.8,0.78,-2.2,g);box(0.12,0.42,0.4,black,0.8,0.78,-2.2,g);
  box(1.8,0.18,0.12,redMat,0,0.66,-2.38,g);
  headlights(g,0.52,2.52,0.66);
  wheel(0.42,0.34,-0.95,0.42,1.55,g,wheels);wheel(0.42,0.34,0.95,0.42,1.55,g,wheels);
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
  let v;
  if(type==='suv')v=createSUV();
  else if(type==='bike')v=createSuperbike();
  else if(type==='heli')v=createHelicopter();
  else if(type==='hypercar')v=createHypercar();
  else if(type==='diamond')v=createDiamondCar();
  else if(type==='formula')v=createFormulaCar();
  else if(type==='police')v=createPoliceCar();
  else if(type==='jet')v=createJet();
  else if(type==='plane')v=createPropPlane();
  else v=createSupercar();
  // Clone materials so each vehicle can be repainted individually
  v.paintMats=[];
  v.group.traverse(o=>{
    if(o.isMesh&&o.material&&o.material.isMeshStandardMaterial){
      o.material=o.material.clone();
      if(o.material.metalness>=0.55&&o.material.emissiveIntensity<0.3)v.paintMats.push(o.material);
    }
  });
  return v;
}
export function paintVehicle(v,hex){
  for(const m of v.paintMats)m.color.set(hex);
}

// ---- Extra vehicles (Play-Store-app style roster) ----
export function createHypercar(){
  const g=new THREE.Group(),wheels=[];
  const white=new THREE.MeshStandardMaterial({color:0xf7f7f5,metalness:0.75,roughness:0.25});
  g.add(profileBody(white,1.66));
  g.add(cabinGlass(glass));
  box(0.42,0.08,3.4,gold,0,1.05,0.2,g);                    // gold spine
  box(2.25,0.1,0.6,black,0,1.08,-2.35,g);
  box(0.12,0.5,0.4,gold,-0.85,0.8,-2.3,g);box(0.12,0.5,0.4,gold,0.85,0.8,-2.3,g);
  box(1.85,0.16,0.12,redMat,0,0.62,-2.48,g);
  headlights(g,0.54,2.72,0.7);
  wheel(0.43,0.36,-1.0,0.43,1.65,g,wheels);wheel(0.43,0.36,1.0,0.43,1.65,g,wheels);
  wheel(0.47,0.4,-1.0,0.47,-1.7,g,wheels);wheel(0.47,0.4,1.0,0.47,-1.7,g,wheels);
  return {group:g,wheels,type:'hypercar',name:'Lion Hypercar',radius:2.25,maxSpeed:42,accel:21,seatY:0.55};
}
export function createDiamondCar(){
  const g=new THREE.Group(),wheels=[];
  const dia=new THREE.MeshStandardMaterial({color:0xbfe9ff,metalness:0.95,roughness:0.08,emissive:0x2a6b8a,emissiveIntensity:0.55});
  g.add(profileBody(dia,1.62));
  g.add(cabinGlass(glass));
  box(2.15,0.1,0.55,gold,0,1.05,-2.25,g);
  for(let i=0;i<14;i++){
    const gem=new THREE.Mesh(new THREE.OctahedronGeometry(0.13),dia);
    gem.position.set((Math.random()-0.5)*1.7,0.82,(Math.random()-0.5)*4.2);g.add(gem);
  }
  headlights(g,0.58,2.62,0.68);
  wheel(0.42,0.34,-0.98,0.42,1.55,g,wheels);wheel(0.42,0.34,0.98,0.42,1.55,g,wheels);
  wheel(0.46,0.38,-0.98,0.46,-1.6,g,wheels);wheel(0.46,0.38,0.98,0.46,-1.6,g,wheels);
  return {group:g,wheels,type:'diamond',name:'Diamond Supercar',radius:2.2,maxSpeed:40,accel:20,seatY:0.55};
}
export function createFormulaCar(){
  const g=new THREE.Group(),wheels=[];
  const red=new THREE.MeshStandardMaterial({color:0xc8102e,metalness:0.6,roughness:0.3});
  box(0.85,0.42,4.4,red,0,0.5,0,g);
  box(0.5,0.3,1.6,gold,0,0.42,1.9,g);
  box(0.95,0.55,1.1,black,0,0.82,-0.5,g);                  // cockpit
  box(2.0,0.1,0.55,black,0,0.32,2.45,g);                   // front wing
  box(1.7,0.12,0.5,red,0,1.15,-2.2,g);                     // rear wing
  box(0.12,0.65,0.4,black,0,0.8,-2.2,g);
  wheel(0.46,0.42,-0.95,0.46,1.6,g,wheels);wheel(0.46,0.42,0.95,0.46,1.6,g,wheels);
  wheel(0.5,0.5,-0.98,0.5,-1.65,g,wheels);wheel(0.5,0.5,0.98,0.5,-1.65,g,wheels);
  return {group:g,wheels,type:'formula',name:'Formula Racer',radius:2.1,maxSpeed:46,accel:24,seatY:0.6};
}
export function createPoliceCar(){
  const g=new THREE.Group(),wheels=[];
  const white=new THREE.MeshStandardMaterial({color:0xf2f4f8,metalness:0.5,roughness:0.35});
  box(2.05,0.62,4.7,white,0,0.62,0,g);
  box(1.7,0.62,2.1,glass,0,1.2,-0.25,g);
  box(2.08,0.3,1.0,black,0,0.72,1.75,g);
  const barR=box(0.62,0.22,0.4,new THREE.MeshStandardMaterial({color:0xff2233,emissive:0xff2233,emissiveIntensity:2}),-0.36,1.62,-0.25,g);
  const barB=box(0.62,0.22,0.4,new THREE.MeshStandardMaterial({color:0x2266ff,emissive:0x2266ff,emissiveIntensity:2}),0.36,1.62,-0.25,g);
  headlights(g,0.68,2.42,0.68);
  wheel(0.44,0.36,-0.98,0.44,1.55,g,wheels);wheel(0.44,0.36,0.98,0.44,1.55,g,wheels);
  wheel(0.44,0.36,-0.98,0.44,-1.6,g,wheels);wheel(0.44,0.36,0.98,0.44,-1.6,g,wheels);
  return {group:g,wheels,type:'police',name:'Police Car',radius:2.2,maxSpeed:36,accel:19,seatY:0.6,barR,barB};
}
export function createJet(){
  const g=new THREE.Group(),wheels=[];
  const body=new THREE.Mesh(new THREE.CylinderGeometry(0.72,0.95,7.5,16),chrome);
  body.rotation.x=Math.PI/2;body.position.y=1.35;body.castShadow=true;g.add(body);
  const nose=new THREE.Mesh(new THREE.ConeGeometry(0.72,2.2,16),gold);
  nose.rotation.x=Math.PI/2;nose.position.set(0,1.35,4.8);g.add(nose);
  const cockpit=new THREE.Mesh(new THREE.SphereGeometry(0.66,16,12),glass);
  cockpit.scale.set(0.9,0.75,1.7);cockpit.position.set(0,1.85,2.2);g.add(cockpit);
  const wing=box(7.6,0.14,1.7,gold,0,1.15,-0.6,g);wing.rotation.y=0.0;
  box(3.2,0.12,1.0,black,0,1.6,-3.7,g);
  box(0.14,1.7,1.2,black,0,2.3,-3.7,g);
  const flame=new THREE.Mesh(new THREE.ConeGeometry(0.55,2.4,12),
    new THREE.MeshBasicMaterial({color:0x66c2ff,transparent:true,opacity:0.75}));
  flame.rotation.x=-Math.PI/2;flame.position.set(0,1.35,-4.9);g.add(flame);
  wheel(0.34,0.24,0,0.34,2.6,g,wheels);wheel(0.38,0.28,-0.9,0.38,-0.8,g,wheels);wheel(0.38,0.28,0.9,0.38,-0.8,g,wheels);
  return {group:g,wheels,type:'jet',name:'Fighter Jet',radius:3.0,maxSpeed:62,accel:20,seatY:1.2,flame};
}
export function createPropPlane(){
  const g=new THREE.Group(),wheels=[];
  const body=new THREE.Mesh(new THREE.CylinderGeometry(0.85,0.65,6.2,16),gold2);
  body.rotation.x=Math.PI/2;body.position.y=1.45;body.castShadow=true;g.add(body);
  const cockpit=new THREE.Mesh(new THREE.SphereGeometry(0.78,16,12),glass);
  cockpit.scale.set(0.95,0.85,1.5);cockpit.position.set(0,1.95,0.7);g.add(cockpit);
  box(9.2,0.14,1.5,creamWing(),0,2.45,0.55,g);
  box(3.4,0.12,1.0,black,0,1.95,-3.0,g);
  box(0.14,1.5,1.0,gold,0,2.5,-3.0,g);
  const prop=new THREE.Group();prop.position.set(0,1.45,3.25);g.add(prop);
  box(0.22,3.4,0.08,black,0,0,0,prop);box(3.4,0.22,0.08,black,0,0,0,prop);
  wheel(0.4,0.28,-0.95,0.4,1.1,g,wheels);wheel(0.4,0.28,0.95,0.4,1.1,g,wheels);wheel(0.3,0.2,0,0.3,-2.6,g,wheels);
  return {group:g,wheels,type:'plane',name:'Royal Propeller Plane',radius:3.0,maxSpeed:44,accel:14,seatY:1.3,prop};
  function creamWing(){return new THREE.MeshStandardMaterial({color:0xf6ecd7,roughness:0.45});}
}
