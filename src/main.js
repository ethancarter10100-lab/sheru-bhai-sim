import * as THREE from 'three';
import './style.css';
import { createEnvironment, colliders } from './world/environment.js';
import { createMansion } from './world/mansion.js';
import { createLandmarks } from './world/landmarks.js';
import { createSheruBhai, createCub, createBodyguard } from './entities/lion.js';
import { createVehicle, paintVehicle } from './vehicles/vehicles.js';
import { createCity } from './world/city.js';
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
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 900);
const { ocean, sun, hemi } = createEnvironment(scene);
// Real reflections on gold/glass/car paint
import('three/addons/environments/RoomEnvironment.js').then(({ RoomEnvironment }) => {
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
}).catch(() => {});
const mansion = createMansion(scene);
const landmarks = createLandmarks(scene);
const city = createCity(scene);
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
let save = { fortune: 10000000, outfit: 'white', crown: true, shades: false, fame: 0, weapon: null, weaponColor: 0xd4af37 };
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
// Gold fleet lining the courtyard (reference style)
addVehicle('supercar', -13.5, 6, 0);
addVehicle('suv', 13.5, 6, 0);
addVehicle('diamond', -13.5, 20, 0);
addVehicle('supercar', 13.5, 20, 0);
addVehicle('hypercar', -27, 18, 0);            // in Royal Garage
const jetParked = addVehicle('jet', 66, 24, 0); // on runway
addVehicle('plane', 52, 44, 1.57);
const policeCars = [addVehicle('police', 28, 54, 3.14), addVehicle('police', 40, 54, 3.14)];
policeCars.forEach(c => { c.isPolice = true; });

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
  camYaw: 0, camPitch: 0.27, camDist: 12.5, camMode: 0,
  driving: null, guardsFollow: false, weather: 'day', leverCooldown: 0, gateWasOpen: false,
  wanted: 0, autoWeather: false, weatherTimer: 40, race: null, ballVel: new THREE.Vector3(),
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

// Royal blaster (weapon app) + projectiles + explosion bursts
const blaster = new THREE.Group();
{
  const bmat = new THREE.MeshStandardMaterial({ color: save.weaponColor, metalness: 0.85, roughness: 0.25 });
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.85, 10), bmat);
  barrel.rotation.x = Math.PI / 2; barrel.position.z = 0.35; blaster.add(barrel);
  const bodyB = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.3, 0.55), bmat); blaster.add(bodyB);
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.2),
    new THREE.MeshStandardMaterial({ color: 0x14151a, roughness: 0.6 }));
  grip.position.set(0, -0.3, -0.12); grip.rotation.x = 0.35; blaster.add(grip);
  blaster.userData.mat = bmat;
}
blaster.position.set(0.72, 1.55, 0.35);
blaster.visible = !!save.weapon;
player.group.add(blaster);
const shots = [];
for (let i = 0; i < 24; i++) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xffd23f }));
  m.visible = false; scene.add(m);
  shots.push({ m, vel: new THREE.Vector3(), life: 0 });
}
function shoot() {
  if (!save.weapon || state.driving) return;
  const s = shots.find(x => x.life <= 0); if (!s) return;
  const p = player.group.position;
  s.m.position.set(p.x + Math.sin(state.heading) * 0.9, p.y + 1.62, p.z + Math.cos(state.heading) * 0.9);
  s.vel.set(Math.sin(state.heading) * 46, 1.2, Math.cos(state.heading) * 46);
  s.m.material.color.set(save.weaponColor);
  s.life = 1.6; s.m.visible = true;
  sfxCoin();
}
const bursts = [];
for (let i = 0; i < 160; i++) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xff8c42 }));
  m.visible = false; scene.add(m);
  bursts.push({ m, vel: new THREE.Vector3(), life: 0 });
}
function explode(pos, color) {
  let n = 0;
  for (const b of bursts) {
    if (b.life > 0) continue;
    b.m.position.copy(pos); b.m.position.y += 0.8;
    b.vel.set((Math.random() - 0.5) * 13, Math.random() * 9 + 2, (Math.random() - 0.5) * 13);
    b.m.material.color.set(color || (Math.random() > 0.5 ? 0xff8c42 : 0xffd23f));
    b.life = 0.9 + Math.random() * 0.5; b.m.visible = true;
    if (++n >= 42) break;
  }
  sfxCash();
}
// Race checkpoints
const raceRing = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.32, 10, 30),
  new THREE.MeshBasicMaterial({ color: 0xffd23f }));
raceRing.visible = false; scene.add(raceRing);
const racePoints = [[0, 44], [54, 6], [66, 44], [34, 58], [-44, 54], [-62, 20], [0, 30]];
function startRace() {
  state.race = { idx: 0, start: clock.elapsedTime };
  raceRing.visible = true;
  raceRing.position.set(racePoints[0][0], 3.2, racePoints[0][1]);
  hud.closePhone();
  hud.toast('🏁 Race started! Drive through the gold rings!');
}
// Camera app capture
function capturePhoto(selfie) {
  if (selfie) {
    const p = player.group.position;
    camera.position.set(p.x + Math.sin(state.heading) * 4.6, p.y + 2.5, p.z + Math.cos(state.heading) * 4.6);
    camera.lookAt(p.x, p.y + 1.8, p.z);
  }
  renderer.render(scene, camera);
  const url = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = url; a.download = 'sheru-bhai-' + (selfie ? 'selfie' : 'photo') + '.png';
  a.click();
  save.fame += 1; persist();
  hud.toast('📸 Photo saved! Fame ⭐ ' + save.fame);
  sfxCoin();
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
function equipWeapon(name) {
  save.weapon = name; persist();
  blaster.visible = !!name;
  blaster.scale.setScalar(name === 'cannon' ? 1.7 : 1);
  hud.setShootVisible(!!name && !state.driving);
  hud.toast(name ? '🔫 ' + (name === 'cannon' ? 'Royal Cannon' : 'Gold Blaster') + ' equipped!' : '🚫 Weapon removed');
}
let auctionBid = 0;
function runAuction(body) {
  body.innerHTML = '';
  auctionBid = 200000 + Math.floor(Math.random() * 150000);
  const title = document.createElement('div');
  title.className = 'bank-balance'; title.style.fontSize = '22px';
  title.textContent = '💎 Diamond Supercar Auction';
  const status = document.createElement('div');
  status.className = 'bank-note';
  status.textContent = 'Rival bid: ' + fmtMoney(auctionBid) + ' — bid higher to win!';
  body.append(title, status);
  const b = document.createElement('button');
  b.className = 'app-btn'; b.textContent = '🔨 Bid +$50,000';
  let rounds = 0;
  b.addEventListener('pointerdown', e => {
    e.preventDefault();
    const myBid = auctionBid + 50000;
    if (save.fortune < myBid) { status.textContent = '💸 Not enough fortune for ' + fmtMoney(myBid); return; }
    rounds++;
    if (rounds >= 3 || Math.random() > 0.55) {
      save.fortune -= myBid; persist();
      status.textContent = '🎉 SOLD to Sheru Bhai for ' + fmtMoney(myBid) + '!';
      b.remove();
      setTimeout(() => spawnVehicle('diamond'), 700);
    } else {
      auctionBid = myBid + 50000 + Math.floor(Math.random() * 80000);
      status.textContent = '😤 Rival outbid you! New bid: ' + fmtMoney(auctionBid);
    }
  });
  body.appendChild(b);
}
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
    btn('👑 Lion Hypercar', () => spawnVehicle('hypercar'));
    btn('💎 Diamond Supercar', () => spawnVehicle('diamond'));
    btn('🏁 Formula Racer', () => spawnVehicle('formula'));
    btn('🚙 Gold SUV', () => spawnVehicle('suv'));
    btn('🏍️ Silver Superbike', () => spawnVehicle('bike'));
    btn('🚁 Gold Helicopter', () => spawnVehicle('heli'));
    btn('✈️ Fighter Jet', () => spawnVehicle('jet'));
    btn('🛩️ Propeller Plane', () => spawnVehicle('plane'));
    btn('🏁 Start Island Race', () => startRace());
    const paintLabel = document.createElement('div');
    paintLabel.className = 'bank-note';
    paintLabel.textContent = '🎨 Repaint nearest vehicle:';
    body.appendChild(paintLabel);
    [['🟡 Gold', 0xd9a921], ['🔴 Royal Red', 0xc8102e], ['🔵 Royal Blue', 0x2450c8],
     ['🟣 Purple', 0x7a3a9c], ['⚪ White', 0xf7f7f5], ['⚫ Black', 0x1b1c22]].forEach(([label, hex]) => {
      btn(label, () => {
        const v = state.driving || nearestVehicle();
        if (!v) { hud.toast('🚗 Stand near a vehicle first'); return; }
        paintVehicle(v, hex); hud.toast('🎨 ' + v.name + ' repainted!');
      });
    });
  } else if (app === 'weapon') {
    btn('🔫 Gold Blaster', () => equipWeapon('blaster'));
    btn('💥 Royal Cannon', () => equipWeapon('cannon'));
    btn('🚫 No Weapon', () => equipWeapon(null));
    const wl = document.createElement('div');
    wl.className = 'bank-note'; wl.textContent = '🎨 Weapon colour:';
    body.appendChild(wl);
    [['🟡 Gold', 0xd4af37], ['🔴 Red', 0xc8102e], ['🔵 Blue', 0x2450c8], ['⚫ Black', 0x1b1c22]].forEach(([label, hex]) => {
      btn(label, () => {
        save.weaponColor = hex; persist();
        blaster.userData.mat.color.set(hex);
        hud.toast('🎨 Weapon colour changed');
      });
    });
    const note = document.createElement('div');
    note.className = 'bank-note';
    note.textContent = 'Shoot a car = trouble… police will chase! 🚔';
    body.appendChild(note);
  } else if (app === 'camera') {
    btn('📸 Take Photo', () => { hud.closePhone(); setTimeout(() => capturePhoto(false), 60); });
    btn('🤳 Selfie with Sheru Bhai', () => { hud.closePhone(); setTimeout(() => capturePhoto(true), 60); });
    const fl = document.createElement('div');
    fl.className = 'bank-note';
    fl.textContent = '⭐ Fame: ' + save.fame + ' photos — every photo grows your fame!';
    body.appendChild(fl);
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
    const fl2 = document.createElement('div');
    fl2.className = 'bank-note';
    fl2.textContent = '⭐ Fame: ' + save.fame + (state.wanted ? ' · 🚔 Wanted x' + state.wanted : '');
    body.appendChild(fl2);
    if (state.wanted > 0) btn('🚔 Pay Police Fine ($50,000)', () => {
      if (save.fortune < 50000) { hud.toast('💸 Not enough money!'); return; }
      save.fortune -= 50000; state.wanted = 0; persist();
      hud.toast('✅ Fine paid — police called off');
      phoneOpen('bank', body);
    });
    btn('🔨 Auction: Diamond Supercar', () => runAuction(body));
  } else if (app === 'weather') {
    btn('☀️ Day', () => setWeather('day'));
    btn('🌇 Sunset', () => setWeather('sunset'));
    btn('🌙 Night', () => setWeather('night'));
    btn('🌧️ Rain', () => setWeather('rain'));
    btn('🔄 Auto Weather: ' + (state.autoWeather ? 'ON' : 'OFF'), () => {
      state.autoWeather = !state.autoWeather; state.weatherTimer = 35;
      hud.toast(state.autoWeather ? '🔄 Weather changes by itself' : '🔄 Auto weather off');
      phoneOpen('weather', body);
    });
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
    hud.setShootVisible(!!save.weapon);
    setEngine(false, 0);
    hud.toast('🚶 On foot');
    return;
  }
  const pp = player.group.position;
  if (Math.hypot(mansion.wardrobePos.x - pp.x, mansion.wardrobePos.z - pp.z) < 3.4) {
    hud.openPhone('wardrobe'); return;
  }
  if (Math.hypot(mansion.goldRoomPos.x - pp.x, mansion.goldRoomPos.z - pp.z) < 3.6) {
    moneyRain(); hud.toast('🪙 Gold Room! Money rain +$5,000'); return;
  }
  const v = nearestVehicle();
  if (v) {
    state.driving = v;
    hud.setDriving(true, v.type === 'bike');
    hud.setShootVisible(false);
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
  shoot,
});
hud.setShootVisible(!!save.weapon);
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
  if (e.code === 'KeyG') shoot();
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

    if (v.type === 'jet' || v.type === 'plane') {
      if (accelIn) v.speed += v.accel * dt;
      else if (brakeIn) v.speed -= 16 * dt;
      else v.speed *= (1 - dt * 0.25);
      v.speed = THREE.MathUtils.clamp(v.speed, 0, v.maxSpeed);
      const lift = THREE.MathUtils.clamp((v.speed - 17) / 16, 0, 1);
      const targetVy = accelIn ? lift * 11 : brakeIn ? -7 : lift * 2 - (v.speed < 15 ? 5 : 0);
      v.vy += (targetVy - v.vy) * dt * 1.6;
      vp.y = Math.max(0, Math.min(64, vp.y + v.vy * dt));
      if (vp.y === 0 && v.vy < 0) v.vy = 0;
      v.heading -= steerIn * dt * (vp.y > 1 ? 0.85 : 0.7);
      v.group.rotation.z = THREE.MathUtils.lerp(v.group.rotation.z, steerIn * 0.55, dt * 3);
      v.group.rotation.x = THREE.MathUtils.lerp(v.group.rotation.x, THREE.MathUtils.clamp(-v.vy * 0.022, -0.3, 0.25), dt * 3);
      if (v.prop) v.prop.rotation.z += dt * (6 + v.speed * 1.4);
      if (v.flame) v.flame.scale.set(1, 0.5 + v.speed / v.maxSpeed * 1.3, 1);
    } else if (v.type === 'heli') {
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
    if (v.type !== 'heli' && v.type !== 'jet' && v.type !== 'plane') {
      const rz = city.rampZone;
      const groundY = (vp.x > rz.minX && vp.x < rz.maxX && vp.z > rz.minZ && vp.z < rz.maxZ)
        ? rz.height(vp.x) : 0;
      if (vp.y > groundY + 0.05) {           // airborne (mega ramp launch!)
        v.vy -= 21 * dt;
        vp.y += v.vy * dt;
        v.group.rotation.x = THREE.MathUtils.lerp(v.group.rotation.x, -0.18, dt * 2);
        if (vp.y <= groundY) { vp.y = groundY; v.vy = 0; v.group.rotation.x = 0; }
      } else if (groundY > vp.y) {
        if (groundY - vp.y > 1.6 && v.speed < 4) { vp.x -= Math.sin(v.heading) * v.speed * dt; }
        vp.y = groundY;
        v.vy = Math.max(0, v.speed) * 0.44;  // launch velocity at ramp lip
        v.group.rotation.x = -Math.atan2(7.5, 17);
      } else { vp.y = groundY; if (groundY === 0) v.group.rotation.x *= 0.8; }
    }
    if (vp.y < 3.2) collide(vp, v.radius * 0.72);
    else { const d = Math.hypot(vp.x, vp.z); if (d > 96) { vp.x *= 96 / d; vp.z *= 96 / d; } }
    v.group.rotation.y = v.heading;
    for (const wh of v.wheels) wh.rotation.x += v.speed * dt / 0.45;
    // Player seated (visible on bike/heli, hidden in cars)
    player.group.visible = ['bike','heli','jet','plane'].includes(v.type);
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
    const nearWardrobe = Math.hypot(mansion.wardrobePos.x - pos.x, mansion.wardrobePos.z - pos.z) < 3.4;
    const nearGold = Math.hypot(mansion.goldRoomPos.x - pos.x, mansion.goldRoomPos.z - pos.z) < 3.6;
    hud.setEnterVisible(!!near || nearLever || nearWardrobe || nearGold,
      near ? '🚪' : nearWardrobe ? '👔' : nearGold ? '🪙' : '🎰');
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

  // Projectiles
  for (const s of shots) {
    if (s.life <= 0) continue;
    s.life -= dt;
    s.vel.y -= 3.5 * dt;
    s.m.position.addScaledVector(s.vel, dt);
    if (s.m.position.y < 0.1 || s.life <= 0) { s.life = 0; s.m.visible = false; continue; }
    for (const v of vehicles) {
      const vp2 = v.group.position;
      if (Math.hypot(vp2.x - s.m.position.x, vp2.z - s.m.position.z) < v.radius &&
          Math.abs(vp2.y + 0.8 - s.m.position.y) < 2.2) {
        explode(s.m.position);
        s.life = 0; s.m.visible = false;
        if (!v.isPolice) {
          state.wanted = Math.min(3, state.wanted + 1);
          hud.toast('🚔 Police alerted! Wanted ' + '⭐'.repeat(state.wanted) + ' — pay fine in Bank');
        }
        break;
      }
    }
  }
  for (const b of bursts) {
    if (b.life <= 0) continue;
    b.life -= dt;
    b.vel.y -= 13 * dt;
    b.m.position.addScaledVector(b.vel, dt);
    if (b.m.position.y < 0.1) { b.m.position.y = 0.1; b.vel.y *= -0.4; }
    if (b.life <= 0) b.m.visible = false;
  }
  // Police chase
  policeCars.forEach((pc, i) => {
    const pp2 = pc.group.position;
    const flashing = Math.sin(t * 9 + i * 2) > 0;
    if (pc.barR) pc.barR.material.emissiveIntensity = state.wanted ? (flashing ? 3.2 : 0.3) : 0.7;
    if (pc.barB) pc.barB.material.emissiveIntensity = state.wanted ? (flashing ? 0.3 : 3.2) : 0.7;
    if (state.driving === pc) return;
    if (state.wanted > 0) {
      const tx = ap.x + (i === 0 ? -3 : 3), tz = ap.z + (i === 0 ? 3 : -3);
      const dxp = tx - pp2.x, dzp = tz - pp2.z, dp = Math.hypot(dxp, dzp);
      const targetHeading = Math.atan2(dxp, dzp);
      pc.heading = angleLerp(pc.heading, targetHeading, dt * 2.2);
      pc.speed = Math.min(pc.maxSpeed, pc.speed + pc.accel * dt);
      if (dp < 5) pc.speed = Math.min(pc.speed, 7);
      pp2.x += Math.sin(pc.heading) * pc.speed * dt;
      pp2.z += Math.cos(pc.heading) * pc.speed * dt;
      collide(pp2, pc.radius * 0.72);
      pc.group.rotation.y = pc.heading;
      for (const wh of pc.wheels) wh.rotation.x += pc.speed * dt / 0.45;
      if (dp < 3.4 && Math.abs(state.driving ? state.driving.speed : state.speed) < 3) {
        const fine = Math.min(save.fortune, 50000);
        save.fortune -= fine; state.wanted = 0; persist();
        hud.toast('🚔 Caught! Fine paid ' + fmtMoney(fine));
      }
    } else {
      pc.speed *= (1 - dt * 2);
    }
  });
  // Race checkpoints
  if (state.race) {
    raceRing.rotation.y += dt * 1.6;
    const [rx, rz2] = racePoints[state.race.idx];
    if (Math.hypot(ap.x - rx, ap.z - rz2) < 5.2) {
      state.race.idx++;
      sfxCoin();
      if (state.race.idx >= racePoints.length) {
        const secs = Math.round(clock.elapsedTime - state.race.start);
        state.race = null; raceRing.visible = false;
        save.fortune += 100000; persist();
        hud.toast('🏆 Race finished in ' + secs + 's! +$100,000');
        explode(ap, 0xffd23f);
      } else {
        raceRing.position.set(racePoints[state.race.idx][0], 3.2, racePoints[state.race.idx][1]);
        hud.toast('🏁 Checkpoint ' + state.race.idx + '/' + racePoints.length);
      }
    }
  }
  // Football kick
  {
    const ball = city.football, bp = ball.position;
    if (!state.driving && Math.hypot(bp.x - pos.x, bp.z - pos.z) < 1.5 && pos.y < 1.5) {
      state.ballVel.set(Math.sin(state.heading) * 13, 6.5, Math.cos(state.heading) * 13);
      sfxCoin();
    }
    if (state.ballVel.lengthSq() > 0.01 || bp.y > 0.56) {
      state.ballVel.y -= 19 * dt;
      bp.addScaledVector(state.ballVel, dt);
      if (bp.y < 0.55) { bp.y = 0.55; state.ballVel.y *= -0.55; state.ballVel.x *= 0.82; state.ballVel.z *= 0.82; }
      ball.rotation.x += state.ballVel.z * dt * 1.6;
      ball.rotation.z -= state.ballVel.x * dt * 1.6;
      const bd = Math.hypot(bp.x, bp.z);
      if (bd > 92) { bp.x *= 92 / bd; bp.z *= 92 / bd; state.ballVel.multiplyScalar(-0.5); }
    }
  }
  // Auto weather
  if (state.autoWeather) {
    state.weatherTimer -= dt;
    if (state.weatherTimer <= 0) {
      state.weatherTimer = 40;
      const order = ['day', 'sunset', 'night', 'rain'];
      setWeather(order[(order.indexOf(state.weather) + 1) % 4]);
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
      [{ x: 54, z: 6, icon: '🏎️' }, { x: -56, z: -40, icon: '🏔️' }, { x: 66, z: 38, icon: '✈️' },
       { x: -62, z: 20, icon: '🏟️' }, { x: -44, z: 58, icon: '🏠' }, { x: 34, z: 62, icon: '🚔' },
       { x: 58, z: -34, icon: '🚀' }]);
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
