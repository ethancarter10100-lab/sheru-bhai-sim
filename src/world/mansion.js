
import * as THREE from 'three';
import { colliders } from './environment.js';

const cream = new THREE.MeshStandardMaterial({ color: 0xf6ecd7, roughness: 0.45 });
const cream2 = new THREE.MeshStandardMaterial({ color: 0xefe0c4, roughness: 0.5 });
const gold = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.85, roughness: 0.28 });
const black = new THREE.MeshStandardMaterial({ color: 0x14151a, roughness: 0.4, metalness: 0.5 });
const glass = new THREE.MeshStandardMaterial({ color: 0x1d4e6e, roughness: 0.12, metalness: 0.6, emissive: 0x0d2c42, emissiveIntensity: 0.5 });
const roofMat = new THREE.MeshStandardMaterial({ color: 0x2b2f3a, roughness: 0.7 });

function box(w,h,d,mat,x,y,z,parent){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true;
  parent.add(m); return m;
}
function signTexture(){
  const c=document.createElement('canvas'); c.width=1024; c.height=192;
  const g=c.getContext('2d');
  g.fillStyle='#0c0d10'; g.fillRect(0,0,1024,192);
  g.strokeStyle='#d4af37'; g.lineWidth=8; g.strokeRect(12,12,1000,168);
  g.font='120px serif'; g.textAlign='center'; g.textBaseline='middle';
  g.fillText('\u{1F981}',112,102); g.fillText('\u{1F981}',912,102);
  g.fillStyle='#f5cf5e'; g.font='900 96px Georgia, serif';
  g.fillText('SHERU BHAI',512,100);
  const t=new THREE.CanvasTexture(c); t.anisotropy=4; return t;
}

export function createMansion(scene){
  const g=new THREE.Group();
  // Main block + wings (front faces +z, mansion centre z=-40)
  box(38,15,18,cream,0,7.5,-40,g);
  box(14,10,15,cream2,-25,5,-40,g);
  box(14,10,15,cream2,25,5,-40,g);
  box(40,1.2,20,gold,0,15.4,-40,g);
  box(16,1,17,roofMat,-25,10.4,-40,g);
  box(16,1,17,roofMat,25,10.4,-40,g);
  // Roof dome + finial
  const dome=new THREE.Mesh(new THREE.SphereGeometry(6.5,24,14,0,Math.PI*2,0,Math.PI/2),gold);
  dome.position.set(0,16,-40); dome.castShadow=true; g.add(dome);
  const finial=new THREE.Mesh(new THREE.ConeGeometry(0.5,2.6,10),gold);
  finial.position.set(0,23.4,-40); g.add(finial);

  // Signage board, black & gold, lion emblems
  const sign=new THREE.Mesh(new THREE.BoxGeometry(24,4.4,0.6),
    [black,black,black,black,new THREE.MeshStandardMaterial({map:signTexture(),roughness:0.35}),black]);
  sign.position.set(0,13.2,-30.6); sign.castShadow=true; g.add(sign);

  // Portico: columns, balcony, grand door, steps
  for(const x of [-12,-7.2,-2.4,2.4,7.2,12]){
    const col=new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.65,10.5,12),cream);
    col.position.set(x,5.25,-28.4); col.castShadow=true; g.add(col);
    box(1.5,0.6,1.5,gold,x,10.7,-28.4,g);
  }
  box(28,0.8,4.4,cream2,0,11.2,-29.2,g);          // balcony slab
  box(28,0.35,0.25,gold,0,12.1,-27.2,g);           // balcony rail
  box(5.4,7.6,0.4,black,0,3.8,-30.8,g);            // grand door
  box(0.28,7.6,0.45,gold,0,3.8,-30.75,g);
  for(let i=0;i<4;i++) box(12-i*1.4,0.32,1.1,cream2,0,0.16+i*0.32,-27.6+i*0.85,g);

  // Windows
  for(const y of [4.2,8.6]) for(const x of [-16,-11,-6,6,11,16]){
    box(2.6,3.2,0.18,glass,x,y,-30.9,g);
    box(2.9,0.24,0.22,gold,x,y+1.7,-30.9,g);
  }
  for(const sx of [-25,25]) for(const y of [3.6,7.4]) for(const dx of [-3.6,0,3.6])
    box(2.2,2.8,0.18,glass,sx+dx,y,-32.4,g);
  colliders.push({minX:-32,maxX:32,minZ:-49,maxZ:-29.6});

  // Circular fountain (centre 0,-8)
  const fountain=new THREE.Group(); fountain.position.set(0,0,-8);
  const basin=new THREE.Mesh(new THREE.CylinderGeometry(5,5.4,1.1,28,1,true),cream);
  basin.position.y=0.55; basin.castShadow=true; fountain.add(basin);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(5,0.28,10,36),gold);
  rim.rotation.x=Math.PI/2; rim.position.y=1.12; fountain.add(rim);
  const waterMat=new THREE.MeshStandardMaterial({color:0x35b6e8,transparent:true,opacity:0.82,roughness:0.15});
  const water=new THREE.Mesh(new THREE.CircleGeometry(4.85,28),waterMat);
  water.rotation.x=-Math.PI/2; water.position.y=0.95; fountain.add(water);
  const pillar=new THREE.Mesh(new THREE.CylinderGeometry(0.45,0.7,2.8,12),cream);
  pillar.position.y=1.9; pillar.castShadow=true; fountain.add(pillar);
  const bowl=new THREE.Mesh(new THREE.CylinderGeometry(1.7,0.7,0.6,18),gold);
  bowl.position.y=3.4; fountain.add(bowl);
  const orb=new THREE.Mesh(new THREE.SphereGeometry(0.55,16,16),gold);
  orb.position.y=4.15; fountain.add(orb);
  // Animated jets: points falling in arcs
  const N=260, pos=new Float32Array(N*3), seed=new Float32Array(N*2);
  for(let i=0;i<N;i++){ seed[i*2]=Math.random()*Math.PI*2; seed[i*2+1]=Math.random(); }
  const jetGeo=new THREE.BufferGeometry();
  jetGeo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const jets=new THREE.Points(jetGeo,new THREE.PointsMaterial({color:0xbfeaff,size:0.16,transparent:true,opacity:0.9}));
  fountain.add(jets);
  g.add(fountain);
  colliders.push({x:0,z:-8,r:5.7});

  // Perimeter wall (x +-36, z -54..28) with gate gap at x -5..5, z=28
  const wallMat=cream2;
  function wall(w,d,x,z){ box(w,3.4,d,wallMat,x,1.7,z,g); box(w===0.8?1.1:w,0.4,d===0.8?1.1:d,gold,x,3.6,z,g); }
  wall(72,0.8,0,-54); wall(0.8,82,-36,-13); wall(0.8,82,36,-13);
  wall(31,0.8,-20.5,28); wall(31,0.8,20.5,28);
  colliders.push({minX:-36.6,maxX:36.6,minZ:-54.6,maxZ:-53.4});
  colliders.push({minX:-36.6,maxX:-35.4,minZ:-54,maxZ:28});
  colliders.push({minX:35.4,maxX:36.6,minZ:-54,maxZ:28});
  colliders.push({minX:-36,maxX:-5,minZ:27.4,maxZ:28.6});
  colliders.push({minX:5,maxX:36,minZ:27.4,maxZ:28.6});
  // Gate pillars with lion orbs
  for(const x of [-5.6,5.6]){
    box(1.4,4.6,1.4,black,x,2.3,28,g);
    const o=new THREE.Mesh(new THREE.SphereGeometry(0.62,16,16),gold);
    o.position.set(x,5.1,28); o.castShadow=true; g.add(o);
  }
  // Sliding black-and-gold iron gate: two panels
  function gatePanel(side){
    const p=new THREE.Group();
    for(let i=0;i<9;i++){
      const bar=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.07,3.6,6),black);
      bar.position.set(side*(0.4+i*0.55),1.9,0); bar.castShadow=true; p.add(bar);
      const tip=new THREE.Mesh(new THREE.ConeGeometry(0.13,0.42,6),gold);
      tip.position.set(side*(0.4+i*0.55),3.9,0); p.add(tip);
    }
    for(const y of [0.5,1.9,3.3]){
      const rail=new THREE.Mesh(new THREE.BoxGeometry(5,0.16,0.12),gold);
      rail.position.set(side*2.5,y,0); p.add(rail);
    }
    const emblem=new THREE.Mesh(new THREE.TorusGeometry(0.62,0.12,8,24),gold);
    emblem.position.set(side*2.5,1.9,0.12); p.add(emblem);
    p.position.set(0,0,28);
    return p;
  }
  const gateL=gatePanel(-1), gateR=gatePanel(1);
  g.add(gateL,gateR);
  scene.add(g);

  let openAmount=0;
  return {
    update(t, playerPos){
      // fountain jets
      const p=jets.geometry.attributes.position;
      for(let i=0;i<N;i++){
        const a=seed[i*2], ph=(seed[i*2+1]+t*0.55)%1;
        const r=0.4+ph*3.9;
        p.setXYZ(i,Math.cos(a)*r,4.0+Math.sin(ph*Math.PI)*1.5-ph*3.1,Math.sin(a)*r);
      }
      p.needsUpdate=true;
      water.position.y=0.95+Math.sin(t*2.2)*0.03;
      // automatic gate: opens when player close
      const d=Math.hypot(playerPos.x-0,playerPos.z-28);
      const target=d<13?1:0;
      openAmount+=(target-openAmount)*0.045;
      gateL.position.x=-openAmount*4.9;
      gateR.position.x=openAmount*4.9;
      return openAmount;
    },
    gateOpen:()=>openAmount,
  };
}
