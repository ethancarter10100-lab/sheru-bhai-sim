# 🦁 Sheru Bhai — Royal Lion Simulator

3D open-world browser game: a luxury royal white lion life simulator —
marble mansion, supercars, superbikes, minimap, mobile touch controls.
Built phase by phase with Three.js + Vite + Vanilla JS.

**Live:** https://ethancarter10100-lab.github.io/sheru-bhai-sim/

## Run locally
```bash
npm install
npm run dev
```

## Structure
- `src/world/` — sky, ground, mansion, roads, props
- `src/entities/` — Sheru Bhai (lion), NPCs
- `src/vehicles/` — supercars, superbikes, driving
- `src/ui/` — HUD, minimap, touch controls, menus
- `src/audio/` — engine, roar, ambience
- `public/models/` — GLB models

## Phases
- [x] Phase 0 — Setup: Vite + Three.js, folders, GitHub Pages auto-deploy, test scene
- [x] Phase 1 — Coastal island, marble mansion + fountain + auto gate, Sheru Bhai + cub, third-person camera, mobile HUD/minimap/money rain
- [x] Phase 2 — Gold supercar/SUV, silver superbike, enter/exit, driving HUD, camera modes
- [x] Phase 3 — Royal Phone: vehicle spawn (incl. helicopter), wardrobe/armor flight, bank, weather, localStorage
- [x] Phase 4 — Showroom + Secret Dam landmarks, coin waterfall, panther bodyguards, procedural audio
- [x] Phase 5 — PBR stylized meshes, loading screen, mobile optimization, PWA manifest + service worker
- [ ] Phase 5 — Polish: audio, day cycle, performance

Created by Sumit Gurung.
