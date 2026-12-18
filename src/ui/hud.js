
import { toggleMusic } from '../audio/music.js';

// Clean translucent circular mobile HUD + radar minimap.
// Returns live input state shared with the game loop.
export function createHUD(callbacks) {
  const input = { joyX: 0, joyY: 0, sprint: false, steer: 0, accel: false, brake: false, handbrake: false, wheelie: 0, jumpHeld: false };
  const hud = document.createElement('div');
  hud.id = 'hud';
  hud.innerHTML =
    '<div id="top-left">' +
      '<canvas id="minimap" width="132" height="132"></canvas>' +
      '<button id="music-btn" class="round-btn small" aria-label="Music on or off"><svg viewBox=\'0 0 24 24\' fill=\'#fff\' aria-hidden=\'true\'><path d=\'M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z\'/></svg></button>' +
    '</div>' +
    '<button id="btn-back" class="round-btn small" aria-label="Back"><svg viewBox=\'0 0 24 24\' fill=\'#fff\' aria-hidden=\'true\'><path d=\'M20 11H7.8l4.6-4.6L11 5l-7 7 7 7 1.4-1.4L7.8 13H20v-2z\'/></svg></button>' +
    '<div id="bottom-left">' +
      '<div id="bars">' +
        '<div class="bar"><div id="health-fill"></div></div>' +
        '<div class="bar"><div id="stamina-fill"></div></div>' +
      '</div>' +
      '<div id="joystick"><div id="joystick-knob"></div></div>' +
    '</div>' +
    '<div id="buttons">' +
      '<button id="btn-money" class="round-btn" aria-label="Money rain">\u{1F4B8}</button>' +
      '<button id="btn-punch" class="round-btn" aria-label="Punch">\u{1F44A}</button>' +
      '<button id="btn-sprint" class="round-btn" aria-label="Sprint">\u26A1</button>' +
      '<button id="btn-jump" class="round-btn big" aria-label="Jump">\u2B06\uFE0F</button>' +
    '</div>' +
    '<button id="btn-enter" class="round-btn big hidden" aria-label="Enter or exit vehicle">\u{1F697}</button>' +
    '<button id="btn-phone" class="round-btn" aria-label="Royal Phone">\u{1F4F1}</button>' +
    '<button id="btn-shoot" class="round-btn big hidden" aria-label="Shoot">\u{1F52B}</button>' +
    '<div id="drive-hud" class="hidden">' +
      '<div id="drive-left">' +
        '<div id="speedo"><span id="speed-value">0</span><small>Km/h</small></div>' +
        '<div class="bar boost"><div id="boost-fill"></div></div>' +
        '<div id="steer-row"><button id="btn-left" class="round-btn" aria-label="Steer left">\u25C0</button>' +
        '<button id="btn-right" class="round-btn" aria-label="Steer right">\u25B6</button></div>' +
      '</div>' +
      '<div id="drive-right">' +
        '<button id="btn-camera" class="round-btn small" aria-label="Camera view">\u{1F4F7}</button>' +
        '<div id="wheelie-row" class="hidden"><button id="btn-wheelie-up" class="round-btn small" aria-label="Wheelie">\u2B06</button>' +
        '<button id="btn-lean" class="round-btn small" aria-label="Lean forward">\u2B07</button></div>' +
        '<div id="pedals"><button id="btn-brake" class="pedal brake" aria-label="Brake or reverse">\u{1F6D1}</button>' +
        '<button id="btn-accel" class="pedal accel" aria-label="Accelerator">\u26A1</button></div>' +
        '<button id="btn-handbrake" class="round-btn small" aria-label="Handbrake">\u270B</button>' +
      '</div>' +
    '</div>' +
    '<div id="phone" class="hidden"><div id="phone-frame">' +
      '<div id="phone-head"><span>\u{1F451} ROYAL PHONE</span><button id="phone-close">\u2715</button></div>' +
      '<div id="phone-apps">' +
        '<button data-app="vehicles">\u{1F697}<span>Vehicles</span></button>' +
        '<button data-app="wardrobe">\u{1F454}<span>Wardrobe</span></button>' +
        '<button data-app="weapon">\u{1F52B}<span>Weapon</span></button>' +
        '<button data-app="bank">\u{1F3E6}<span>Bank</span></button>' +
        '<button data-app="camera">\u{1F4F8}<span>Camera</span></button>' +
        '<button data-app="weather">\u2600\uFE0F<span>Weather</span></button>' +
      '</div><div id="phone-body"></div>' +
    '</div></div>' +
    '<div id="toast" class="hidden"></div>' +
    '<div id="keys-hint">WASD move \u00B7 Shift sprint \u00B7 Space jump \u00B7 F punch \u00B7 R money rain \u00B7 Drag right side: camera</div>';
  document.body.appendChild(hud);

  // Virtual joystick
  const joy = hud.querySelector('#joystick'), knob = hud.querySelector('#joystick-knob');
  let joyId = null;
  function joyMove(e) {
    const r = joy.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const max = r.width / 2 - 8, len = Math.hypot(dx, dy);
    if (len > max) { dx = dx / len * max; dy = dy / len * max; }
    knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    input.joyX = dx / max; input.joyY = dy / max;
  }
  joy.addEventListener('pointerdown', e => { joyId = e.pointerId; joy.setPointerCapture(joyId); joyMove(e); e.preventDefault(); });
  joy.addEventListener('pointermove', e => { if (e.pointerId === joyId) joyMove(e); });
  const joyEnd = e => {
    if (e.pointerId !== joyId) return;
    joyId = null; input.joyX = 0; input.joyY = 0;
    knob.style.transform = 'translate(0,0)';
  };
  joy.addEventListener('pointerup', joyEnd);
  joy.addEventListener('pointercancel', joyEnd);

  function bindButton(id, down, up) {
    const b = hud.querySelector(id);
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('active'); down(); });
    const end = () => { b.classList.remove('active'); if (up) up(); };
    b.addEventListener('pointerup', end);
    b.addEventListener('pointercancel', end);
    b.addEventListener('pointerleave', end);
  }
  bindButton('#btn-jump', () => { input.jumpHeld = true; callbacks.jump(); }, () => { input.jumpHeld = false; });
  bindButton('#btn-punch', () => callbacks.punch());
  bindButton('#btn-money', () => callbacks.moneyRain());
  bindButton('#btn-sprint', () => { input.sprint = true; }, () => { input.sprint = false; });

  bindButton('#btn-enter', () => callbacks.enterExit());
  bindButton('#btn-shoot', () => callbacks.shoot());
  bindButton('#btn-left', () => { input.steer = -1; }, () => { if (input.steer < 0) input.steer = 0; });
  bindButton('#btn-right', () => { input.steer = 1; }, () => { if (input.steer > 0) input.steer = 0; });
  bindButton('#btn-accel', () => { input.accel = true; }, () => { input.accel = false; });
  bindButton('#btn-brake', () => { input.brake = true; }, () => { input.brake = false; });
  bindButton('#btn-handbrake', () => { input.handbrake = true; }, () => { input.handbrake = false; });
  bindButton('#btn-wheelie-up', () => { input.wheelie = 1; }, () => { if (input.wheelie > 0) input.wheelie = 0; });
  bindButton('#btn-lean', () => { input.wheelie = -1; }, () => { if (input.wheelie < 0) input.wheelie = 0; });
  bindButton('#btn-camera', () => callbacks.camera());
  const phoneEl = hud.querySelector('#phone');
  const phoneBody = hud.querySelector('#phone-body');
  hud.querySelector('#btn-phone').addEventListener('pointerdown', e => {
    e.preventDefault(); phoneEl.classList.remove('hidden'); callbacks.phoneOpen('vehicles', phoneBody);
  });
  hud.querySelector('#phone-close').addEventListener('pointerdown', e => {
    e.preventDefault(); phoneEl.classList.add('hidden');
  });
  hud.querySelectorAll('#phone-apps button').forEach(b => {
    b.addEventListener('pointerdown', e => { e.preventDefault(); callbacks.phoneOpen(b.dataset.app, phoneBody); });
  });
  phoneEl.addEventListener('pointerdown', e => { if (e.target === phoneEl) phoneEl.classList.add('hidden'); });
  const musicBtn = hud.querySelector('#music-btn');
  musicBtn.addEventListener('pointerdown', e => {
    e.preventDefault();
    musicBtn.style.opacity = toggleMusic() ? '1' : '0.55';
  });

  const healthFill = hud.querySelector('#health-fill');
  const staminaFill = hud.querySelector('#stamina-fill');
  const map = hud.querySelector('#minimap').getContext('2d');

  const enterBtn = hud.querySelector('#btn-enter');
  const driveHud = hud.querySelector('#drive-hud');
  const speedValue = hud.querySelector('#speed-value');
  const boostFill = hud.querySelector('#boost-fill');
  const wheelieRow = hud.querySelector('#wheelie-row');
  const toastEl = hud.querySelector('#toast');
  let toastTimer = null;
  return {
    input,
    setEnterVisible(v, label) {
      enterBtn.classList.toggle('hidden', !v);
      if (label) enterBtn.textContent = label;
    },
    setDriving(v, isBike) {
      driveHud.classList.toggle('hidden', !v);
      hud.querySelector('#bottom-left').classList.toggle('hidden', v);
      hud.querySelector('#buttons').classList.toggle('hidden', v);
      wheelieRow.classList.toggle('hidden', !isBike);
    },
    setSpeed(kmh, boost) {
      speedValue.textContent = Math.round(Math.abs(kmh));
      boostFill.style.width = Math.max(0, Math.min(100, boost)) + '%';
    },
    toast(msg) {
      toastEl.textContent = msg; toastEl.classList.remove('hidden');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2600);
    },
    closePhone() { phoneEl.classList.add('hidden'); },
    openPhone(app) { phoneEl.classList.remove('hidden'); callbacks.phoneOpen(app, phoneBody); },
    setShootVisible(v) { hud.querySelector('#btn-shoot').classList.toggle('hidden', !v); },
    setBars(health, stamina) {
      healthFill.style.width = Math.max(0, Math.min(100, health)) + '%';
      staminaFill.style.width = Math.max(0, Math.min(100, stamina)) + '%';
    },
    drawMinimap(player, heading, cub, landmarks) {
      const S = 132, C = S / 2, scale = C / 105; // world radius -> radar
      map.clearRect(0, 0, S, S);
      map.save();
      map.beginPath(); map.arc(C, C, C - 2, 0, Math.PI * 2); map.clip();
      map.fillStyle = 'rgba(140,216,250,0.95)'; map.fillRect(0, 0, S, S);        // ocean
      map.fillStyle = 'rgba(168,224,170,0.95)';                                    // island
      map.beginPath(); map.arc(C, C, 92 * scale, 0, Math.PI * 2); map.fill();
      map.strokeStyle = 'rgba(40,42,48,0.9)'; map.lineWidth = 5;                // main road
      map.beginPath(); map.moveTo(C, C + 28 * scale); map.lineTo(C, S); map.stroke();
      map.fillStyle = '#f5cf5e';                                                // mansion icon
      map.fillRect(C - 13, C - 52 * scale, 26, 13);
      map.font = '11px serif'; map.textAlign = 'center';
      map.fillText('\u{1F3F0}', C, C - 52 * scale - 3);
      if (landmarks) for (const lm of landmarks) {
        map.font = '12px serif'; map.textAlign = 'center';
        map.fillText(lm.icon, C + lm.x * scale, C + lm.z * scale + 4);
      }
      map.fillStyle = '#fff';                                                   // cub dot
      map.beginPath(); map.arc(C + cub.x * scale, C + cub.z * scale, 3, 0, Math.PI * 2); map.fill();
      // Player arrow (north = -z = up)
      map.save();
      map.translate(C + player.x * scale, C + player.z * scale);
      map.rotate(Math.PI - heading);
      map.fillStyle = '#ffdf4d'; map.strokeStyle = '#111'; map.lineWidth = 1;
      map.beginPath(); map.moveTo(0, -8); map.lineTo(5.5, 6); map.lineTo(0, 3); map.lineTo(-5.5, 6);
      map.closePath(); map.fill(); map.stroke();
      map.restore();
      map.restore();
      map.strokeStyle = 'rgba(212,175,55,0.95)'; map.lineWidth = 3;
      map.beginPath(); map.arc(C, C, C - 2, 0, Math.PI * 2); map.stroke();
      map.fillStyle = '#fff'; map.font = '900 13px system-ui'; map.textAlign = 'center';
      map.fillText('N', C, 15);
    },
  };
}
