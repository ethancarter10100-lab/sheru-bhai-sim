
import * as THREE from 'three';
import { colliders } from './environment.js';
import { createSupercar } from '../vehicles/vehicles.js';
const cream=new THREE.MeshStandardMaterial({color:0xf6ecd7,roughness:0.45});
const gold=new THREE.MeshStandardMaterial({color:0xd4af37,metalness:0.85,roughness:0.28});
const black=new THREE.MeshStandardMaterial({color:0x14151a,roughness:0.4,metalness:0.5});
const glass=new THREE.MeshStandardMaterial({color:0x9fd4ee,roughness:0.08,metalness:0.4,transparent:true,opacity:0.55});
const rock=new THREE.MeshStandardMaterial({color:0x6e7a68,roughness:1});
function box(w,h,d,mat,x,y,z,p){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m;}
function textTexture(text,w=1024,h=160,bg='#0c0d10',fg='#f5cf5e'){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,w,h);
  g.strokeStyle=fg;g.lineWidth=7;g.strokeRect(10,10,w-20,h-20);
  g.fillStyle=fg;g.font='900 '+(h*0.44)+'px Georgia, serif';
  g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h/2+2);
  return new THREE.CanvasTexture(c);
}
export function createLandmarks(scene){
  // --- Luxury Car Showroom (east, 54, 6) ---
  const show=new THREE.Group();show.position.set(54,0,6);show.rotation.y=-Math.PI/2;
  box(22,0.5,16,cream,0,0.25,0,show);
  box(22,7,0.6,cream,0,3.5,-7.7,show);
  box(0.6,7,16,cream,-10.7,3.5,0,show);box(0.6,7,16,cream,10.7,3.5,0,show);
  box(22,0.7,16,black,0,7.3,0,show);
  box(22,1.6,0.4,glass,0,5.6,7.8,show);
  for(const x of[-9,-4.5,0,4.5,9])box(0.5,5.2,0.5,gold,x,2.6,7.8,show);
  const sign=new THREE.Mesh(new THREE.BoxGeometry(17,2.4,0.4),
    [black,black,black,black,new THREE.MeshStandardMaterial({map:textTexture('SHERU BHAI MOTORS')}),black]);
  sign.position.set(0,8.9,4);sign.castShadow=true;show.add(sign);
  const plinth=new THREE.Mesh(new THREE.CylinderGeometry(4.4,4.7,0.55,28),black);
  plinth.position.set(0,0.78,0);plinth.receiveShadow=true;show.add(plinth);
  const display=createSupercar();display.group.position.set(0,1.06,0);show.add(display.group);
  scene.add(show);
  colliders.push({x:54,z:6,r:8.5});
  // --- Secret Dam (north-west hills, -56,-40) ---
  const dam=new THREE.Group();dam.position.set(-56,0,-40);dam.rotation.y=Math.PI/4;
  for(let i=0;i<6;i++){
    const hill=new THREE.Mesh(new THREE.ConeGeometry(9-i*0.8,7+i*1.6,9),rock);
    hill.position.set(-14+i*5.6,(7+i*1.6)/2,-13-(i%2)*4);hill.castShadow=true;dam.add(hill);
  }
  box(30,9,3.2,cream,0,4.5,-6,dam);
  box(30,0.8,3.8,gold,0,9.3,-6,dam);
  for(let i=0;i<5;i++)box(1.1,9,1.2,gold,-12+i*6,4.5,-4.2,dam);
  const damSign=new THREE.Mesh(new THREE.BoxGeometry(21,2.6,0.4),
    [black,black,black,black,new THREE.MeshStandardMaterial({map:textTexture('SHERU BHAI SECRET DAM')}),black]);
  damSign.position.set(0,11.2,-6);dam.add(damSign);
  const lake=new THREE.Mesh(new THREE.CircleGeometry(11,26),
    new THREE.MeshStandardMaterial({color:0x1b9bd8,transparent:true,opacity:0.88,roughness:0.15}));
  lake.rotation.x=-Math.PI/2;lake.position.set(0,0.06,4);dam.add(lake);
  // Lever pedestal
  box(1.1,1.15,1.1,black,6.5,0.58,3.5,dam);
  const lever=new THREE.Group();lever.position.set(6.5,1.15,3.5);dam.add(lever);
  const rod=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.07,1.5,8),gold);
  rod.position.y=0.65;lever.add(rod);
  const knob=new THREE.Mesh(new THREE.SphereGeometry(0.24,14,14),
    new THREE.MeshStandardMaterial({color:0xd91e2c,emissive:0x8a0f1c,emissiveIntensity:0.8}));
  knob.position.y=1.42;lever.add(knob);
  lever.rotation.x=-0.55;
  scene.add(dam);
  colliders.push({x:-56,z:-40,r:9});
  const leverWorld=new THREE.Vector3();
  knob.getWorldPosition(leverWorld);
  // Golden coin waterfall (points)
  const N=420,pos=new Float32Array(N*3),seed=new Float32Array(N*2);
  for(let i=0;i<N;i++){seed[i*2]=Math.random();seed[i*2+1]=Math.random();}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const coins=new THREE.Points(geo,new THREE.PointsMaterial({color:0xffd23f,size:0.34,transparent:true,opacity:0.95}));
  coins.visible=false;scene.add(coins);
  let waterfallUntil=0;
  return {
    displayCar:display.group,
    leverPos:leverWorld,
    triggerWaterfall(t){waterfallUntil=t+7;coins.visible=true;lever.rotation.x=0.55;},
    update(t){
      display.group.rotation.y=t*0.55;
      if(coins.visible){
        if(t>waterfallUntil){coins.visible=false;lever.rotation.x=-0.55;}
        const p=coins.geometry.attributes.position;
        // waterfall pours from dam crest (rotated group approx world pos)
        for(let i=0;i<N;i++){
          const ph=(seed[i*2]+t*0.5)%1, spread=(seed[i*2+1]-0.5)*17;
          const lx=spread, lz=-3.6+ph*2.2, ly=9.2-ph*9.0;
          const c=Math.cos(Math.PI/4),s=Math.sin(Math.PI/4);
          p.setXYZ(i,-56+lx*c+lz*s,ly,-40-lx*s+lz*c);
        }
        p.needsUpdate=true;
      }
    },
  };
}
