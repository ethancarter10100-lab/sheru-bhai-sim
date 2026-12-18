
import * as THREE from 'three';
import './style.css';
import { createEnvironment, colliders } from './world/environment.js';
import { createMansion } from './world/mansion.js';
import { createSheruBhai, createCub } from './entities/lion.js';
import { createHUD } from './ui/hud.js';

const canvas = document.getElementById('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 700);
const { ocean } = createEnvironment(scene);
const mansion = createMansion(scene);

const player = createSheruBhai();
player.group.position.set(0, 0, 16);
player.group.rotation.y = Math.PI; // face mansion (-z)
scene.add(player.group);
const cub = createCub();
cub.group.position.set(3.2, 0, 6);
scene.add(cub.group);

// ---- Money rain (pooled banknotes) ----
function banknoteTexture() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#7fc97f'; g.fillRect(0, 0, 128, 64);
  g.strokeStyle = '#1e6b2e'; g.lineWidth = 5; g.strokeRect(4, 4, 120, 56);
  g.fillStyle = '#14532d'; g.font = '900 34px Georgia, serif';
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$100', 64, 34);
  return new THREE.CanvasTexture(c);
}
const noteGeo = new THREE.PlaneGeometry(0.62, 0.31);
const noteMat = new THREE.MeshBasicMaterial({ map: banknoteTexture(), side: THREE.DoubleSide });
const notes = [];
for (let i = 0; i < 130; i++) {
  const m = new THREE.Mesh(noteGeo, noteMat);
  m.visible = false; scene.add(m);
  notes.push({ m, vel: new THREE.Vector3(), spin: new THREE.Vector3(), life: 0 });
}
function moneyRain() {
  let spawned = 0;
  for (const n of notes) {
    if (n.life > 0) continue;
    const p = player.group.position;
    n.m.position.set(p.x + (Math.random() - 0.5) * 3, p.y + 4.2 + Math.random() * 2.4, p.z + (Math.random() - 0.5) * 3);
    n.vel.set((Math.random() - 0.5) * 3.4, 2.6 + Math.random() * 2.6, (Math.random() - 0.5) * 3.4);
    n.spin.set(Math.random() * 9 - 4.5, Math.random() * 9 - 4.5, Math.random() * 9 - 4.5);
    n.life = 2.6 + Math.random() * 1.2;
    n.m.visible = true;
    if (++spawned >= 70) break;
  }
}

// ---- State & input ----
const state = {
  velY: 0, grounded: true, heading: Math.PI,
  health: 100, stamina: 100, speed: 0,
  camYaw: 0, camPitch: 0.34, camDist: 10.5,
};
const keys = {};
let jumpQueued = false;
const hud = createHUD({
  jump: () => { jumpQueued = true; },
  punch: () => player.punch(),
  moneyRain,
});
window.addEventListener('keydown', e => {
  keys[e.code] = true;
  if (e.code === 'Space') { jumpQueued = true; e.preventDefault(); }
  if (e.code === 'KeyF') player.punch();
  if (e.code === 'KeyR') moneyRain();
});
window.addEventListener('keyup', e => { keys[e.code] = false; });

// Camera drag: right half of screen (touch) or mouse drag anywhere on canvas
let dragId = null, lastX = 0, lastY = 0;
canvas.addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch' && e.clientX < window.innerWidth * 0.42) return;
  dragId = e.pointerId; lastX = e.clientX; lastY = e.clientY;
  canvas.setPointerCapture(dragId);
});
canvas.addEventListener('pointermove', e => {
  if (e.pointerId !== dragId) return;
  state.camYaw -= (e.clientX - lastX) * 0.0052;
  state.camPitch = THREE.MathUtils.clamp(state.camPitch + (e.clientY - lastY) * 0.004, 0.06, 1.15);
  lastX = e.clientX; lastY = e.clientY;
});
const dragEnd = e => { if (e.pointerId === dragId) dragId = null; };
canvas.addEventListener('pointerup', dragEnd);
canvas.addEventListener('pointercancel', dragEnd);
canvas.addEventListener('wheel', e => {
  state.camDist = THREE.MathUtils.clamp(state.camDist + e.deltaY * 0.01, 6, 17);
}, { passive: true });
document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });

function resize() {
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', resize);
resize();

function collide(pos, radius) {
  for (const c of colliders) {
    if (c.r !== undefined) {
      const dx = pos.x - c.x, dz = pos.z - c.z, d = Math.hypot(dx, dz), min = c.r + radius;
      if (d > 0.001 && d < min) { pos.x = c.x + dx / d * min; pos.z = c.z + dz / d * min; }
    } else {
      const nx = THREE.MathUtils.clamp(pos.x, c.minX, c.maxX);
      const nz = THREE.MathUtils.clamp(pos.z, c.minZ, c.maxZ);
      const dx = pos.x - nx, dz = pos.z - nz, d = Math.hypot(dx, dz);
      if (d < radius) {
        if (d > 0.001) { pos.x = nx + dx / d * radius; pos.z = nz + dz / d * radius; }
        else pos.z = c.maxZ + radius;
      }
    }
  }
  // Gate panels block when closed
  if (mansion.gateOpen() < 0.75 && Math.abs(pos.x) < 5.4 && Math.abs(pos.z - 28) < radius + 0.25) {
    pos.z = pos.z < 28 ? 28 - radius - 0.25 : 28 + radius + 0.25;
  }
  // Stay on island
  const d = Math.hypot(pos.x, pos.z);
  if (d > 90) { pos.x *= 90 / d; pos.z *= 90 / d; }
}

const clock = new THREE.Clock();
const camTarget = new THREE.Vector3();
let mapTimer = 0;

renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  const pos = player.group.position;

  // Movement input (keyboard + joystick), camera-relative
  let ix = hud.input.joyX, iz = hud.input.joyY;
  if (keys.KeyW || keys.ArrowUp) iz -= 1;
  if (keys.KeyS || keys.ArrowDown) iz += 1;
  if (keys.KeyA || keys.ArrowLeft) ix -= 1;
  if (keys.KeyD || keys.ArrowRight) ix += 1;
  const len = Math.hypot(ix, iz);
  const mag = Math.min(len, 1);
  if (len > 0.0001) { ix /= len; iz /= len; }
  const wantSprint = (keys.ShiftLeft || keys.ShiftRight || hud.input.sprint) && len > 0.1 && state.stamina > 1;
  const maxSpeed = wantSprint ? 10.5 : 5.6;
  if (wantSprint) state.stamina = Math.max(0, state.stamina - dt * 26);
  else state.stamina = Math.min(100, state.stamina + dt * 17);
  state.health = Math.min(100, state.health + dt * 1.2);

  // Camera forward on ground: camYaw 0 = camera south of player, looking -z (to mansion)
  const sin = Math.sin(state.camYaw), cos = Math.cos(state.camYaw);
  // forward (away from camera) = (-sin,-cos); right = (cos,-sin)
  // joystick up / W gives iz=-1, so move = ix*right - iz*forward
  const moveX = (ix * cos + iz * sin) * maxSpeed * mag;
  const moveZ = (-ix * sin + iz * cos) * maxSpeed * mag;
  state.speed = Math.hypot(moveX, moveZ);
  pos.x += moveX * dt;
  pos.z += moveZ * dt;
  if (len > 0.08) {
    const targetHeading = Math.atan2(moveX, moveZ);
    let diff = targetHeading - state.heading;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    state.heading += diff * Math.min(1, dt * 11);
  }
  player.group.rotation.y = state.heading;

  // Jump + gravity
  if (jumpQueued && state.grounded) { state.velY = 7.6; state.grounded = false; }
  jumpQueued = false;
  if (!state.grounded) {
    state.velY -= 21 * dt;
    pos.y += state.velY * dt;
    if (pos.y <= 0) { pos.y = 0; state.velY = 0; state.grounded = true; }
  }
  collide(pos, 0.55);
  player.update(dt, state.grounded ? state.speed : state.speed * 0.4, t);

  // Cub follows at a gentle distance
  const cp = cub.group.position;
  const dx = pos.x - cp.x, dz = pos.z - cp.z, dist = Math.hypot(dx, dz);
  let cubSpeed = 0;
  if (dist > 4.2) {
    cubSpeed = Math.min(7.5, (dist - 3.4) * 2.2);
    cp.x += dx / dist * cubSpeed * dt;
    cp.z += dz / dist * cubSpeed * dt;
    cub.group.rotation.y = Math.atan2(dx, dz);
  }
  collide(cp, 0.4);
  cub.update(dt, cubSpeed, t);

  // World life
  mansion.update(t, pos);
  ocean.position.y = -0.55 + Math.sin(t * 0.7) * 0.07;
  for (const n of notes) {
    if (n.life <= 0) continue;
    n.life -= dt;
    n.vel.y -= 5.2 * dt;
    n.vel.x += Math.sin(t * 7 + n.spin.x * 10) * dt * 2.2; // flutter
    n.m.position.addScaledVector(n.vel, dt);
    n.m.rotation.x += n.spin.x * dt; n.m.rotation.y += n.spin.y * dt; n.m.rotation.z += n.spin.z * dt;
    if (n.m.position.y < 0.06) { n.m.position.y = 0.06; n.vel.set(0, 0, 0); n.spin.multiplyScalar(0.8); }
    if (n.life <= 0) n.m.visible = false;
  }

  // Smooth third-person camera
  camTarget.set(
    pos.x + Math.sin(state.camYaw) * Math.cos(state.camPitch) * state.camDist,
    pos.y + 2.1 + Math.sin(state.camPitch) * state.camDist,
    pos.z + Math.cos(state.camYaw) * Math.cos(state.camPitch) * state.camDist
  );
  camera.position.lerp(camTarget, Math.min(1, dt * 7));
  if (camera.position.y < 0.7) camera.position.y = 0.7;
  camera.lookAt(pos.x, pos.y + 2.0, pos.z);

  hud.setBars(state.health, state.stamina);
  mapTimer -= dt;
  if (mapTimer <= 0) { mapTimer = 0.08; hud.drawMinimap(pos, state.heading, cp); }

  renderer.render(scene, camera);
});
