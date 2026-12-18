import * as THREE from 'three';
import './style.css';
import { createEnvironment, colliders } from './world/environment.js';
import { createMansion } from './world/mansion.js';
import { createLandmarks } from './world/landmarks.js';
import { createSheruBhai, createCub, createBodyguard } from './entities/lion.js';
import { createVehicle } from './vehicles/vehicles.js';
import { createHUD } from './ui/hud.js';
import { sfxCash, sfxCoin, sfxGate, setEngine, startAmbience } from './audio/sfx.js';

const loadBar = document.getElementById('loading-bar');
const setLoad = p => { if (loadBar) loadBar.style.width = p + '%'; };
setLoad(25);

const canvas = document.getElementById('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 700);
const { ocean, sun, hemi } = createEnvironment(scene);
const mansion = createMansion(scene);
const landmarks = createLandmarks(scene);
setLoad(55);

const player = createSheruBhai();
player.group.position.set(0, 0, 10);
player.group.rotation.y = Math.PI;
scene.add(player.group);
const cub = createCub();
cub.group.position.set(3.2, 0, 4);
scene.add(cub.group);
const guards = [createBodyguard(), createBodyguard()];
guards[0].group.position.set(-3.4, 0, 24.5);
guards[1].group.position.set(3.4, 0, 24.5);
guards.forEach(g => { g.group.rotation.y = 0; scene.add(g.group); });

// Save state
let save = { fortune: 10000000, outfit: 'white', crown: true, shades: false };
try { save = Object.assign(save, JSON.parse(localStorage.getItem('sheru-bhai-save') || '{}')); } catch (e) {}
function persist() { try { localStorage.setItem('sheru-bhai-save', JSON.stringify(save)); } catch (e) {} }
player.setOutfit(save.outfit); player.setCrown(save.crown); player.setShades(save.shades);

// Vehicles in the driveway
const vehicles = [];
function addVehicle(type, x, z, heading) {
  const v = createVehicle(type);
  v.group.position.set(x, 0, z);
  v.group.rotation.y = heading;
  v.heading = heading; v.speed = 0; v.vy = 0;
  scene.add(v.group); vehicles.push(v);
  return v;
}
addVehicle('supercar', -9, 13, 0);
addVehicle('suv', 9, 13, 0);
addVehicle('bike', 4.6, 19.5, 0.35);

// Gold coins to collect
const coinGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.1, 18);
const coinMat = new THREE.MeshStandardMaterial({ color: 0xffd23f, metalness: 0.9, roughness: 0.25, emissive: 0x8a6408, emissiveIntensity: 0.5 });
const coins = [];
for (let i = 0; i < 36; i++) {
  const a = (i / 36) * Math.PI * 2;
  const r = i % 3 === 0 ? 11.7 : 34 + (i % 5) * 9;
  const cx = i % 3 === 0 ? Math.cos(a) * r : Math.cos(a) * r;
  const cz = i % 3 === 0 ? -8 + Math.sin(a) * r : Math.sin(a) * r;
  if (Math.abs(cx) < 34 && cz > -52 && cz < 26 && i % 3 !== 0) continue;
  const m = new THREE.Mesh(coinGeo, coinMat);
  m.rotation.x = Math.PI / 2;
  m.position.set(cx, 1.0, cz); m.castShadow = true;
  scene.add(m); coins.push(m);
}

// Money rain (pooled banknotes)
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
const state = {
  velY: 0, grounded: true, heading: Math.PI, health: 100, stamina: 100, speed: 0,
  camYaw: 0, camPitch: 0.34, camDist: 10.5, camMode: 0,
  driving: null, guardsFollow: false, weather: 'day', leverCooldown: 0, gateWasOpen: false,
};
function activePos() { return state.driving ? state.driving.group.position : player.group.position; }
function moneyRain() {
  let spawned = 0;
  for (const n of notes) {
    if (n.life > 0) continue;
    const p = activePos();
    n.m.position.set(p.x + (Math.random() - 0.5) * 3, p.y + 4.6 + Math.random() * 2.4, p.z + (Math.random() - 0.5) * 3);
    n.vel.set((Math.random() - 0.5) * 3.4, 2.6 + Math.random() * 2.6, (Math.random() - 0.5) * 3.4);
    n.spin.set(Math.random() * 9 - 4.5, Math.random() * 9 - 4.5, Math.random() * 9 - 4.5);
    n.life = 2.6 + Math.random() * 1.2; n.m.visible = true;
    if (++spawned >= 70) break;
  }
  save.fortune += 5000; persist(); sfxCash();
}

// Rain
const rainN = 700, rainPos = new Float32Array(rainN * 3);
for (let i = 0; i < rainN; i++) {
  rainPos[i * 3] = (Math.random() - 0.5) * 90;
  rainPos[i * 3 + 1] = Math.random() * 34;
  rainPos[i * 3 + 2] = (Math.random() - 0.5) * 90;
}
const rainGeo = new THREE.BufferGeometry();
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rain = new THREE.Points(rainGeo, new THREE.PointsMaterial({ color: 0xbfe0ff, size: 0.22, transparent: true, opacity: 0.75 }));
rain.visible = false; scene.add(rain);

function setWeather(name) {
  state.weather = name;
  const presets = {
    day:    { bg: 0x87ceeb, fog: 0x9fd8f0, sun: 0xfff2d9, sunI: 2.7, hemiI: 0.95, sunPos: [60, 80, 35] },
    sunset: { bg: 0xff9a56, fog: 0xffb37a, sun: 0xff8c42, sunI: 2.1, hemiI: 0.6, sunPos: [-70, 22, 30] },
    night:  { bg: 0x0b1026, fog: 0x141c3d, sun: 0x9db8ff, sunI: 0.55, hemiI: 0.28, sunPos: [-40, 70, -30] },
    rain:   { bg: 0x5d7186, fog: 0x74879c, sun: 0xdfe8f2, sunI: 1.15, hemiI: 0.7, sunPos: [30, 70, 20] },
  };
  const p = presets[name] || presets.day;
  scene.background.set(p.bg); scene.fog.color.set(p.fog);
  sun.color.set(p.sun); sun.intensity = p.sunI; sun.position.set(...p.sunPos);
  hemi.intensity = p.hemiI;
  rain.visible = name === 'rain';
  hud.toast(name === 'day' ? '☀️ Day' : name === 'sunset' ? '🌇 Sunset' : name === 'night' ? '🌙 Night' : '🌧️ Rain');
}

// Spawn effect rings
const rings = [];
function spawnRing(pos) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.09, 8, 36),
    new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.95 }));
  m.rotation.x = Math.PI / 2; m.position.set(pos.x, 0.35, pos.z);
  scene.add(m); rings.push({ m, life: 0.9 });
}
function spawnVehicle(type) {
  const p = player.group.position;
  const fx = Math.sin(state.heading), fz = Math.cos(state.heading);
  const v = addVehicle(type, p.x + fx * 7, p.z + fz * 7, state.heading);
  collide(v.group.position, v.radius * 0.7);
  spawnRing(v.group.position);
  hud.closePhone();
  hud.toast('✨ ' + v.name + ' spawned!');
  sfxCoin();
}

function fmtMoney(n) { return '$' + n.toLocaleString('en-US'); }
function phoneOpen(app, body) {
  const btn = (label, fn) => {
    const b = document.createElement('button');
    b.className = 'app-btn'; b.textContent = label;
    b.addEventListener('pointerdown', e => { e.preventDefault(); fn(); });
    body.appendChild(b); return b;
  };
  body.innerHTML = '';
  if (app === 'vehicles') {
    btn('🏎️ Gold Supercar', () => spawnVehicle('supercar'));
    btn('🚙 Gold SUV', () => spawnVehicle('suv'));
    btn('🏍️ Silver Superbike', () => spawnVehicle('bike'));
    btn('🚁 Gold Helicopter', () => spawnVehicle('heli'));
  } else if (app === 'wardrobe') {
    btn('🤍 White Gold Suit', () => { save.outfit = 'white'; player.setOutfit('white'); persist(); hud.toast('🤍 White Gold Suit'); });
    btn('🖤 Black Suit', () => { save.outfit = 'black'; player.setOutfit('black'); persist(); hud.toast('🖤 Black Suit'); });
    btn('🔴 Flying Red-and-Gold Armor', () => { save.outfit = 'armor'; player.setOutfit('armor'); persist(); hud.toast('🦸 Armor mode — hold Jump to fly!'); });
    btn('👑 Gold Crown: ' + (save.crown ? 'ON' : 'OFF'), () => { save.crown = !save.crown; player.setCrown(save.crown); persist(); phoneOpen('wardrobe', body); });
    btn('🕶️ Gold Sunglasses: ' + (save.shades ? 'ON' : 'OFF'), () => { save.shades = !save.shades; player.setShades(save.shades); persist(); phoneOpen('wardrobe', body); });
    btn('🐆 Bodyguards Follow: ' + (state.guardsFollow ? 'ON' : 'OFF'), () => {
      state.guardsFollow = !state.guardsFollow;
      hud.toast(state.guardsFollow ? '🐆 Bodyguards following!' : '🐆 Bodyguards stay at gate');
      phoneOpen('wardrobe', body);
    });
  } else if (app === 'bank') {
    const bal = document.createElement('div');
    bal.className = 'bank-balance'; bal.textContent = fmtMoney(save.fortune);
    const note = document.createElement('div');
    note.className = 'bank-note';
    note.textContent = 'Royal Fortune — Money Rain +$5,000 · Gold coin +$1,000 · Secret Dam +$25,000';
    body.append(bal, note);
    btn('💸 Money Rain (+$5,000)', () => { moneyRain(); phoneOpen('bank', body); });
  } else if (app === 'weather') {
    btn('☀️ Day', () => setWeather('day'));
    btn('🌇 Sunset', () => setWeather('sunset'));
    btn('🌙 Night', () => setWeather('night'));
    btn('🌧️ Rain', () => setWeather('rain'));
  }
}

let jumpQueued = false;
function nearestVehicle() {
  const p = player.group.position;
  let best = null, bestD = 4.6;
  for (const v of vehicles) {
    const d = Math.hypot(v.group.position.x - p.x, v.group.position.z - p.z);
    if (d < bestD) { bestD = d; best = v; }
  }
  return best;
}
function enterExit() {
  if (state.driving) {
    const v = state.driving;
    state.driving = null; v.speed = 0;
    player.group.visible = true;
    const side = 2.4;
    player.group.position.set(
      v.group.position.x + Math.cos(v.heading) * side, 0,
      v.group.position.z - Math.sin(v.heading) * side);
    state.heading = v.heading;
    hud.setDriving(false, false);
    setEngine(false, 0);
    hud.toast('🚶 On foot');
    return;
  }
  const v = nearestVehicle();
  if (v) {
    state.driving = v;
    hud.setDriving(true, v.type === 'bike');
    hud.toast('🚗 ' + v.name + ' — drive!');
    startAmbience();
    return;
  }
  // Secret Dam lever
  const p = player.group.position;
  if (Math.hypot(landmarks.leverPos.x - p.x, landmarks.leverPos.z - p.z) < 4 && state.leverCooldown <= 0) {
    landmarks.triggerWaterfall(clock.elapsedTime);
    state.leverCooldown = 12;
    save.fortune += 25000; persist();
    sfxCash(); hud.toast('🪙 GOLDEN COIN WATERFALL! +$25,000');
  }
}
function cycleCamera() {
  state.camMode = (state.camMode + 1) % 3;
  const modes = [{ d: 10.5, p: 0.34, n: '🎥 Chase camera' }, { d: 6.2, p: 0.22, n: '🎥 Close camera' }, { d: 23, p: 1.05, n: '🚁 Drone camera' }];
  state.camDist = modes[state.camMode].d;
  state.camPitch = modes[state.camMode].p;
  hud.toast(modes[state.camMode].n);
}
const hud = createHUD({
  jump: () => { jumpQueued = true; },
  punch: () => { player.punch(); enterExitLeverOnly(); },
  moneyRain,
  enterExit,
  camera: cycleCamera,
  phoneOpen,
});
function enterExitLeverOnly() {
  if (state.driving || nearestVehicle()) return;
  const p = player.group.position;
  if (Math.hypot(landmarks.leverPos.x - p.x, landmarks.leverPos.z - p.z) < 4) enterExit();
}

const keys = {};
window.addEventListener('keydown', e => {
  keys[e.code] = true;
  if (e.code === 'Space') { jumpQueued = true; e.preventDefault(); }
  if (e.code === 'KeyF') { player.punch(); enterExitLeverOnly(); }
  if (e.code === 'KeyR') moneyRain();
  if (e.code === 'KeyE') enterExit();
  if (e.code === 'KeyC') cycleCamera();
});
window.addEventListener('keyup', e => { keys[e.code] = false; });

let dragId = null, lastX = 0, lastY = 0, lastDragAt = -9;
canvas.addEventListener('pointerdown', e => {
  startAmbience();
  if (e.pointerType === 'touch' && e.clientX < window.innerWidth * 0.42) return;
  dragId = e.pointerId; lastX = e.clientX; lastY = e.clientY;
  canvas.setPointerCapture(dragId);
});
canvas.addEventListener('pointermove', e => {
  if (e.pointerId !== dragId) return;
  state.camYaw -= (e.clientX - lastX) * 0.0052;
  state.camPitch = THREE.MathUtils.clamp(state.camPitch + (e.clientY - lastY) * 0.004, 0.06, 1.2);
  lastX = e.clientX; lastY = e.clientY; lastDragAt = clock.elapsedTime;
});
const dragEnd = e => { if (e.pointerId === dragId) dragId = null; };
canvas.addEventListener('pointerup', dragEnd);
canvas.addEventListener('pointercancel', dragEnd);
canvas.addEventListener('wheel', e => {
  state.camDist = THREE.MathUtils.clamp(state.camDist + e.deltaY * 0.01, 5, 26);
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
  if (mansion.gateOpen() < 0.75 && Math.abs(pos.x) < 5.4 && Math.abs(pos.z - 28) < radius + 0.25) {
    pos.z = pos.z < 28 ? 28 - radius - 0.25 : 28 + radius + 0.25;
  }
  const d = Math.hypot(pos.x, pos.z);
  if (d > 90) { pos.x *= 90 / d; pos.z *= 90 / d; }
}
function angleLerp(a, b, t) {
  let diff = b - a;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * Math.min(1, t);
}

const clock = new THREE.Clock();
const camTarget = new THREE.Vector3();
let mapTimer = 0, firstFrame = true;
setLoad(85);

renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  const pos = player.group.position;
  state.leverCooldown = Math.max(0, state.leverCooldown - dt);

  if (state.driving) {
    // ---------- Driving ----------
    const v = state.driving, vp = v.group.position;
    const accelIn = hud.input.accel || keys.KeyW || keys.ArrowUp;
    const brakeIn = hud.input.brake || keys.KeyS || keys.ArrowDown;
    const steerIn = hud.input.steer + ((keys.KeyA || keys.ArrowLeft) ? -1 : 0) + ((keys.KeyD || keys.ArrowRight) ? 1 : 0);
    const hand = hud.input.handbrake || keys.Space;
    const boost = (keys.ShiftLeft || keys.ShiftRight) && state.stamina > 1 && accelIn;
    if (boost) state.stamina = Math.max(0, state.stamina - dt * 30);
    else state.stamina = Math.min(100, state.stamina + dt * 14);

    if (v.type === 'heli') {
      if (accelIn) { v.vy += dt * 9; v.speed += v.accel * dt; }
      else if (brakeIn) { v.vy -= dt * 9; v.speed -= v.accel * 0.7 * dt; }
      else { v.vy *= (1 - dt * 2.2); v.speed *= (1 - dt * 0.7); }
      v.speed = THREE.MathUtils.clamp(v.speed, -9, v.maxSpeed);
      vp.y = THREE.MathUtils.clamp(vp.y + v.vy * dt, 0, 42);
      if (vp.y === 0 && v.vy < 0) v.vy = 0;
      v.heading -= steerIn * dt * 1.15;
      if (v.rotor) v.rotor.rotation.y += dt * (vp.y > 0.1 || accelIn ? 26 : 7);
      if (v.tailRotor) v.tailRotor.rotation.x += dt * 22;
      v.group.rotation.x = THREE.MathUtils.lerp(v.group.rotation.x, accelIn ? 0.17 : 0, dt * 3);
      v.group.rotation.z = THREE.MathUtils.lerp(v.group.rotation.z, steerIn * 0.16, dt * 3);
    } else {
      if (accelIn) v.speed += v.accel * (boost ? 1.75 : 1) * dt;
      else if (brakeIn) v.speed -= (v.speed > 0.5 ? 26 : 9) * dt;
      else v.speed *= (1 - dt * 0.55);
      if (hand) v.speed *= (1 - dt * 3.4);
      v.speed = THREE.MathUtils.clamp(v.speed, -11, v.maxSpeed * (boost ? 1.3 : 1));
      const steerAuthority = THREE.MathUtils.clamp(Math.abs(v.speed) / 9, 0, 1) * (hand ? 1.7 : 1);
      v.heading -= steerIn * dt * 1.55 * steerAuthority * Math.sign(v.speed || 1);
      if (v.type === 'bike') {
        v.group.rotation.z = THREE.MathUtils.lerp(v.group.rotation.z, steerIn * 0.38 * steerAuthority, dt * 6);
        v.group.rotation.x = THREE.MathUtils.lerp(v.group.rotation.x, -hud.input.wheelie * 0.5, dt * 5);
      }
    }
    vp.x += Math.sin(v.heading) * v.speed * dt;
    vp.z += Math.cos(v.heading) * v.speed * dt;
    if (v.type !== 'heli' || vp.y < 3.2) collide(vp, v.radius * 0.72);
    else { const d = Math.hypot(vp.x, vp.z); if (d > 96) { vp.x *= 96 / d; vp.z *= 96 / d; } }
    v.group.rotation.y = v.heading;
    for (const wh of v.wheels) wh.rotation.x += v.speed * dt / 0.45;
    // Player seated (visible on bike/heli, hidden in cars)
    player.group.visible = v.type === 'bike' || v.type === 'heli';
    pos.set(vp.x, vp.y + (v.type === 'bike' ? 0.5 : 0.25), vp.z);
    state.heading = v.heading;
    player.group.rotation.y = v.heading;
    player.update(dt, 0, t);
    hud.setSpeed(v.speed * 3.6, state.stamina);
    hud.setEnterVisible(true, '🚪');
    setEngine(true, v.speed / v.maxSpeed);
    // Chase camera settles behind vehicle unless user just dragged
    if (t - lastDragAt > 1.6) state.camYaw = angleLerp(state.camYaw, v.heading + Math.PI, dt * 2.4);
  } else {
    // ---------- On foot ----------
    setEngine(false, 0);
    let ix = hud.input.joyX, iz = hud.input.joyY;
    if (keys.KeyW || keys.ArrowUp) iz -= 1;
    if (keys.KeyS || keys.ArrowDown) iz += 1;
    if (keys.KeyA || keys.ArrowLeft) ix -= 1;
    if (keys.KeyD || keys.ArrowRight) ix += 1;
    const len = Math.hypot(ix, iz), mag = Math.min(len, 1);
    if (len > 0.0001) { ix /= len; iz /= len; }
    const flying = save.outfit === 'armor';
    const wantSprint = (keys.ShiftLeft || keys.ShiftRight || hud.input.sprint) && len > 0.1 && state.stamina > 1;
    const maxSpeed = flying && pos.y > 0.4 ? 11 : wantSprint ? 10.5 : 5.6;
    if (wantSprint) state.stamina = Math.max(0, state.stamina - dt * 26);
    else state.stamina = Math.min(100, state.stamina + dt * 17);
    state.health = Math.min(100, state.health + dt * 1.2);
    const sin = Math.sin(state.camYaw), cos = Math.cos(state.camYaw);
    const moveX = (ix * cos + iz * sin) * maxSpeed * mag;
    const moveZ = (-ix * sin + iz * cos) * maxSpeed * mag;
    state.speed = Math.hypot(moveX, moveZ);
    pos.x += moveX * dt; pos.z += moveZ * dt;
    if (len > 0.08) state.heading = angleLerp(state.heading, Math.atan2(moveX, moveZ), dt * 11);
    player.group.rotation.y = state.heading;
    const jumpHeld = hud.input.jumpHeld || keys.Space;
    if (flying && jumpHeld) {
      state.velY = Math.min(state.velY + dt * 26, 7.5);
      state.grounded = false;
      pos.y = Math.min(pos.y + state.velY * dt, 26);
    } else {
      if (jumpQueued && state.grounded) { state.velY = 7.6; state.grounded = false; }
      if (!state.grounded) {
        state.velY -= (flying ? 11 : 21) * dt;
        pos.y += state.velY * dt;
        if (pos.y <= 0) { pos.y = 0; state.velY = 0; state.grounded = true; }
      }
    }
    jumpQueued = false;
    collide(pos, 0.55);
    player.update(dt, state.grounded ? state.speed : state.speed * 0.4, t);
    const near = nearestVehicle();
    const nearLever = Math.hypot(landmarks.leverPos.x - pos.x, landmarks.leverPos.z - pos.z) < 4;
    hud.setEnterVisible(!!near || nearLever, near ? '🚪' : '🎰');
  }

  // Cub follows the active position
  const ap = activePos(), cp = cub.group.position;
  const dx = ap.x - cp.x, dz = ap.z - cp.z, dist = Math.hypot(dx, dz);
  let cubSpeed = 0;
  if (dist > 4.2 && !state.driving) {
    cubSpeed = Math.min(7.5, (dist - 3.4) * 2.2);
    cp.x += dx / dist * cubSpeed * dt;
    cp.z += dz / dist * cubSpeed * dt;
    cub.group.rotation.y = Math.atan2(dx, dz);
  }
  collide(cp, 0.4);
  cub.update(dt, cubSpeed, t);

  // Bodyguards
  guards.forEach((g, i) => {
    const gp = g.group.position;
    let tx, tz;
    if (state.guardsFollow) {
      const back = 3.1, side = i === 0 ? -1.7 : 1.7;
      tx = ap.x - Math.sin(state.heading) * back + Math.cos(state.heading) * side;
      tz = ap.z - Math.cos(state.heading) * back - Math.sin(state.heading) * side;
    } else { tx = i === 0 ? -3.4 : 3.4; tz = 24.5; }
    const gx = tx - gp.x, gz = tz - gp.z, gd = Math.hypot(gx, gz);
    let gs = 0;
    if (gd > 0.5) {
      gs = Math.min(state.driving ? 12 : 8.6, gd * 2.4);
      gp.x += gx / gd * gs * dt; gp.z += gz / gd * gs * dt;
      g.group.rotation.y = Math.atan2(gx, gz);
    } else if (!state.guardsFollow) g.group.rotation.y = 0;
    collide(gp, 0.45);
    g.update(dt, gs);
  });

  // Coins
  for (const coin of coins) {
    if (!coin.visible) continue;
    coin.rotation.z += dt * 3.2;
    coin.position.y = 1.0 + Math.sin(t * 2.6 + coin.position.x) * 0.16;
    if (!state.driving && Math.hypot(coin.position.x - pos.x, coin.position.z - pos.z) < 1.7 && pos.y < 2.4) {
      coin.visible = false;
      save.fortune += 1000; persist(); sfxCoin();
      hud.toast('🪙 +$1,000 · ' + fmtMoney(save.fortune));
    }
  }

  // World life
  const gateOpenNow = mansion.update(t, ap) > 0.12;
  if (gateOpenNow && !state.gateWasOpen) sfxGate();
  state.gateWasOpen = gateOpenNow;
  landmarks.update(t);
  ocean.position.y = -0.55 + Math.sin(t * 0.7) * 0.07;
  if (rain.visible) {
    const rp = rain.geometry.attributes.position;
    for (let i = 0; i < rainN; i++) {
      let y = rp.getY(i) - dt * 26;
      if (y < 0) y = 34;
      rp.setY(i, y);
    }
    rp.needsUpdate = true;
    rain.position.set(ap.x, 0, ap.z);
  }
  for (const n of notes) {
    if (n.life <= 0) continue;
    n.life -= dt;
    n.vel.y -= 5.2 * dt;
    n.vel.x += Math.sin(t * 7 + n.spin.x * 10) * dt * 2.2;
    n.m.position.addScaledVector(n.vel, dt);
    n.m.rotation.x += n.spin.x * dt; n.m.rotation.y += n.spin.y * dt; n.m.rotation.z += n.spin.z * dt;
    if (n.m.position.y < 0.06) { n.m.position.y = 0.06; n.vel.set(0, 0, 0); n.spin.multiplyScalar(0.8); }
    if (n.life <= 0) n.m.visible = false;
  }
  for (let i = rings.length - 1; i >= 0; i--) {
    const r = rings[i]; r.life -= dt;
    const s = 1 + (0.9 - r.life) * 7;
    r.m.scale.set(s, s, s);
    r.m.material.opacity = Math.max(0, r.life);
    if (r.life <= 0) { scene.remove(r.m); rings.splice(i, 1); }
  }

  // Camera
  camTarget.set(
    ap.x + Math.sin(state.camYaw) * Math.cos(state.camPitch) * state.camDist,
    ap.y + 2.1 + Math.sin(state.camPitch) * state.camDist,
    ap.z + Math.cos(state.camYaw) * Math.cos(state.camPitch) * state.camDist
  );
  camera.position.lerp(camTarget, Math.min(1, dt * 7));
  if (camera.position.y < 0.7) camera.position.y = 0.7;
  camera.lookAt(ap.x, ap.y + 2.0, ap.z);

  hud.setBars(state.health, state.stamina);
  mapTimer -= dt;
  if (mapTimer <= 0) {
    mapTimer = 0.08;
    hud.drawMinimap(ap, state.driving ? state.driving.heading : state.heading, cp,
      [{ x: 54, z: 6, icon: '🏎️' }, { x: -56, z: -40, icon: '🏔️' }]);
  }
  renderer.render(scene, camera);
  if (firstFrame) {
    firstFrame = false; setLoad(100);
    setTimeout(() => document.getElementById('loading')?.classList.add('done'), 350);
  }
});

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
