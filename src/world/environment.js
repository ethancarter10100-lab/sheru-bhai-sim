
import * as THREE from 'three';
import { stonePhoto, grassPhoto, asphaltTex, hedgePhoto } from './textures.js';

const M = {
  sand: new THREE.MeshStandardMaterial({ color: 0xf2d492, roughness: 1 }),
  lawn: new THREE.MeshStandardMaterial({ map: grassPhoto(30,30), roughness: 1 }),
  asphalt: new THREE.MeshStandardMaterial({ map: asphaltTex(), roughness: 0.95 }),
  marble: new THREE.MeshStandardMaterial({ map: stonePhoto(7, 5), roughness: 0.32 }),
  white: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }),
  trunk: new THREE.MeshStandardMaterial({ color: 0x8a6544, roughness: 1 }),
  leaf: new THREE.MeshStandardMaterial({ color: 0x2e9e4f, roughness: 0.9, side: THREE.DoubleSide }),
  gold: new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.8, roughness: 0.3 }),
};
export const colliders = []; // {x,z,r} circles and {minX,maxX,minZ,maxZ} boxes

function flat(geo, mat, x, y, z, ry = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.rotation.x = -Math.PI / 2; m.rotation.z = ry;
  m.position.set(x, y, z); m.receiveShadow = true;
  return m;
}

function palm(x, z, s, lean) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.26 * s, 5.2 * s, 7), M.trunk);
  trunk.position.y = 2.6 * s; trunk.rotation.z = lean; trunk.castShadow = true;
  g.add(trunk);
  const top = new THREE.Group();
  top.position.set(-Math.sin(lean) * 5.2 * s, 5.2 * s, 0);
  for (let i = 0; i < 7; i++) {
    const frond = new THREE.Mesh(new THREE.PlaneGeometry(3.4 * s, 0.55 * s, 4, 1), M.leaf);
    const pos = frond.geometry.attributes.position;
    for (let v = 0; v < pos.count; v++) pos.setZ(v, -Math.pow(Math.abs(pos.getX(v)) / (1.7 * s), 2) * 0.8 * s);
    frond.geometry.computeVertexNormals();
    frond.position.x = 1.5 * s;
    const holder = new THREE.Group();
    holder.rotation.y = (i / 7) * Math.PI * 2;
    holder.rotation.z = 0.5;
    holder.add(frond); top.add(holder);
  }
  const nuts = new THREE.Mesh(new THREE.SphereGeometry(0.32 * s, 8, 8), M.trunk);
  top.add(nuts);
  g.add(top);
  g.position.set(x, 0, z);
  colliders.push({ x, z, r: 0.45 });
  return g;
}

export function createEnvironment(scene) {
  scene.background = new THREE.Color(0x87ceeb);
  scene.fog = new THREE.Fog(0x9fd8f0, 120, 340);
  const sun = new THREE.DirectionalLight(0xfff2d9, 2.7);
  sun.position.set(60, 80, 35); sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 75, bottom: -75, far: 260 });
  const hemi = new THREE.HemisphereLight(0xcfeaff, 0x8a7a5a, 0.95);
  scene.add(sun, hemi);
  // Gradient sky dome + soft clouds (screenshot look)
  const sky = new THREE.Mesh(new THREE.SphereGeometry(640, 24, 14),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color(0x2f7fd0) }, mid: { value: new THREE.Color(0x87c5ee) }, bot: { value: new THREE.Color(0xe8f4fc) } },
      vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: 'varying vec3 vP; uniform vec3 top; uniform vec3 mid; uniform vec3 bot;' +
        'void main(){ float h=normalize(vP).y; vec3 c=h>0.25?mix(mid,top,smoothstep(0.25,0.85,h)):mix(bot,mid,smoothstep(-0.05,0.25,h)); gl_FragColor=vec4(c,1.0); }',
    }));
  scene.add(sky);
  const cloudCanvas = document.createElement('canvas'); cloudCanvas.width = 256; cloudCanvas.height = 128;
  {
    const g = cloudCanvas.getContext('2d');
    for (let i = 0; i < 42; i++) {
      const x = 30 + Math.random() * 196, y = 44 + Math.random() * 44, r = 16 + Math.random() * 30;
      const grad = g.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, 'rgba(255,255,255,0.85)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grad; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
  }
  const cloudTex = new THREE.CanvasTexture(cloudCanvas);
  const clouds = new THREE.Group();
  for (let i = 0; i < 26; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.75, depthWrite: false, fog: false }));
    const a = Math.random() * Math.PI * 2, r = 240 + Math.random() * 260;
    sp.position.set(Math.cos(a) * r, 95 + Math.random() * 90, Math.sin(a) * r);
    sp.scale.set(120 + Math.random() * 130, 34 + Math.random() * 30, 1);
    clouds.add(sp);
  }
  scene.add(clouds);

  // Ocean
  const oceanMat = new THREE.MeshStandardMaterial({ color: 0x1493c9, roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.94 });
  const ocean = flat(new THREE.CircleGeometry(420, 48), oceanMat, 0, -0.55, 0);
  scene.add(ocean);

  // Island: golden beach ring + green lawn
  scene.add(flat(new THREE.CircleGeometry(98, 56), M.sand, 0, -0.12, 0));
  scene.add(flat(new THREE.CircleGeometry(88, 56), M.lawn, 0, 0, 0));

  // Roads: main drive gate -> beach, ring around fountain, side roads
  scene.add(flat(new THREE.PlaneGeometry(10, 62), M.asphalt, 0, 0.03, 58));
  scene.add(flat(new THREE.RingGeometry(9, 14.5, 40), M.asphalt, 0, 0.03, -8));
  scene.add(flat(new THREE.PlaneGeometry(72, 8), M.asphalt, 0, 0.025, 24));
  for (let z = 30; z < 86; z += 6) scene.add(flat(new THREE.PlaneGeometry(0.35, 2.6), M.white, 0, 0.05, z));
  for (let x = -32; x <= 32; x += 6) if (Math.abs(x) > 6) scene.add(flat(new THREE.PlaneGeometry(2.6, 0.35), M.white, x, 0.045, 24));

  // Stone-tile courtyard + driveway (screenshot look)
  scene.add(flat(new THREE.PlaneGeometry(46, 30), M.marble, 0, 0.04, -14));
  const drive = flat(new THREE.PlaneGeometry(13, 30),
    new THREE.MeshStandardMaterial({ map: stonePhoto(2.2, 5), roughness: 0.35 }), 0, 0.045, 13);
  scene.add(drive);
  // Trimmed hedges flanking driveway + lawn edges
  const hedgeMat = new THREE.MeshStandardMaterial({ map: hedgePhoto(7, 1), roughness: 1 });
  function hedge(w, d, x, z) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 1.15, d), hedgeMat);
    m.position.set(x, 0.58, z); m.castShadow = true; m.receiveShadow = true;
    scene.add(m);
  }
  hedge(1.4, 26, -8.2, 13); hedge(1.4, 26, 8.2, 13);
  hedge(24, 1.4, -20, 25.5); hedge(24, 1.4, 20, 25.5);
  hedge(1.4, 18, -24.5, -12); hedge(1.4, 18, 24.5, -12);
  scene.add(flat(new THREE.RingGeometry(5.6, 6.4, 36), M.gold, 0, 0.055, -8));

  // Palm trees: beach ring + mansion grounds
  const palms = new THREE.Group();
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2 + 0.15;
    const r = 82 + (i % 3) * 3;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.abs(x) < 9 && z > 40) continue; // keep road clear
    palms.add(palm(x, z, 0.9 + (i % 4) * 0.14, 0.12 + (i % 3) * 0.05));
  }
  [[-28,-2],[28,-2],[-28,16],[28,16],[-20,34],[20,34],[-42,48],[42,48],[-14,72],[14,72]]
    .forEach(([x,z],i)=>palms.add(palm(x,z,1.05,0.1+(i%3)*0.06)));
  scene.add(palms);

  // Flower beds + gold lamp posts along drive
  const flowerMats = [0xff4d7a,0xffd23f,0xffffff].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:0.8}));
  for (let i = 0; i < 42; i++) {
    const side = i % 2 ? 1 : -1;
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.22, 7, 7), flowerMats[i % 3]);
    f.position.set(side * (7.5 + (i % 5) * 0.7), 0.25, 30 + Math.floor(i / 2) * 2.6);
    scene.add(f);
  }
  for (let z = 34; z <= 82; z += 16) for (const side of [-1, 1]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 4.4, 8), M.gold);
    pole.position.set(side * 6.2, 2.2, z); pole.castShadow = true;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffdf8a, emissiveIntensity: 0.7 }));
    bulb.position.set(side * 6.2, 4.6, z);
    scene.add(pole, bulb);
  }
  return { ocean, sun, hemi };
}
