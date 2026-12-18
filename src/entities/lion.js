
import * as THREE from 'three';
import { furTex, suitFabric } from '../world/textures.js';

const whiteFur = new THREE.MeshStandardMaterial({ map: furTex('#f1e7d2', '#c3a97e'), roughness: 0.95 });
const maneMat  = new THREE.MeshStandardMaterial({ map: furTex('#e3d0aa', '#a98a5c'), roughness: 1 });
const maneDark = new THREE.MeshStandardMaterial({ map: furTex('#cbb083', '#8f7146'), roughness: 1 });
const suitBase = new THREE.MeshStandardMaterial({ map: suitFabric(), color: 0xe9dcbe, roughness: 0.66 });
const gold     = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.85, roughness: 0.28 });
const black    = new THREE.MeshStandardMaterial({ color: 0x17181d, roughness: 0.45 });
const pink     = new THREE.MeshStandardMaterial({ color: 0xd98a94, roughness: 0.7 });

function mesh(geo, mat, x, y, z, parent) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.castShadow = true;
  parent.add(m); return m;
}
function lionHead(scale) {
  const head = new THREE.Group();
  const S = scale;
  // Big layered mane: elongated fur tufts in 3 rings (screenshot look)
  const rings = [
    { n: 18, r: 0.52, len: 0.95, rad: 0.20, z: -0.22, mat: maneDark },
    { n: 16, r: 0.47, len: 0.85, rad: 0.19, z: -0.10, mat: maneMat },
    { n: 13, r: 0.40, len: 0.68, rad: 0.17, z: 0.02, mat: maneMat },
  ];
  for (const ring of rings) {
    for (let i = 0; i < ring.n; i++) {
      const a = (i / ring.n) * Math.PI * 2 + ring.r;
      // longer at bottom (chest mane), shorter on top
      const down = Math.max(0, -Math.sin(a));
      const len = ring.len * (0.82 + down * 0.55) * S;
      const tuft = mesh(new THREE.SphereGeometry(ring.rad * S, 10, 12), ring.mat,
        Math.cos(a) * ring.r * S, Math.sin(a) * ring.r * S - down * 0.10 * S, ring.z * S, head);
      tuft.rotation.z = a - Math.PI / 2; // long axis radial, soft fur clump
      tuft.scale.set(0.85, len / (ring.rad * S) * 0.62, 0.72);
    }
  }
  // Skull: narrower, longer face
  const skull = mesh(new THREE.SphereGeometry(0.42 * S, 24, 20), whiteFur, 0, 0.02 * S, 0.05 * S, head);
  skull.scale.set(0.88, 1.02, 0.95);
  // Cheek fur
  for (const s of [-1, 1]) {
    const cheek = mesh(new THREE.ConeGeometry(0.20 * S, 0.62 * S, 8), maneMat, s * 0.34 * S, -0.30 * S, 0.10 * S, head);
    cheek.rotation.z = Math.PI + s * 0.35;
  }
  // Muzzle: boxy, lighter, with chin
  const muzzle = mesh(new THREE.SphereGeometry(0.26 * S, 18, 14),
    new THREE.MeshStandardMaterial({ map: furTex('#f7efdd', '#d3ba8f'), roughness: 0.95 }),
    0, -0.20 * S, 0.34 * S, head);
  muzzle.scale.set(1.12, 0.78, 0.95);
  const chin = mesh(new THREE.SphereGeometry(0.15 * S, 12, 10), whiteFur, 0, -0.38 * S, 0.30 * S, head);
  chin.scale.set(1.1, 0.7, 0.9);
  // Nose: dark triangular + philtrum + mouth line
  const noseMat = new THREE.MeshStandardMaterial({ color: 0x4a3436, roughness: 0.55 });
  const nose = mesh(new THREE.ConeGeometry(0.115 * S, 0.13 * S, 4), noseMat, 0, -0.10 * S, 0.56 * S, head);
  nose.rotation.x = Math.PI / 2 + 0.5; nose.rotation.y = Math.PI / 4; nose.scale.set(1.25, 1, 0.8);
  const mouthMat = new THREE.MeshStandardMaterial({ color: 0x6b4a3a, roughness: 0.8 });
  mesh(new THREE.BoxGeometry(0.022 * S, 0.11 * S, 0.02 * S), mouthMat, 0, -0.24 * S, 0.555 * S, head);
  for (const s of [-1, 1]) {
    const lip = mesh(new THREE.BoxGeometry(0.13 * S, 0.022 * S, 0.02 * S), mouthMat, s * 0.065 * S, -0.30 * S, 0.545 * S, head);
    lip.rotation.z = -s * 0.28;
  }
  // Eyes: amber iris, black pupil, brow ridge
  for (const s of [-1, 1]) {
    const brow = mesh(new THREE.SphereGeometry(0.13 * S, 12, 10), whiteFur, s * 0.185 * S, 0.20 * S, 0.34 * S, head);
    brow.scale.set(1.25, 0.55, 0.8);
    mesh(new THREE.SphereGeometry(0.062 * S, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0xc47b1e, roughness: 0.25, emissive: 0x5a3405, emissiveIntensity: 0.7 }),
      s * 0.185 * S, 0.13 * S, 0.415 * S, head);
    mesh(new THREE.SphereGeometry(0.032 * S, 10, 10), black, s * 0.185 * S, 0.13 * S, 0.465 * S, head);
    mesh(new THREE.SphereGeometry(0.013 * S, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff }), s * 0.205 * S, 0.16 * S, 0.49 * S, head);
    // ears tucked in mane
    const ear = mesh(new THREE.SphereGeometry(0.13 * S, 12, 10), maneMat, s * 0.34 * S, 0.40 * S, -0.04 * S, head);
    ear.scale.set(1, 1, 0.5);
  }
  return head;
}

// Realistic humanoid white lion in a white-and-gold royal suit.
export function createSheruBhai() {
  const suitMat = suitBase.clone();
  const g = new THREE.Group();
  const body = new THREE.Group(); g.add(body);

  // Legs (pivot at hip) with gold-trim trousers + black shoes
  function leg(side) {
    const hip = new THREE.Group(); hip.position.set(side * 0.22, 1.02, 0);
    mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.92, 10), suitMat, 0, -0.46, 0, hip);
    mesh(new THREE.TorusGeometry(0.15, 0.035, 8, 16), gold, 0, -0.86, 0, hip).rotation.x = Math.PI / 2;
    const shoe = mesh(new THREE.BoxGeometry(0.26, 0.16, 0.48), black, 0, -0.96, 0.10, hip);
    shoe.geometry.translate(0, 0, 0);
    body.add(hip); return hip;
  }
  // Arms (pivot at shoulder), suit sleeves, white paws
  function arm(side) {
    const sh = new THREE.Group(); sh.position.set(side * 0.58, 1.92, 0);
    mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.82, 10), suitMat, side * 0.06, -0.40, 0, sh);
    mesh(new THREE.TorusGeometry(0.13, 0.035, 8, 16), gold, side * 0.08, -0.76, 0, sh).rotation.x = Math.PI / 2;
    const paw = mesh(new THREE.SphereGeometry(0.16, 14, 12), whiteFur, side * 0.09, -0.94, 0.02, sh);
    paw.scale.set(0.9, 1.25, 0.95);
    for (let f = 0; f < 4; f++) {
      const finger = mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.20, 7), whiteFur,
        side * 0.09 + (f - 1.5) * 0.065, -1.16, 0.05, sh);
      finger.rotation.x = 0.18;
    }
    // gold bracelet / watch
    mesh(new THREE.TorusGeometry(0.125, 0.04, 8, 18), gold, side * 0.085, -0.82, 0.01, sh).rotation.x = Math.PI / 2;
    sh.rotation.z = side * 0.14;
    body.add(sh); return sh;
  }
  const legL = leg(-1), legR = leg(1), armL = arm(-1), armR = arm(1);

  // Torso: royal suit jacket, gold embroidery trim, buttons, belt
  const torso = mesh(new THREE.CylinderGeometry(0.50, 0.42, 1.05, 16), suitMat, 0, 1.55, 0, body);
  torso.scale.z = 0.78;
  mesh(new THREE.TorusGeometry(0.44, 0.05, 8, 24), gold, 0, 1.06, 0, body).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { // embroidered lapels
    const lapel = mesh(new THREE.BoxGeometry(0.16, 0.72, 0.06), gold, s * 0.20, 1.78, 0.38, body);
    lapel.rotation.z = -s * 0.28;
  }
  for (let i = 0; i < 3; i++) mesh(new THREE.SphereGeometry(0.055, 10, 10), gold, 0, 1.62 - i * 0.24, 0.42, body);
  // Jacket skirt + embroidered pocket flaps + waistcoat V
  const skirt = mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.42, 16, 1, true), suitMat, 0, 1.02, 0, body);
  skirt.scale.z = 0.8;
  for (const s of [-1, 1]) {
    const pocket = mesh(new THREE.BoxGeometry(0.24, 0.13, 0.05), gold, s * 0.30, 1.22, 0.36, body);
    pocket.rotation.y = s * 0.35;
  }
  const vest = mesh(new THREE.ConeGeometry(0.20, 0.62, 4), gold, 0, 1.78, 0.40, body);
  vest.rotation.x = Math.PI; vest.rotation.y = Math.PI / 4; vest.scale.z = 0.35;
  // Gold chain + lion pendant
  // Chunky gold chain: individual links + lion pendant
  for (let i = 0; i < 15; i++) {
    const a = (i / 14 - 0.5) * 2.15;
    const link = mesh(new THREE.TorusGeometry(0.052, 0.020, 7, 14), gold,
      Math.sin(a) * 0.36, 2.06 - Math.cos(a) * 0.30 + 0.06, 0.30 + Math.cos(a) * 0.10, body);
    link.rotation.y = a; link.rotation.x = 0.5;
  }
  const pendant = mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.055, 20), gold, 0, 1.70, 0.47, body);
  pendant.rotation.x = Math.PI / 2;
  const pMane = mesh(new THREE.TorusGeometry(0.085, 0.035, 8, 18), gold, 0, 1.70, 0.51, body);
  mesh(new THREE.SphereGeometry(0.062, 12, 10), gold, 0, 1.70, 0.52, body);

  // Tail with gold ring
  const tail = new THREE.Group(); tail.position.set(0, 1.15, -0.36); body.add(tail);
  const tailMesh = mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.95, 8), whiteFur, 0, -0.3, -0.28, tail);
  tailMesh.rotation.x = 0.7;
  mesh(new THREE.SphereGeometry(0.14, 10, 10), maneMat, 0, -0.62, -0.62, tail);

  const head = lionHead(1);
  head.position.set(0, 2.52, 0); body.add(head);
  // Small gold crown
  const crown = new THREE.Group(); crown.position.set(0, 3.06, 0); body.add(crown);
  mesh(new THREE.CylinderGeometry(0.30, 0.34, 0.22, 14, 1, true), gold, 0, 0, 0, crown);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    mesh(new THREE.ConeGeometry(0.09, 0.26, 6), gold, Math.cos(a) * 0.30, 0.22, Math.sin(a) * 0.30, crown);
  }

  // Gold sunglasses (toggle) + red cape for armor mode (hidden by default)
  const shades = new THREE.Group(); shades.position.set(0, 2.65, 0.44); shades.visible = false; body.add(shades);
  for (const s of [-1, 1]) {
    const lens = mesh(new THREE.BoxGeometry(0.30, 0.20, 0.06), black, s * 0.19, 0, 0, shades);
    lens.rotation.y = -s * 0.18;
  }
  mesh(new THREE.BoxGeometry(0.72, 0.06, 0.06), gold, 0, 0.10, 0, shades);
  const cape = mesh(new THREE.PlaneGeometry(1.15, 1.9, 6, 6),
    new THREE.MeshStandardMaterial({ color: 0xb3122e, roughness: 0.7, side: THREE.DoubleSide }), 0, 1.45, -0.52, body);
  cape.rotation.x = 0.22; cape.visible = false;
  let walkPhase = 0, punchT = 1;
  return {
    group: g,
    punch() { punchT = 0; },
    setOutfit(name) {
      if (name === 'black') { suitMat.color.set(0x1b1c22); cape.visible = false; }
      else if (name === 'armor') { suitMat.color.set(0xa81226); cape.visible = true; }
      else { suitMat.color.set(0xfbf7ee); cape.visible = false; }
    },
    setCrown(v) { crown.visible = v; },
    setShades(v) { shades.visible = v; },
    update(dt, speed, t) {
      walkPhase += dt * (2 + speed * 1.55);
      const swing = Math.min(speed / 5, 1) * 0.75;
      legL.rotation.x = Math.sin(walkPhase) * swing;
      legR.rotation.x = -Math.sin(walkPhase) * swing;
      armL.rotation.x = -Math.sin(walkPhase) * swing * 0.85;
      if (punchT < 1) {
        punchT = Math.min(1, punchT + dt * 3.2);
        armR.rotation.x = -Math.sin(punchT * Math.PI) * 1.85; // punch forward
      } else armR.rotation.x = Math.sin(walkPhase) * swing * 0.85;
      body.position.y = Math.abs(Math.sin(walkPhase)) * swing * 0.09 + Math.sin(t * 2) * 0.015;
      tail.rotation.y = Math.sin(t * 2.4) * 0.35;
      if (cape.visible) cape.rotation.x = 0.22 + Math.sin(t * 5) * 0.09 + Math.min(speed, 10) * 0.045;
      head.rotation.y = Math.sin(t * 0.7) * 0.06;
    },
  };
}

// Small white lion cub companion (quadruped).
export function createCub() {
  const g = new THREE.Group();
  const body = mesh(new THREE.SphereGeometry(0.42, 16, 14), whiteFur, 0, 0.52, 0, g);
  body.scale.set(0.85, 0.8, 1.25);
  const head = lionHead(0.62);
  head.position.set(0, 0.82, 0.52); g.add(head);
  const legs = [];
  for (const [x, z] of [[-0.2, 0.32], [0.2, 0.32], [-0.2, -0.34], [0.2, -0.34]]) {
    const hip = new THREE.Group(); hip.position.set(x, 0.42, z);
    mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.42, 8), whiteFur, 0, -0.21, 0, hip);
    g.add(hip); legs.push(hip);
  }
  const tail = mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.55, 8), whiteFur, 0, 0.72, -0.62, g);
  tail.rotation.x = -0.8;
  mesh(new THREE.SphereGeometry(0.10, 10, 10), maneMat, 0, 0.92, -0.82, g);
  // Tiny gold collar
  mesh(new THREE.TorusGeometry(0.30, 0.045, 8, 20), gold, 0, 0.72, 0.40, g).rotation.x = 1.25;
  let phase = 0;
  return {
    group: g,
    update(dt, speed, t) {
      phase += dt * (3 + speed * 2.2);
      const s = Math.min(speed / 4, 1) * 0.7;
      legs[0].rotation.x = Math.sin(phase) * s; legs[3].rotation.x = Math.sin(phase) * s;
      legs[1].rotation.x = -Math.sin(phase) * s; legs[2].rotation.x = -Math.sin(phase) * s;
      g.position.y = Math.abs(Math.sin(phase)) * s * 0.07;
      head.rotation.z = Math.sin(t * 1.8) * 0.07;
    },
  };
}


// Black panther bodyguard: black suit, dark fur, sunglasses.
export function createBodyguard() {
  const g = new THREE.Group();
  const fur = new THREE.MeshStandardMaterial({ color: 0x23242c, roughness: 0.9 });
  const suit = new THREE.MeshStandardMaterial({ color: 0x101116, roughness: 0.6 });
  function limb(x, y, mat, len) {
    const hip = new THREE.Group(); hip.position.set(x, y, 0);
    mesh(new THREE.CylinderGeometry(0.15, 0.12, len, 9), mat, 0, -len / 2, 0, hip);
    g.add(hip); return hip;
  }
  const legL = limb(-0.2, 1.0, suit, 0.95), legR = limb(0.2, 1.0, suit, 0.95);
  const armL = limb(-0.56, 1.9, suit, 0.85), armR = limb(0.56, 1.9, suit, 0.85);
  armL.rotation.z = -0.13; armR.rotation.z = 0.13;
  const torso = mesh(new THREE.CylinderGeometry(0.48, 0.4, 1.05, 14), suit, 0, 1.52, 0, g);
  torso.scale.z = 0.78;
  mesh(new THREE.BoxGeometry(0.2, 0.8, 0.06), whiteFur, 0, 1.66, 0.38, g); // shirt
  mesh(new THREE.BoxGeometry(0.11, 0.62, 0.07), black, 0, 1.6, 0.42, g);   // tie
  mesh(new THREE.SphereGeometry(0.42, 18, 16), fur, 0, 2.48, 0, g);        // head
  const muzzle = mesh(new THREE.SphereGeometry(0.24, 12, 10), fur, 0, 2.34, 0.32, g);
  muzzle.scale.set(1.1, 0.8, 0.9);
  for (const s of [-1, 1]) {
    const ear = mesh(new THREE.ConeGeometry(0.13, 0.26, 8), fur, s * 0.28, 2.88, 0, g);
    ear.rotation.z = -s * 0.2;
    mesh(new THREE.BoxGeometry(0.28, 0.18, 0.06), black, s * 0.17, 2.58, 0.38, g); // shades
  }
  mesh(new THREE.BoxGeometry(0.66, 0.05, 0.05), gold, 0, 2.68, 0.38, g);
  let phase = 0;
  return {
    group: g,
    update(dt, speed) {
      phase += dt * (2 + speed * 1.6);
      const s = Math.min(speed / 5, 1) * 0.7;
      legL.rotation.x = Math.sin(phase) * s; legR.rotation.x = -Math.sin(phase) * s;
      armL.rotation.x = -Math.sin(phase) * s * 0.8; armR.rotation.x = Math.sin(phase) * s * 0.8;
    },
  };
}
