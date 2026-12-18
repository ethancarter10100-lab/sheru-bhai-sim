
import * as THREE from 'three';
import { colliders } from './environment.js';
import { wallPhoto, blackMarble, hedgePhoto, stonePhoto } from './textures.js';

const cream = new THREE.MeshStandardMaterial({ map: wallPhoto(3, 1.6), roughness: 0.42 });
const cream2 = new THREE.MeshStandardMaterial({ map: wallPhoto(2.4, 1.6), color: 0xf0e2c8, roughness: 0.5 });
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
  const c=document.createElement('canvas'); c.width=1024; c.height=640;
  const g=c.getContext('2d');
  g.fillStyle='#0b0c10'; g.fillRect(0,0,1024,640);
  for(let i=0;i<34;i++){ // gold marble veins
    g.strokeStyle=i%3?'rgba(212,175,55,0.45)':'rgba(230,230,240,0.32)';
    g.lineWidth=0.8+Math.random()*2.2;
    g.beginPath(); let x=Math.random()*1024,y=0; g.moveTo(x,y);
    while(y<640){x+=(Math.random()-0.5)*90;y+=40+Math.random()*50;g.lineTo(x,y);}
    g.stroke();
  }
  g.strokeStyle='#d4af37'; g.lineWidth=10; g.strokeRect(16,16,992,608);
  g.fillStyle='#f5cf5e'; g.textAlign='center';
  g.font='90px serif'; g.fillText('\u{1F451}',512,118);
  g.font='900 128px Georgia, serif';
  g.fillText('SHERU BHAI',512,262);
  // Golden lion emblem: mane rays + face
  const cx=512,cy=452;
  g.save(); g.translate(cx,cy);
  for(let i=0;i<28;i++){
    const a=i/28*Math.PI*2, r1=92, r2=128+((i%2)*26);
    g.strokeStyle=i%2?'#b8860b':'#f5cf5e'; g.lineWidth=13; g.lineCap='round';
    g.beginPath(); g.moveTo(Math.cos(a)*r1,Math.sin(a)*r1);
    g.lineTo(Math.cos(a)*r2,Math.sin(a)*r2); g.stroke();
  }
  const grad=g.createRadialGradient(-24,-30,10,0,0,105);
  grad.addColorStop(0,'#ffe9a8'); grad.addColorStop(0.65,'#e9b93c'); grad.addColorStop(1,'#a87c14');
  g.fillStyle=grad; g.beginPath(); g.arc(0,0,98,0,7); g.fill();
  g.fillStyle='#8a6408';
  g.beginPath(); g.ellipse(0,34,44,34,0,0,7); g.fill();      // muzzle shadow
  g.fillStyle='#5e4306';
  g.beginPath(); g.moveTo(-17,14); g.lineTo(17,14); g.lineTo(0,36); g.closePath(); g.fill(); // nose
  g.strokeStyle='#5e4306'; g.lineWidth=6;
  g.beginPath(); g.moveTo(0,36); g.lineTo(0,54);
  g.moveTo(0,54); g.quadraticCurveTo(-22,72,-40,58);
  g.moveTo(0,54); g.quadraticCurveTo(22,72,40,58); g.stroke();
  for(const s of[-1,1]){ // eyes
    g.fillStyle='#3a2a04';
    g.beginPath(); g.ellipse(s*38,-24,13,8,s*0.25,0,7); g.fill();
    g.strokeStyle='#8a6408'; g.lineWidth=7;
    g.beginPath(); g.moveTo(s*56,-48); g.quadraticCurveTo(s*38,-58,s*18,-48); g.stroke();
  }
  g.restore();
  const t=new THREE.CanvasTexture(c); t.anisotropy=8; t.colorSpace=THREE.SRGBColorSpace; return t;
}
function lionPanelTexture(){
  const c=document.createElement('canvas'); c.width=512; c.height=768;
  const g=c.getContext('2d');
  g.fillStyle='#0b0c10'; g.fillRect(0,0,512,768);
  for(let i=0;i<22;i++){
    g.strokeStyle='rgba(212,175,55,0.4)'; g.lineWidth=1+Math.random()*2;
    g.beginPath(); let x=Math.random()*512,y=0; g.moveTo(x,y);
    while(y<768){x+=(Math.random()-0.5)*70;y+=44;g.lineTo(x,y);} g.stroke();
  }
  g.strokeStyle='#d4af37'; g.lineWidth=8; g.strokeRect(12,12,488,744);
  const cx=256,cy=384;
  g.save(); g.translate(cx,cy);
  for(let i=0;i<30;i++){
    const a=i/30*Math.PI*2;
    g.strokeStyle=i%2?'#b8860b':'#f5cf5e'; g.lineWidth=16; g.lineCap='round';
    g.beginPath(); g.moveTo(Math.cos(a)*118,Math.sin(a)*118);
    g.lineTo(Math.cos(a)*(168+(i%2)*34),Math.sin(a)*(168+(i%2)*34)); g.stroke();
  }
  const grad=g.createRadialGradient(-30,-40,12,0,0,135);
  grad.addColorStop(0,'#ffe9a8'); grad.addColorStop(0.65,'#e9b93c'); grad.addColorStop(1,'#a87c14');
  g.fillStyle=grad; g.beginPath(); g.arc(0,0,126,0,7); g.fill();
  g.fillStyle='#5e4306';
  g.beginPath(); g.moveTo(-22,18); g.lineTo(22,18); g.lineTo(0,46); g.closePath(); g.fill();
  g.strokeStyle='#5e4306'; g.lineWidth=8;
  g.beginPath(); g.moveTo(0,46); g.lineTo(0,68);
  g.moveTo(0,68); g.quadraticCurveTo(-28,90,-50,72);
  g.moveTo(0,68); g.quadraticCurveTo(28,90,50,72); g.stroke();
  for(const s of[-1,1]){
    g.fillStyle='#3a2a04';
    g.beginPath(); g.ellipse(s*48,-30,16,10,s*0.25,0,7); g.fill();
  }
  g.restore();
  const t=new THREE.CanvasTexture(c); t.anisotropy=8; t.colorSpace=THREE.SRGBColorSpace; return t;
}

export function createMansion(scene){
  const g=new THREE.Group();
  // Main block: hollow shell so every room is walkable (front faces +z, centre z=-40)
  // Front facade segments with a grand central doorway (x -2.7..2.7)
  box(16.3,15,1.2,cream,-10.85,7.5,-31.2,g);
  box(16.3,15,1.2,cream,10.85,7.5,-31.2,g);
  box(5.4,7.4,1.2,cream,0,11.3,-31.2,g);              // facade above door
  box(38,15,1.2,cream,0,7.5,-48.8,g);                 // back wall
  box(1.2,15,18,cream,-18.4,7.5,-40,g);               // side walls
  box(1.2,15,18,cream,18.4,7.5,-40,g);
  box(37,0.5,17.5,new THREE.MeshStandardMaterial({map:stonePhoto(8,4),roughness:0.22}),0,0.25,-40,g); // marble floor
  box(36,0.4,17,cream2,0,7.2,-40,g);                  // interior ceiling
  // Red carpet hall
  box(4.6,0.08,15,new THREE.MeshStandardMaterial({color:0xa81226,roughness:0.9}),0,0.54,-39,g);
  colliders.push({minX:-19,maxX:-2.7,minZ:-31.9,maxZ:-30.5});
  colliders.push({minX:2.7,maxX:19,minZ:-31.9,maxZ:-30.5});
  colliders.push({minX:-19,maxX:19,minZ:-49.5,maxZ:-48.1});
  colliders.push({minX:-19.1,maxX:-17.7,minZ:-49,maxZ:-31});
  colliders.push({minX:17.7,maxX:19.1,minZ:-49,maxZ:-31});
  // Interior partitions with door gaps: master suite (west), office (east), gold room (back-west), guest (back-east)
  function partition(w,d,x,z){ box(w,6.8,d,cream2,x,3.9,z,g); colliders.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2}); }
  partition(0.5,9.5,-8,-36.2);      // west rooms wall (gap z -41..-48 side via second seg)
  partition(0.5,3.4,-8,-46.6);
  partition(0.5,9.5,8,-36.2);
  partition(0.5,3.4,8,-46.6);
  partition(7.5,0.5,-13.8,-41.5);   // master / gold room divider (gap x -10..-8)
  partition(7.5,0.5,13.8,-41.5);
  // Swinging grand doors
  const doorL=new THREE.Group(), doorR=new THREE.Group();
  doorL.position.set(-2.7,0,-31.2); doorR.position.set(2.7,0,-31.2);
  box(2.7,6.4,0.24,black,1.35,3.7,0,doorL); box(2.7,6.4,0.24,black,-1.35,3.7,0,doorR);
  box(0.18,6.4,0.3,gold,2.55,3.7,0,doorL); box(0.18,6.4,0.3,gold,-2.55,3.7,0,doorR);
  g.add(doorL,doorR);
  // Gold lion statues in hall
  function lionStatue(x,z){
    const s=new THREE.Group(); s.position.set(x,0.5,z);
    box(1.5,0.7,2.4,black,0,0.35,0,s);
    box(0.95,0.95,1.7,gold,0,1.25,-0.1,s);
    const mane=new THREE.Mesh(new THREE.TorusGeometry(0.62,0.3,10,20),gold);
    mane.position.set(0,1.95,0.85); mane.castShadow=true; s.add(mane);
    const head=new THREE.Mesh(new THREE.SphereGeometry(0.52,16,14),gold);
    head.position.set(0,1.95,0.9); head.castShadow=true; s.add(head);
    for(const lx of[-0.35,0.35])for(const lz of[-0.7,0.55])
      box(0.3,0.85,0.3,gold,lx,0.85,lz,s);
    g.add(s); colliders.push({x,z,r:1.35});
  }
  lionStatue(-4.6,-35); lionStatue(4.6,-35); lionStatue(-4.6,-45); lionStatue(4.6,-45);
  // Master suite: royal bed + wardrobe
  const bedMat=new THREE.MeshStandardMaterial({color:0x7a1020,roughness:0.8});
  box(3.6,0.8,5.2,bedMat,-14.5,0.9,-35.5,g);
  box(3.6,1.9,0.4,gold,-14.5,1.6,-38.2,g);
  box(3.3,0.35,2.0,cream,-14.5,1.35,-37.2,g);
  colliders.push({x:-14.5,z:-35.5,r:2.5});
  box(4.6,4.6,1.0,new THREE.MeshStandardMaterial({color:0x4a2f18,roughness:0.55}),-15.8,2.8,-32.6,g); // wardrobe
  box(0.16,4.2,0.12,gold,-15.8,2.8,-32.05,g);
  colliders.push({x:-15.8,z:-32.6,r:1.9});
  // Office: desk, chair, shelves
  box(4.2,0.3,1.9,new THREE.MeshStandardMaterial({color:0x3a2412,roughness:0.5}),14.5,1.5,-34.5,g);
  box(3.8,1.2,1.6,black,14.5,0.85,-34.5,g);
  box(1.1,1.5,1.1,bedMat,14.5,1.1,-36.6,g);
  box(4.8,4.4,0.8,new THREE.MeshStandardMaterial({color:0x4a2f18,roughness:0.55}),15.9,2.7,-32.6,g);
  colliders.push({x:14.5,z:-34.8,r:2.1},{x:15.9,z:-32.6,r:1.8});
  // Gold room: huge gold pile + bars + cash stacks
  const pile=new THREE.Mesh(new THREE.ConeGeometry(3.4,2.6,20),gold);
  pile.position.set(-13.5,1.8,-45.5); pile.castShadow=true; g.add(pile);
  for(let i=0;i<16;i++){
    const bar=box(0.85,0.3,0.42,gold,-16.5+Math.random()*6,0.7+Math.random()*0.5,-48+Math.random()*4.6,g);
    bar.rotation.y=Math.random()*Math.PI;
  }
  colliders.push({x:-13.5,z:-45.5,r:3.2});
  // Guest room: sofa + TV
  box(4.4,1.1,1.6,new THREE.MeshStandardMaterial({color:0x24507a,roughness:0.85}),14.5,1.05,-45.5,g);
  box(4.4,1.2,0.4,new THREE.MeshStandardMaterial({color:0x24507a,roughness:0.85}),14.5,1.8,-46.3,g);
  box(4.6,2.6,0.2,black,14.5,2.9,-48.0,g);
  box(4.2,2.25,0.1,glass,14.5,2.9,-47.85,g);
  colliders.push({x:14.5,z:-45.7,r:2.3});
  // Interior warm lights
  for(const [lx,lz] of [[0,-36],[0,-45],[-13,-36],[13,-36]]){
    const pl=new THREE.PointLight(0xffd9a0,26,24,1.8);
    pl.position.set(lx,6.2,lz); g.add(pl);
  }
  // Pool deck (east side inside perimeter)
  box(13,0.5,9,cream2,27.5,0.25,14,g);
  const pool=new THREE.Mesh(new THREE.BoxGeometry(10.5,0.4,6.4),
    new THREE.MeshStandardMaterial({color:0x22a8dd,transparent:true,opacity:0.88,roughness:0.12}));
  pool.position.set(27.5,0.42,14); g.add(pool);
  box(11.2,0.28,0.5,gold,27.5,0.62,10.6,g); box(11.2,0.28,0.5,gold,27.5,0.62,17.4,g);
  colliders.push({minX:21.5,maxX:33.5,minZ:10.2,maxZ:17.8});
  for(const px of [23,32]){
    const um=new THREE.Mesh(new THREE.ConeGeometry(2.1,0.7,10),bedMat);
    um.position.set(px,3.1,19.6); um.castShadow=true; g.add(um);
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.07,3,6),gold);
    pole.position.set(px,1.6,19.6); g.add(pole);
  }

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
  const sign=new THREE.Mesh(new THREE.BoxGeometry(17,10.6,0.7),
    [black,black,black,black,new THREE.MeshStandardMaterial({map:signTexture(),roughness:0.3}),black]);
  sign.position.set(4.5,12.4,-30.4); sign.castShadow=true; g.add(sign);
  const panel=new THREE.Mesh(new THREE.BoxGeometry(5.6,8.4,0.5),
    [black,black,black,black,new THREE.MeshStandardMaterial({map:lionPanelTexture(),roughness:0.3}),black]);
  panel.position.set(-11.5,8.6,-30.5); panel.castShadow=true; g.add(panel);
  // Arched glass window (east facade, screenshot)
  const arch=new THREE.Group(); arch.position.set(14.8,0,-30.5); g.add(arch);
  box(4.6,7.6,0.3,glass,0,4.4,0,arch);
  const archTop=new THREE.Mesh(new THREE.CylinderGeometry(2.3,2.3,0.3,20,1,false,0,Math.PI),glass);
  archTop.rotation.x=Math.PI/2; archTop.rotation.z=0; archTop.position.set(0,8.2,0); arch.add(archTop);
  box(5.0,0.35,0.45,gold,0,8.25,0,arch);
  box(0.22,7.6,0.4,gold,0,4.4,0.05,arch);

  // Portico: columns, balcony, grand door, steps
  for(const x of [-12,-7.2,-2.4,2.4,7.2,12]){
    const col=new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.65,10.5,12),cream);
    col.position.set(x,5.25,-28.4); col.castShadow=true; g.add(col);
    box(1.5,0.6,1.5,gold,x,10.7,-28.4,g);
  }
  box(28,0.8,4.4,cream2,0,11.2,-29.2,g);          // balcony slab
  box(28,0.35,0.25,gold,0,12.1,-27.2,g);           // balcony rail
  for(let i=0;i<4;i++) box(12-i*1.4,0.32,1.1,cream2,0,0.16+i*0.32,-27.6+i*0.85,g);

  // Windows
  for(const y of [4.2,8.6]) for(const x of [-16,-11,-6,6,11,16]){
    box(2.6,3.2,0.18,glass,x,y,-30.9,g);
    box(2.9,0.24,0.22,gold,x,y+1.7,-30.9,g);
  }
  for(const sx of [-25,25]) for(const y of [3.6,7.4]) for(const dx of [-3.6,0,3.6])
    box(2.2,2.8,0.18,glass,sx+dx,y,-32.4,g);
  colliders.push({minX:-32,maxX:-18.5,minZ:-47.5,maxZ:-32.5});
  colliders.push({minX:18.5,maxX:32,minZ:-47.5,maxZ:-32.5});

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
  const hedgeRing=new THREE.Mesh(new THREE.TorusGeometry(6.6,0.85,10,40),
    new THREE.MeshStandardMaterial({map:hedgePhoto(14,1),roughness:1}));
  hedgeRing.rotation.x=Math.PI/2; hedgeRing.position.set(0,0.72,-8);
  hedgeRing.castShadow=true; hedgeRing.receiveShadow=true; g.add(hedgeRing);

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
    const plaque=new THREE.Mesh(new THREE.BoxGeometry(1.05,1.4,0.14),
      [black,black,black,black,new THREE.MeshStandardMaterial({map:lionPanelTexture(),roughness:0.35}),black]);
    plaque.position.set(x,2.7,28.78); g.add(plaque);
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
      const dd=Math.hypot(playerPos.x-0,playerPos.z+31.2);
      const doorTarget=dd<7?1.85:0;
      doorL.rotation.y+=( -doorTarget-doorL.rotation.y)*0.08;
      doorR.rotation.y+=( doorTarget-doorR.rotation.y)*0.08;
      const d=Math.hypot(playerPos.x-0,playerPos.z-28);
      const target=d<13?1:0;
      openAmount+=(target-openAmount)*0.045;
      gateL.position.x=-openAmount*4.9;
      gateR.position.x=openAmount*4.9;
      return openAmount;
    },
    gateOpen:()=>openAmount,
    wardrobePos:new THREE.Vector3(-15.8,0,-30.6),
    goldRoomPos:new THREE.Vector3(-10.6,0,-44.6),
  };
}
