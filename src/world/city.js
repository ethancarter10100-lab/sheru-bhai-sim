import * as THREE from 'three';
import { colliders } from './environment.js';
const cream=new THREE.MeshStandardMaterial({color:0xf6ecd7,roughness:0.5});
const gold=new THREE.MeshStandardMaterial({color:0xd4af37,metalness:0.85,roughness:0.28});
const black=new THREE.MeshStandardMaterial({color:0x14151a,roughness:0.45,metalness:0.4});
const glass=new THREE.MeshStandardMaterial({color:0x1d4e6e,roughness:0.12,metalness:0.6,emissive:0x0d2c42,emissiveIntensity:0.5});
const asphalt=new THREE.MeshStandardMaterial({color:0x33363d,roughness:0.95});
const white=new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.8});
function box(w,h,d,mat,x,y,z,p){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m;}
function sign(text,w=13){
  const c=document.createElement('canvas');c.width=1024;c.height=160;
  const g=c.getContext('2d');g.fillStyle='#0c0d10';g.fillRect(0,0,1024,160);
  g.strokeStyle='#d4af37';g.lineWidth=7;g.strokeRect(10,10,1004,140);
  g.fillStyle='#f5cf5e';g.font='900 74px Georgia, serif';g.textAlign='center';g.textBaseline='middle';
  g.fillText(text,512,84);
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,2.1,0.4),
    [black,black,black,black,new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c)}),black]);
  m.castShadow=true;return m;
}
export function createCity(scene){
  const g=new THREE.Group();scene.add(g);
  // --- Airport (south-east): runway + tower + hangar ---
  const runway=box(11,0.14,52,asphalt,66,0.07,38,g);runway.receiveShadow=true;
  for(let i=0;i<9;i++)box(0.55,0.17,3.2,white,66,0.1,16+i*5.6,g);
  box(0.4,0.17,52,gold,60.8,0.1,38,g);box(0.4,0.17,52,gold,71.2,0.1,38,g);
  const tower=new THREE.Group();tower.position.set(54,0,58);g.add(tower);
  box(3.2,13,3.2,cream,0,6.5,0,tower);
  box(5.2,2.6,5.2,glass,0,14.2,0,tower);
  box(5.8,0.5,5.8,black,0,15.7,0,tower);
  colliders.push({x:54,z:58,r:2.6});
  const hangar=new THREE.Group();hangar.position.set(52,0,30);g.add(hangar);
  box(13,6.5,11,cream,0,3.25,0,hangar);
  const hroof=new THREE.Mesh(new THREE.CylinderGeometry(6.8,6.8,11,18,1,false,0,Math.PI),gold);
  hroof.rotation.z=Math.PI/2;hroof.rotation.y=Math.PI/2;hroof.position.y=6.5;hroof.castShadow=true;hangar.add(hroof);
  const as=sign('SHERU AIRPORT',14);as.position.set(52,9.6,35.8);g.add(as);
  colliders.push({minX:45.5,maxX:58.5,minZ:24.5,maxZ:35.5});
  // --- Stadium (west) + football ---
  const stad=new THREE.Group();stad.position.set(-62,0,20);g.add(stad);
  const pitch=new THREE.Mesh(new THREE.CircleGeometry(13.5,30),
    new THREE.MeshStandardMaterial({color:0x2e9e4f,roughness:0.95}));
  pitch.rotation.x=-Math.PI/2;pitch.position.y=0.06;pitch.receiveShadow=true;stad.add(pitch);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(15.5,2.6,10,36),
    new THREE.MeshStandardMaterial({color:0x24507a,roughness:0.7}));
  ring.rotation.x=Math.PI/2;ring.position.y=2.6;ring.castShadow=true;stad.add(ring);
  const ring2=new THREE.Mesh(new THREE.TorusGeometry(15.5,0.5,8,36),gold);
  ring2.rotation.x=Math.PI/2;ring2.position.y=5.4;stad.add(ring2);
  for(const a of [0.6,2.2,3.8,5.4]){
    const fx=Math.cos(a)*17.5,fz=Math.sin(a)*17.5;
    box(0.4,11,0.4,black,fx,5.5,fz,stad);
    box(2.6,1.5,0.3,new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:1.4}),fx,11.4,fz,stad);
  }
  const ss=sign('SHERU STADIUM',14);ss.position.set(-62,8.6,37.5);g.add(ss);
  const football=new THREE.Mesh(new THREE.SphereGeometry(0.55,18,14),white);
  football.position.set(-62,0.55,20);football.castShadow=true;g.add(football);
  for(let i=0;i<8;i++){
    const patch=new THREE.Mesh(new THREE.SphereGeometry(0.18,8,8),black);
    const a=i/8*Math.PI*2;
    patch.position.set(Math.cos(a)*0.48,Math.sin(i*2.3)*0.3,Math.sin(a)*0.48);
    football.add(patch);
  }
  // --- Village (south-west) ---
  const roofCols=[0xb3392e,0x24507a,0x2e7d4f,0xd4af37,0x7a3a8c,0xc25e10];
  const houses=[[-46,54],[-38,60],[-52,64],[-34,50],[-44,70],[-56,52]];
  houses.forEach(([hx,hz],i)=>{
    const h=new THREE.Group();h.position.set(hx,0,hz);h.rotation.y=(i%3-1)*0.4;g.add(h);
    box(6.4,4.2,5.6,i%2?cream:white,0,2.1,0,h);
    const roof=new THREE.Mesh(new THREE.ConeGeometry(5.2,2.8,4),
      new THREE.MeshStandardMaterial({color:roofCols[i],roughness:0.8}));
    roof.rotation.y=Math.PI/4;roof.position.y=5.6;roof.castShadow=true;h.add(roof);
    box(1.3,2.5,0.2,black,0,1.25,2.85,h);
    box(1.4,1.4,0.16,glass,-1.9,2.5,2.85,h);box(1.4,1.4,0.16,glass,1.9,2.5,2.85,h);
    colliders.push({x:hx,z:hz,r:4.1});
  });
  const vs=sign('SHERU VILLAGE',12);vs.position.set(-44,6.4,46.5);g.add(vs);
  // --- Police station (south) ---
  const pol=new THREE.Group();pol.position.set(34,0,62);g.add(pol);
  box(17,7,11,white,0,3.5,0,pol);
  box(17.6,0.8,11.6,new THREE.MeshStandardMaterial({color:0x1c3f8c,roughness:0.6}),0,7.4,0,pol);
  for(const dx of[-6,-3,0,3,6])box(2,2.6,0.2,glass,dx,3.8,5.6,pol);
  box(3,4.2,0.3,black,0,2.1,5.6,pol);
  const ps=sign('POLICE',10);ps.position.set(34,9.2,67.8);g.add(ps);
  colliders.push({minX:25.5,maxX:42.5,minZ:56.5,maxZ:67.5});
  // --- Garage near mansion (west of gate) ---
  const gar=new THREE.Group();gar.position.set(-27,0,18);g.add(gar);
  box(0.6,5,11,cream,-6,2.5,0,gar);box(0.6,5,11,cream,6,2.5,0,gar);
  box(12.6,5,0.6,cream,0,2.5,-5.5,gar);
  box(13.4,0.6,12.2,black,0,5.3,0,gar);
  const gs=sign('ROYAL GARAGE',11);gs.position.set(-27,6.9,23.9);g.add(gs);
  colliders.push({minX:-33.4,maxX:-32.4,minZ:12.5,maxZ:23.5});
  colliders.push({minX:-21.6,maxX:-20.6,minZ:12.5,maxZ:23.5});
  colliders.push({minX:-33,maxX:-21,minZ:12,maxZ:13.1});
  // --- Mega ramp (north-east, launch eastward over ocean) ---
  const rampShape=new THREE.Shape();
  rampShape.moveTo(0,0);rampShape.lineTo(17,0);rampShape.lineTo(17,7.5);rampShape.lineTo(0,0);
  const rampGeo=new THREE.ExtrudeGeometry(rampShape,{depth:8,bevelEnabled:false});
  const ramp=new THREE.Mesh(rampGeo,new THREE.MeshStandardMaterial({color:0x2b2f3a,roughness:0.7}));
  ramp.position.set(50,0,-38);ramp.castShadow=true;ramp.receiveShadow=true;g.add(ramp);
  box(17.5,0.35,0.6,gold,58.5,3.9,-37.6,g).rotation.z=Math.atan2(7.5,17);
  box(17.5,0.35,0.6,gold,58.5,3.9,-30.4,g).rotation.z=Math.atan2(7.5,17);
  const rs=sign('MEGA RAMP',11);rs.position.set(54,10.4,-27.5);g.add(rs);
  // --- Beach island (south) with bridge ---
  const sand=new THREE.Mesh(new THREE.CylinderGeometry(13,15,1.6,24),
    new THREE.MeshStandardMaterial({color:0xf2d492,roughness:1}));
  sand.position.set(-6,-0.2,88);sand.receiveShadow=true;g.add(sand);
  box(4.4,0.35,20,new THREE.MeshStandardMaterial({color:0x8a6238,roughness:0.9}),-6,0.75,72,g);
  for(const [px,pz] of [[-12,86],[-1,92],[-8,95]]){
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(0.22,0.34,5.4,8),
      new THREE.MeshStandardMaterial({color:0x8a6238,roughness:1}));
    trunk.position.set(px,3.2,pz);trunk.rotation.z=0.16;trunk.castShadow=true;g.add(trunk);
    for(let i=0;i<6;i++){
      const leaf=new THREE.Mesh(new THREE.ConeGeometry(0.5,3.4,6),
        new THREE.MeshStandardMaterial({color:0x2e9e4f,roughness:0.9}));
      const a=i/6*Math.PI*2;
      leaf.position.set(px+Math.cos(a)*1.4,6.1,pz+Math.sin(a)*1.4);
      leaf.rotation.set(Math.sin(a)*1.15,0,-Math.cos(a)*1.15);
      g.add(leaf);
    }
    colliders.push({x:px,z:pz,r:0.7});
  }
  return {
    football,
    rampZone:{minX:50,maxX:67,minZ:-38,maxZ:-30,height:x=>Math.max(0,(x-50)/17*7.5)},
  };
}
