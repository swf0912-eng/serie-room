import * as THREE from 'three';
import {
  makeWoodMaps, makePlasterMaps, makeFabricMaps, makeRugMaps, makeMetalMaps,
  pbrMaterial, makeContactShadow
} from './room-graphics.js';

// Original cozy room floor was ~5.3 x 4.8. Scale linear size by sqrt(5)
// so the new floor area is about 5x, with furniture kept at human scale.
const AREA_SCALE = Math.sqrt(5);
const ROOM = {
  minX: -2.55 * AREA_SCALE,
  maxX: 2.55 * AREA_SCALE,
  minZ: -2.25 * AREA_SCALE,
  maxZ: 2.35 * AREA_SCALE,
  wallH: 2.92,
  areaScale: AREA_SCALE
};
ROOM.width = ROOM.maxX - ROOM.minX;
ROOM.depth = ROOM.maxZ - ROOM.minZ;

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  t.needsUpdate = true;
  return t;
}

function sunsetTex() {
  return canvasTex(1024, 640, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#4a2f6e');
    g.addColorStop(0.22, '#c45a62');
    g.addColorStop(0.4, '#f08a4a');
    g.addColorStop(0.54, '#f6c36a');
    g.addColorStop(0.62, '#f3d39a');
    g.addColorStop(0.64, '#3d5274');
    g.addColorStop(1, '#1a2438');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const sun = ctx.createRadialGradient(w * 0.64, h * 0.5, 8, w * 0.64, h * 0.5, 78);
    sun.addColorStop(0, '#fff4c8');
    sun.addColorStop(0.35, '#ffd27a');
    sun.addColorStop(1, 'rgba(255,180,90,0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,214,150,.22)';
    ctx.fillRect(0, h * 0.62, w, 22);
    const buildings = [18, 52, 86, 128, 168, 214, 258, 304, 352, 398, 446, 498, 548, 604, 658, 712, 768, 824, 878, 934];
    buildings.forEach((x, i) => {
      const bh = 48 + (i * 19) % 92;
      ctx.fillStyle = i % 3 === 0 ? '#151c2c' : '#1c2538';
      ctx.fillRect(x, h * 0.62 - bh, 28 + (i % 4) * 7, bh + 48);
      for (let wy = h * 0.62 - bh + 8; wy < h * 0.62 - 4; wy += 11) {
        for (let wx = x + 5; wx < x + 22; wx += 8) {
          ctx.fillStyle = ((wx + wy + i) % 5 === 0) ? '#f6d27a' : '#243044';
          ctx.fillRect(wx, wy, 4, 6);
        }
      }
    });
    ctx.fillStyle = 'rgba(255,186,110,.08)';
    ctx.fillRect(0, 0, w, h);
  });
}

function posterTex(kind) {
  return canvasTex(256, 320, (ctx, w, h) => {
    ctx.fillStyle = kind === 'rpg' ? '#2b4a78' : kind === 'castle' ? '#3a2a58' : '#243028';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f2d48a';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(kind === 'rpg' ? 'PIXEL QUEST' : kind === 'castle' ? 'SKY KEEP' : 'NIGHT CAT', 28, 36);
    if (kind === 'rpg') {
      ctx.fillStyle = '#7ec8e3';
      ctx.fillRect(40, 70, 176, 90);
      ctx.fillStyle = '#3d7a3a';
      ctx.fillRect(40, 140, 176, 40);
      ctx.fillStyle = '#f2c14e';
      ctx.fillRect(70, 168, 18, 28);
      ctx.fillStyle = '#d94b4b';
      ctx.fillRect(150, 160, 22, 36);
    } else if (kind === 'castle') {
      ctx.fillStyle = '#8ab4e8';
      ctx.fillRect(0, 50, w, 160);
      ctx.fillStyle = '#d9c7a0';
      ctx.fillRect(70, 120, 110, 90);
      ctx.fillRect(60, 90, 28, 120);
      ctx.fillRect(168, 90, 28, 120);
      ctx.fillStyle = '#c45c4a';
      ctx.beginPath(); ctx.moveTo(60, 90); ctx.lineTo(74, 62); ctx.lineTo(88, 90); ctx.fill();
      ctx.beginPath(); ctx.moveTo(168, 90); ctx.lineTo(182, 62); ctx.lineTo(196, 90); ctx.fill();
    } else {
      ctx.fillStyle = '#1a2030';
      ctx.fillRect(0, 50, w, 200);
      ctx.fillStyle = '#f0c36a';
      ctx.beginPath(); ctx.arc(190, 90, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8a15a';
      ctx.fillRect(70, 170, 90, 50);
      ctx.fillStyle = '#f4efe6';
      ctx.fillRect(88, 150, 28, 28);
    }
    ctx.strokeStyle = '#6a4a2a';
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, w - 14, h - 14);
  });
}

function pegTex() {
  return canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#c4a06a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#8a6840';
    for (let y = 16; y < h; y += 22) {
      for (let x = 16; x < w; x += 22) {
        ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fill();
      }
    }
  });
}

function screenTex(code) {
  return canvasTex(256, 160, (ctx, w, h) => {
    ctx.fillStyle = code ? '#0f1724' : '#1a3048';
    ctx.fillRect(0, 0, w, h);
    if (code) {
      const cols = ['#7dcea0', '#85c1e9', '#f5b041', '#ec7063'];
      for (let i = 0; i < 12; i++) {
        ctx.fillStyle = cols[i % cols.length];
        ctx.fillRect(12, 12 + i * 12, 40 + (i * 17) % 160, 6);
      }
    } else {
      ctx.fillStyle = '#6fbf73';
      ctx.fillRect(0, 90, w, 70);
      ctx.fillStyle = '#f2d48a';
      ctx.fillRect(90, 50, 70, 50);
      ctx.fillStyle = '#c0392b';
      ctx.beginPath(); ctx.moveTo(80, 50); ctx.lineTo(125, 22); ctx.lineTo(170, 50); ctx.fill();
    }
  });
}

function mat(color, opts = {}) {
  return pbrMaterial(color, {
    map: opts.map || null,
    roughnessMap: opts.roughnessMap || null,
    normalMap: opts.normalMap || null
  }, opts);
}

function box(w, h, d, material, x, y, z, cast = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = true;
  return m;
}

function cyl(rt, rb, h, material, x, y, z, seg = 12) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function plant(x, y, z, scale = 1, trailing = false) {
  const g = new THREE.Group();
  const pot = cyl(0.07 * scale, 0.055 * scale, 0.1 * scale, mat(0xd9cfc2), 0, 0.05 * scale, 0, 10);
  g.add(pot);
  const leafMat = mat(0x3f7a45, { roughness: 0.78, envMapIntensity: 0.35 });
  const n = trailing ? 7 : 5;
  for (let i = 0; i < n; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.07 * scale, 8, 6), leafMat);
    const a = (i / n) * Math.PI * 2;
    leaf.position.set(Math.cos(a) * 0.06 * scale, 0.14 * scale + (i % 3) * 0.03 * scale, Math.sin(a) * 0.06 * scale);
    leaf.scale.set(1, trailing ? 1.6 : 0.8, 0.7);
    leaf.castShadow = true;
    g.add(leaf);
  }
  if (trailing) {
    for (let i = 0; i < 5; i++) {
      const vine = new THREE.Mesh(new THREE.SphereGeometry(0.035 * scale, 6, 5), leafMat);
      vine.position.set(-0.02 * scale, -0.04 * scale - i * 0.07 * scale, 0.06 * scale);
      g.add(vine);
    }
  }
  g.position.set(x, y, z);
  return g;
}

function collider(minX, maxX, minZ, maxZ, name) {
  return { minX, maxX, minZ, maxZ, name };
}

function makeCat() {
  const cat = new THREE.Group();
  const fur = mat(0xf0d2a8, { roughness: 0.9 });
  const furD = mat(0xc46a2e, { roughness: 0.9 });
  const furW = mat(0xf7f1e6, { roughness: 0.9 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), fur);
  body.scale.set(1.45, 0.72, 0.95);
  cat.add(body);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), furW);
  belly.position.set(0.02, -0.03, 0.04);
  cat.add(belly);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), fur);
  head.position.set(0.16, 0.05, 0.05);
  cat.add(head);
  const earL = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.06, 6), furD);
  earL.position.set(0.14, 0.13, 0.02); cat.add(earL);
  const earR = earL.clone(); earR.position.set(0.2, 0.13, 0.08); cat.add(earR);
  const patch = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), furD);
  patch.position.set(-0.05, 0.06, 0.02);
  cat.add(patch);
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), furD);
  tail.scale.set(2.2, 0.7, 0.7);
  tail.position.set(-0.16, 0.02, -0.04);
  cat.add(tail);
  return cat;
}

function tagInteract(obj, id) {
  obj.userData.interactId = id;
  obj.traverse((o) => { o.userData.interactId = id; });
  return obj;
}

function makeBookshelf(darkWood, trimMat, bookCols, depth = 1.7) {
  const shelf = new THREE.Group();
  shelf.add(box(0.4, 2.2, depth, darkWood, 0, 1.1, 0));
  const rows = 5;
  for (let i = 0; i < rows; i++) shelf.add(box(0.08, 0.03, depth - 0.08, trimMat, 0.21, 0.28 + i * 0.4, 0));
  const cols = Math.max(7, Math.round(depth / 0.16));
  for (let row = 0; row < 4; row++) {
    for (let b = 0; b < cols; b++) {
      const bh = 0.22 + (b % 3) * 0.03;
      const z = -depth / 2 + 0.16 + b * ((depth - 0.28) / Math.max(1, cols - 1));
      shelf.add(box(0.1, bh, 0.12, mat(bookCols[(row + b) % bookCols.length]), 0.23, 0.32 + row * 0.4 + bh / 2, z));
    }
  }
  [[-0.45, 0x7aa2d6], [-0.15, 0xe8a0b0], [0.18, 0xf0d080], [0.48, 0x9ad0a8]].forEach(([z, c]) => {
    shelf.add(cyl(0.035, 0.04, 0.12, mat(c), 0.23, 2.0, z, 8));
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), mat(0xf0d2b8));
    head.position.set(0.23, 2.09, z);
    shelf.add(head);
  });
  return shelf;
}

export function buildCozyRoom(scene) {
  const root = new THREE.Group();
  root.name = 'cozyRoom';
  scene.add(root);

  const woodFloorMaps = makeWoodMaps({ base: [176, 118, 68], dark: [98, 58, 30], plankH: 38, satin: 0.46, repeat: [4.4, 4.0] });
  const woodFurnMaps = makeWoodMaps({ base: [122, 78, 44], dark: [68, 40, 22], plankH: 64, satin: 0.42, repeat: [1.6, 1.6] });
  const plasterMaps = makePlasterMaps({ repeat: [2.8, 1.8] });
  const fabricMaps = makeFabricMaps({ color: [127, 148, 120], repeat: [2.8, 2.8] });
  const fabricWarmMaps = makeFabricMaps({ color: [196, 164, 132], repeat: [2.6, 2.6] });
  const curtainMaps = makeFabricMaps({ color: [214, 186, 150], repeat: [1.8, 2.4], weave: 9 });
  const rugMaps = makeRugMaps();
  const metalMaps = makeMetalMaps();
  const wallMat = mat(0xf0e2d0, { ...plasterMaps, roughness: 0.9, envMapIntensity: 0.35, normalScale: 0.42 });
  const trimMat = mat(0x6b4630, { ...woodFurnMaps, roughness: 0.48, envMapIntensity: 0.7 });
  const darkWood = mat(0xc4a07a, { ...woodFurnMaps, roughness: 0.46, envMapIntensity: 0.78, normalScale: 0.5 });
  const fabric = mat(0xffffff, { ...fabricMaps, roughness: 0.92, envMapIntensity: 0.28 });
  const fabricWarm = mat(0xffffff, { ...fabricWarmMaps, roughness: 0.9, envMapIntensity: 0.3 });
  const curtainMat = mat(0xffffff, { ...curtainMaps, roughness: 0.88, envMapIntensity: 0.32, side: THREE.DoubleSide });
  const black = mat(0x1a1a1e, { ...metalMaps, roughness: 0.38, metalness: 0.42, envMapIntensity: 1.05 });
  const bookCols = [0x8b3a3a, 0x2f4d6e, 0xc4a15a, 0x3d5c45, 0x6b3f6e, 0xd9d0c1];

  const floorW = ROOM.width + 0.2;
  const floorD = ROOM.depth + 0.2;
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(floorW, floorD),
    mat(0xffffff, { ...woodFloorMaps, roughness: 0.5, envMapIntensity: 0.72, normalScale: 0.62 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.3), mat(0xffffff, { ...rugMaps, roughness: 0.94, envMapIntensity: 0.22, normalScale: 0.7 }));
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0.2, 0.008, 0.35);
  rug.receiveShadow = true;
  root.add(rug);
  const loungeRug = new THREE.Mesh(new THREE.CircleGeometry(1.55, 28), mat(0xffffff, { ...rugMaps, roughness: 0.94, envMapIntensity: 0.22, normalScale: 0.7 }));
  loungeRug.rotation.x = -Math.PI / 2;
  loungeRug.position.set(3.55, 0.007, 1.55);
  loungeRug.receiveShadow = true;
  root.add(loungeRug);

  const leftWall = box(0.1, ROOM.wallH, ROOM.depth + 0.12, wallMat, ROOM.minX, ROOM.wallH / 2, (ROOM.minZ + ROOM.maxZ) / 2, false);
  const backWall = box(ROOM.width + 0.12, ROOM.wallH, 0.1, wallMat, (ROOM.minX + ROOM.maxX) / 2, ROOM.wallH / 2, ROOM.minZ, false);
  leftWall.userData.wall = 'left';
  backWall.userData.wall = 'back';
  leftWall.name = 'wallLeft';
  backWall.name = 'wallBack';
  root.add(leftWall, backWall);
  root.add(box(0.12, 0.09, ROOM.depth + 0.12, trimMat, ROOM.minX + 0.03, 0.045, (ROOM.minZ + ROOM.maxZ) / 2, false));
  root.add(box(ROOM.width + 0.12, 0.09, 0.12, trimMat, (ROOM.minX + ROOM.maxX) / 2, 0.045, ROOM.minZ + 0.03, false));

  const shelf = makeBookshelf(darkWood, trimMat, bookCols, 2.15);
  shelf.position.set(ROOM.minX + 0.32, 0, -1.35);
  shelf.userData.cameraOccluder = 'shelf';
  tagInteract(shelf, 'shelf');
  root.add(shelf);
  root.add(plant(ROOM.minX + 0.38, 2.22, -2.15, 1.2, true));
  root.add(plant(ROOM.minX + 0.38, 2.22, -0.55, 0.95, false));

  const shelf2 = makeBookshelf(darkWood, trimMat, bookCols, 1.35);
  shelf2.position.set(ROOM.minX + 0.32, 0, 1.55);
  shelf2.userData.cameraOccluder = 'shelf';
  tagInteract(shelf2, 'shelf');
  root.add(shelf2);

  const deskX = -3.55, deskZ = ROOM.minZ + 0.72;
  const desk = new THREE.Group();
  desk.add(box(1.7, 0.06, 0.74, darkWood, 0, 0.74, 0));
  desk.add(box(0.08, 0.72, 0.66, darkWood, -0.76, 0.36, 0));
  desk.add(box(0.38, 0.62, 0.54, mat(0x2a2d33), 0.58, 0.31, 0.02));
  for (let i = 0; i < 3; i++) desk.add(box(0.34, 0.04, 0.5, mat(0x3a3e46), 0.58, 0.18 + i * 0.16, 0.02));
  const monMat = mat(0x111318, { roughness: 0.35 });
  const screens = [];
  [-0.32, 0.32].forEach((x, i) => {
    desk.add(box(0.54, 0.32, 0.03, monMat, x, 1.04, 0.2));
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.28), mat(0xffffff, { map: screenTex(i === 1), emissive: 0x88aacc, emissiveIntensity: 0.45 }));
    screen.position.set(x, 1.04, 0.218);
    desk.add(screen);
    screens.push(screen);
    tagInteract(screen, 'monitors');
    desk.add(box(0.04, 0.16, 0.04, black, x, 0.85, 0.18));
  });
  desk.add(box(0.46, 0.02, 0.15, black, -0.08, 0.78, -0.14));
  desk.add(cyl(0.035, 0.03, 0.08, mat(0xf2efe8), 0.48, 0.8, -0.12, 10));
  desk.position.set(deskX, 0, deskZ);
  desk.userData.cameraOccluder = 'desk';
  tagInteract(desk, 'desk');
  root.add(desk);

  const chair = new THREE.Group();
  const chairMat = mat(0x2c3038, { roughness: 0.55 });
  chair.add(box(0.42, 0.08, 0.42, chairMat, 0, 0.46, 0));
  chair.add(box(0.42, 0.5, 0.08, chairMat, 0, 0.74, 0.18));
  chair.add(box(0.08, 0.08, 0.28, black, -0.24, 0.58, 0));
  chair.add(box(0.08, 0.08, 0.28, black, 0.24, 0.58, 0));
  chair.add(cyl(0.03, 0.03, 0.28, mat(0x444850, { metalness: 0.5 }), 0, 0.28, 0, 8));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const arm = box(0.22, 0.03, 0.04, black, Math.cos(a) * 0.12, 0.08, Math.sin(a) * 0.12);
    arm.rotation.y = -a;
    chair.add(arm);
    chair.add(cyl(0.025, 0.025, 0.04, black, Math.cos(a) * 0.22, 0.03, Math.sin(a) * 0.22, 8));
  }
  chair.position.set(deskX + 0.04, 0, deskZ + 0.68);
  chair.rotation.y = 0.12;
  chair.userData.cameraSoftOccluder = 'chair';
  tagInteract(chair, 'chair');
  root.add(chair);

  const pc = new THREE.Group();
  pc.add(box(0.22, 0.46, 0.42, mat(0x1c1e24, { metalness: 0.35, roughness: 0.4 }), 0, 0.23, 0));
  const fanGlow = mat(0xffb15a, { emissive: 0xff8a2a, emissiveIntensity: 1.4, roughness: 0.3 });
  pc.add(cyl(0.055, 0.055, 0.02, fanGlow, 0.112, 0.32, 0.08, 16));
  pc.add(cyl(0.055, 0.055, 0.02, fanGlow, 0.112, 0.16, 0.08, 16));
  pc.position.set(deskX + 1.05, 0, deskZ - 0.08);
  root.add(pc);

  const peg = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 0.95), mat(0xffffff, { map: pegTex() }));
  peg.position.set(deskX, 1.78, ROOM.minZ + 0.06);
  root.add(peg);
  root.add(box(0.18, 0.16, 0.04, black, deskX - 0.38, 1.84, ROOM.minZ + 0.1));
  root.add(box(1.4, 0.04, 0.18, darkWood, deskX, 2.32, ROOM.minZ + 0.14));
  const ledStrip = box(1.32, 0.015, 0.03, mat(0xffd9a0, { emissive: 0xffb45a, emissiveIntensity: 2.2 }), deskX, 2.29, ROOM.minZ + 0.22, false);
  tagInteract(ledStrip, 'led');
  root.add(ledStrip);
  root.add(plant(deskX - 0.48, 2.34, ROOM.minZ + 0.16, 0.75, true));
  root.add(box(0.12, 0.16, 0.1, mat(0x6ea0d8), deskX + 0.48, 2.42, ROOM.minZ + 0.16));

  const posterL = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 1.08), mat(0xffffff, { map: posterTex('castle') }));
  posterL.rotation.y = Math.PI / 2;
  posterL.position.set(ROOM.minX + 0.06, 1.62, 0.15);
  root.add(posterL);
  const posterL2 = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.78), mat(0xffffff, { map: posterTex('rpg') }));
  posterL2.rotation.y = Math.PI / 2;
  posterL2.position.set(ROOM.minX + 0.06, 1.55, 2.55);
  root.add(posterL2);

  const winX = 1.55, winZ = ROOM.minZ + 0.06;
  const win = new THREE.Group();
  win.add(box(2.55, 1.62, 0.07, darkWood, 0, 0, 0));
  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(2.32, 1.4),
    new THREE.MeshBasicMaterial({ map: sunsetTex() })
  );
  sky.position.z = 0.02;
  win.add(sky);
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(2.32, 1.4),
    new THREE.MeshPhysicalMaterial({
      color: 0xf4efe6,
      map: null,
      roughness: 0.06,
      metalness: 0.02,
      transmission: 0,
      transparent: true,
      opacity: 0.18,
      envMapIntensity: 1.35,
      clearcoat: 0.7,
      clearcoatRoughness: 0.08,
      emissive: 0xffaa66,
      emissiveIntensity: 0.12
    })
  );
  glass.position.z = 0.045;
  win.add(glass);
  const blinds = [];
  for (let i = 0; i < 8; i++) {
    const slat = box(2.32, 0.028, 0.02, mat(0xd8c4a4, { roughness: 0.62, envMapIntensity: 0.4 }), 0, 0.58 - i * 0.15, 0.055, false);
    win.add(slat);
    blinds.push(slat);
  }
  win.position.set(winX, 1.72, winZ);
  tagInteract(win, 'window');
  root.add(win);
  const curtainL = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 1.72), curtainMat);
  curtainL.position.set(winX - 1.42, 1.68, ROOM.minZ + 0.16);
  curtainL.rotation.y = 0.18;
  curtainL.castShadow = true;
  root.add(curtainL);
  const curtainR = curtainL.clone();
  curtainR.position.set(winX + 1.42, 1.68, ROOM.minZ + 0.16);
  curtainR.rotation.y = -0.18;
  root.add(curtainR);

  const p1 = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.62), mat(0xffffff, { map: posterTex('rpg') }));
  p1.position.set(4.15, 1.95, ROOM.minZ + 0.06);
  root.add(p1);
  const p2 = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.54), mat(0xffffff, { map: posterTex('cat') }));
  p2.position.set(4.22, 1.22, ROOM.minZ + 0.06);
  root.add(p2);
  const p3 = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.6), mat(0xffffff, { map: posterTex('castle') }));
  p3.position.set(-0.55, 1.88, ROOM.minZ + 0.06);
  root.add(p3);

  const beanX = 3.55, beanZ = 1.45;
  const bean = new THREE.Mesh(new THREE.SphereGeometry(0.52, 18, 14), fabric);
  bean.scale.set(1.18, 0.64, 1.08);
  bean.position.set(beanX, 0.3, beanZ);
  bean.castShadow = true;
  bean.receiveShadow = true;
  tagInteract(bean, 'beanbag');
  root.add(bean);
  const cat = makeCat();
  cat.position.set(beanX - 0.03, 0.54, beanZ - 0.03);
  cat.rotation.y = -0.6;
  tagInteract(cat, 'beanbag');
  root.add(cat);
  const catTail = cat.children[cat.children.length - 1];
  const cushion = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), mat(0xf2efe6));
  cushion.scale.set(1.1, 0.55, 1);
  cushion.position.set(beanX + 0.28, 0.5, beanZ - 0.14);
  root.add(cushion);

  root.add(cyl(0.22, 0.22, 0.04, darkWood, beanX + 0.85, 0.42, beanZ + 0.55, 16));
  root.add(cyl(0.03, 0.035, 0.4, darkWood, beanX + 0.85, 0.2, beanZ + 0.55, 8));
  root.add(cyl(0.035, 0.03, 0.07, mat(0xf4f0ea), beanX + 0.85, 0.48, beanZ + 0.55, 10));
  root.add(box(0.12, 0.02, 0.16, mat(0x6b4a32), beanX + 0.76, 0.45, beanZ + 0.4));

  const lampX = ROOM.maxX - 0.55, lampZ = 0.15;
  const lamp = new THREE.Group();
  lamp.add(cyl(0.13, 0.15, 0.03, darkWood, 0, 0.02, 0, 12));
  lamp.add(cyl(0.016, 0.016, 1.28, mat(0x3a2a20), 0, 0.66, 0, 8));
  const shadeMat = mat(0xf3e0b8, { emissive: 0xffc878, emissiveIntensity: 0.72, roughness: 0.74, envMapIntensity: 0.25, side: THREE.DoubleSide });
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.21, 0.24, 16, 1, true), shadeMat);
  shade.position.set(0, 1.36, 0);
  lamp.add(shade);
  const lampSwitch = box(0.05, 0.08, 0.03, mat(0xd8c49a, { metalness: 0.2 }), 0.04, 1.12, 0.02);
  lamp.add(lampSwitch);
  lamp.position.set(lampX, 0, lampZ);
  tagInteract(lamp, 'lamp');
  root.add(lamp);

  root.add(plant(ROOM.maxX - 0.55, 0, 2.55, 1.25, false));
  root.add(plant(0.15, 0, ROOM.minZ + 0.28, 0.95, false));
  root.add(plant(ROOM.maxX - 0.7, 0, ROOM.minZ + 0.45, 1.05, false));
  root.add(plant(-1.85, 0, 2.85, 1.1, false));
  root.add(plant(winX - 1.55, 0, ROOM.minZ + 0.38, 1.0, false));

  const gamepad = box(0.16, 0.03, 0.1, black, 2.55, 0.58, ROOM.maxZ - 0.78);
  tagInteract(gamepad, 'tv');
  root.add(gamepad);

  const consoleX = -1.55, consoleZ = ROOM.maxZ - 0.55;
  const consoleG = new THREE.Group();
  consoleG.add(box(1.55, 0.44, 0.4, darkWood, 0, 0.22, 0));
  for (let i = 0; i < 6; i++) consoleG.add(box(0.07, 0.2, 0.14, mat(bookCols[i]), -0.58 + i * 0.1, 0.54, 0));
  consoleG.add(box(0.16, 0.14, 0.16, mat(0x5aa05a), 0.22, 0.52, 0));
  consoleG.add(box(0.12, 0.12, 0.12, mat(0xe8e0d4), 0.48, 0.51, 0.02));
  consoleG.position.set(consoleX, 0, consoleZ);
  root.add(consoleG);
  root.add(plant(consoleX - 0.55, 0.44, consoleZ, 0.75, false));

  // Sofa + coffee table reading nook
  const sofaX = -3.35, sofaZ = 3.15;
  const sofa = new THREE.Group();
  sofa.add(box(1.85, 0.38, 0.78, fabricWarm, 0, 0.28, 0));
  sofa.add(box(1.85, 0.42, 0.16, fabricWarm, 0, 0.62, 0.32));
  sofa.add(box(0.16, 0.32, 0.78, fabricWarm, -0.92, 0.5, 0));
  sofa.add(box(0.16, 0.32, 0.78, fabricWarm, 0.92, 0.5, 0));
  sofa.add(box(0.42, 0.12, 0.32, mat(0xf0e2cc), -0.4, 0.52, -0.08));
  sofa.add(box(0.38, 0.12, 0.3, mat(0xd9c4a4), 0.38, 0.52, -0.06));
  sofa.position.set(sofaX, 0, sofaZ);
  tagInteract(sofa, 'sofa');
  root.add(sofa);
  root.add(plant(sofaX - 1.35, 0, sofaZ - 0.15, 0.95, false));
  const throwPillow = box(0.44, 0.14, 0.34, mat(0xc45c4a, { roughness: 0.9 }), sofaX - 0.62, 0.56, sofaZ + 0.12);
  throwPillow.rotation.y = 0.3;
  tagInteract(throwPillow, 'sofaLie');
  root.add(throwPillow);
  const floorCushion = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), mat(0xd9b48a, { roughness: 0.95 }));
  floorCushion.scale.set(1.15, 0.42, 1.05);
  floorCushion.position.set(sofaX + 1.35, 0.1, sofaZ + 0.15);
  floorCushion.castShadow = true;
  tagInteract(floorCushion, 'floorSit');
  root.add(floorCushion);
  const coffeeTable = new THREE.Group();
  coffeeTable.add(cyl(0.38, 0.38, 0.05, darkWood, sofaX + 0.15, 0.32, sofaZ - 1.28, 18));
  coffeeTable.add(cyl(0.05, 0.06, 0.3, darkWood, sofaX + 0.15, 0.15, sofaZ - 1.28, 10));
  const coffeeBook = box(0.2, 0.035, 0.26, mat(0x8b3a3a), sofaX + 0.02, 0.365, sofaZ - 1.35);
  coffeeBook.rotation.y = 0.35;
  coffeeTable.add(coffeeBook);
  coffeeTable.add(cyl(0.03, 0.028, 0.07, mat(0xf4f0ea), sofaX + 0.28, 0.38, sofaZ - 1.18, 10));
  tagInteract(coffeeTable, 'read');
  root.add(coffeeTable);

  // Low media cabinet on the right-front
  const mediaX = 2.55, mediaZ = ROOM.maxZ - 0.62;
  const media = new THREE.Group();
  media.add(box(1.45, 0.48, 0.4, darkWood, 0, 0.24, 0));
  media.add(box(0.7, 0.08, 0.08, black, 0, 0.56, 0));
  media.add(box(0.55, 0.32, 0.04, mat(0x111318), 0, 0.78, -0.02));
  const tvMat = mat(0xffffff, { map: screenTex(false), emissive: 0x88aacc, emissiveIntensity: 0.35 });
  const tv = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.28), tvMat);
  tv.position.set(0, 0.78, 0.01);
  media.add(tv);
  media.position.set(mediaX, 0, mediaZ);
  tagInteract(media, 'tv');
  root.add(media);
  const tvCushion = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), mat(0xc4a484, { roughness: 0.95 }));
  tvCushion.scale.set(1.25, 0.38, 1.05);
  tvCushion.position.set(mediaX, 0.1, mediaZ - 0.95);
  tvCushion.castShadow = true;
  tagInteract(tvCushion, 'tv');
  root.add(tvCushion);

  // Vinyl / lo-fi corner along the right wall
  const vinylX = ROOM.maxX - 1.15, vinylZ = -2.55;
  const vinyl = new THREE.Group();
  vinyl.add(box(0.72, 0.52, 0.46, darkWood, 0, 0.26, 0));
  vinyl.add(box(0.66, 0.04, 0.4, mat(0x3a2a20), 0, 0.54, 0));
  const platter = cyl(0.16, 0.16, 0.018, mat(0x1a1a1e, { metalness: 0.35, roughness: 0.4 }), 0, 0.57, 0.02, 24);
  vinyl.add(platter);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.008, 28), mat(0x1c1c22, { roughness: 0.35, metalness: 0.15 }));
  disc.position.set(0, 0.585, 0.02);
  vinyl.add(disc);
  const label = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.01, 16), mat(0xc45c4a, { roughness: 0.6 }));
  label.position.set(0, 0.59, 0.02);
  vinyl.add(label);
  vinyl.add(box(0.18, 0.012, 0.02, mat(0xc9a45c, { metalness: 0.4 }), 0.16, 0.6, -0.08));
  const vinylLed = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), mat(0x3a2a20, { emissive: 0x221108, emissiveIntensity: 0.2 }));
  vinylLed.position.set(-0.26, 0.56, 0.16);
  vinyl.add(vinylLed);
  vinyl.add(box(0.16, 0.22, 0.14, mat(0x4a3020), -0.42, 0.63, 0));
  vinyl.add(box(0.16, 0.22, 0.14, mat(0x4a3020), 0.42, 0.63, 0));
  vinyl.position.set(vinylX, 0, vinylZ);
  tagInteract(vinyl, 'vinyl');
  root.add(vinyl);

  // Full-length mirror dressing corner
  const mirrorX = ROOM.minX + 0.72, mirrorZ = 3.55;
  const mirror = new THREE.Group();
  mirror.add(box(0.08, 1.72, 0.52, darkWood, 0, 0.9, 0));
  const glassM = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 1.58), new THREE.MeshPhysicalMaterial({
    color: 0xd5e4f2, roughness: 0.04, metalness: 0.92, envMapIntensity: 1.45,
    clearcoat: 1, clearcoatRoughness: 0.04, emissive: 0x88aacc, emissiveIntensity: 0.08
  }));
  glassM.rotation.y = Math.PI / 2;
  glassM.position.set(0.05, 0.92, 0);
  mirror.add(glassM);
  mirror.add(box(0.42, 0.04, 0.42, darkWood, 0.12, 0.02, 0));
  mirror.position.set(mirrorX, 0, mirrorZ);
  tagInteract(mirror, 'mirror');
  root.add(mirror);

  // Coffee & tea bar on the back-right
  const teaX = 3.85, teaZ = ROOM.minZ + 0.62;
  const tea = new THREE.Group();
  tea.add(box(1.35, 0.86, 0.48, darkWood, 0, 0.43, 0));
  tea.add(box(1.4, 0.05, 0.52, trimMat, 0, 0.88, 0));
  tea.add(cyl(0.07, 0.08, 0.16, mat(0xd9cfc2), -0.38, 0.98, 0.02, 12));
  const kettle = cyl(0.08, 0.09, 0.14, mat(0xc9a45c, { ...metalMaps, metalness: 0.82, roughness: 0.28, envMapIntensity: 1.2 }), 0.05, 0.97, 0, 12);
  tea.add(kettle);
  tea.add(cyl(0.012, 0.012, 0.1, mat(0xc9a45c, { ...metalMaps, metalness: 0.78, roughness: 0.3, envMapIntensity: 1.15 }), 0.16, 1.02, 0, 8));
  tea.add(cyl(0.035, 0.03, 0.07, mat(0xf4f0ea), 0.38, 0.95, 0.08, 10));
  tea.add(box(0.18, 0.12, 0.12, mat(0x8b3a3a), -0.12, 0.96, -0.1));
  tea.position.set(teaX, 0, teaZ);
  tagInteract(tea, 'tea');
  root.add(tea);
  const steam = [];
  for (let i = 0; i < 7; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 5), mat(0xf7f1e6, { transparent: true, opacity: 0.0, roughness: 1 }));
    puff.position.set(teaX + 0.38, 1.05, teaZ + 0.08);
    puff.visible = false;
    root.add(puff);
    steam.push(puff);
  }

  // Plant watering shelf on the right-front wall side
  const plantX = ROOM.maxX - 0.85, plantZ = 2.85;
  const plantShelf = new THREE.Group();
  plantShelf.add(box(0.42, 1.15, 0.85, darkWood, 0, 0.58, 0));
  plantShelf.add(box(0.38, 0.03, 0.8, trimMat, 0.04, 0.42, 0));
  plantShelf.add(box(0.38, 0.03, 0.8, trimMat, 0.04, 0.82, 0));
  plantShelf.position.set(plantX, 0, plantZ);
  root.add(plantShelf);
  const potA = plant(plantX - 0.08, 0.44, plantZ - 0.22, 1.05, false);
  const potB = plant(plantX - 0.08, 0.84, plantZ + 0.18, 0.9, true);
  const potC = plant(plantX - 0.08, 0.02, plantZ + 0.05, 1.15, false);
  tagInteract(potA, 'plants');
  tagInteract(potB, 'plants');
  tagInteract(potC, 'plants');
  tagInteract(plantShelf, 'plants');
  root.add(potA, potB, potC);
  const can = new THREE.Group();
  can.add(cyl(0.055, 0.06, 0.12, mat(0x7aa2d6, { metalness: 0.2 }), 0, 0.06, 0, 10));
  can.add(cyl(0.012, 0.012, 0.16, mat(0x7aa2d6), 0.08, 0.1, 0, 8));
  can.position.set(plantX - 0.28, 0.84, plantZ - 0.28);
  tagInteract(can, 'plants');
  root.add(can);

  const notes = [];
  for (let i = 0; i < 8; i++) {
    const note = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 5), mat(0xf2d48a, { emissive: 0xf2d48a, emissiveIntensity: 0.8, transparent: true, opacity: 0 }));
    note.visible = false;
    root.add(note);
    notes.push(note);
  }

  const hoverRing = new THREE.Mesh(
    new THREE.RingGeometry(0.28, 0.36, 28),
    new THREE.MeshBasicMaterial({ color: 0xf2d48a, transparent: true, opacity: 0.0, side: THREE.DoubleSide })
  );
  hoverRing.rotation.x = -Math.PI / 2;
  hoverRing.position.y = 0.02;
  hoverRing.visible = false;
  root.add(hoverRing);

  scene.fog = new THREE.Fog(0x2a1c14, 20, 44);
  scene.background = new THREE.Color(0x241810);
  const hemi = new THREE.HemisphereLight(0xffe6cc, 0x4a3428, 0.62);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffc08a, 2.15);
  sun.position.set(2.4, 6.1, ROOM.minZ - 4.8);
  sun.target.position.set(1.2, 0.4, 0.6);
  scene.add(sun.target);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 26;
  sun.shadow.camera.left = -8.2;
  sun.shadow.camera.right = 8.2;
  sun.shadow.camera.top = 8.2;
  sun.shadow.camera.bottom = -8.2;
  sun.shadow.bias = -0.00028;
  sun.shadow.normalBias = 0.034;
  sun.shadow.radius = 2.8;
  scene.add(sun);
  const bounce = new THREE.DirectionalLight(0xffd2a4, 0.42);
  bounce.position.set(-2.4, 2.2, 4.8);
  scene.add(bounce);
  const fill = new THREE.DirectionalLight(0xb7c8ff, 0.28);
  fill.position.set(-5.2, 3.2, 5.4);
  scene.add(fill);
  const lampLight = new THREE.PointLight(0xffc078, 2.05, 7.6, 1.55);
  lampLight.position.set(lampX, 1.32, lampZ);
  scene.add(lampLight);
  const ledLight = new THREE.PointLight(0xffb45a, 1.28, 5.6, 1.7);
  ledLight.position.set(deskX, 2.25, ROOM.minZ + 0.4);
  scene.add(ledLight);
  const pcLight = new THREE.PointLight(0xff8a3a, 0.82, 3.4, 2);
  pcLight.position.set(deskX + 1.1, 0.3, deskZ);
  scene.add(pcLight);
  const winLight = new THREE.PointLight(0xff9a55, 1.55, 10.2, 1.55);
  winLight.position.set(winX, 1.7, ROOM.minZ + 0.45);
  scene.add(winLight);
  const monitorGlow = new THREE.PointLight(0x9ec4ff, 0.42, 3.2, 2);
  monitorGlow.position.set(deskX, 1.08, deskZ + 0.35);
  scene.add(monitorGlow);
  const sofaLight = new THREE.PointLight(0xffd2a0, 0.48, 5.5, 1.8);
  sofaLight.position.set(sofaX, 1.6, sofaZ);
  scene.add(sofaLight);

  const sunPatchTex = canvasTex(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.42, 8, w * 0.5, h * 0.5, w * 0.48);
    g.addColorStop(0, 'rgba(255,214,150,0.95)');
    g.addColorStop(0.45, 'rgba(255,176,96,0.38)');
    g.addColorStop(1, 'rgba(255,160,80,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
  const sunPatch = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 3.1),
    new THREE.MeshBasicMaterial({
      map: sunPatchTex, color: 0xffc078, transparent: true, opacity: 0.42,
      blending: THREE.AdditiveBlending, depthWrite: false
    })
  );
  sunPatch.rotation.x = -Math.PI / 2;
  sunPatch.position.set(winX + 0.15, 0.014, ROOM.minZ + 1.85);
  root.add(sunPatch);

  const shaftTex = canvasTex(64, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(255,220,170,0.0)');
    g.addColorStop(0.18, 'rgba(255,206,140,0.55)');
    g.addColorStop(0.72, 'rgba(255,186,110,0.18)');
    g.addColorStop(1, 'rgba(255,170,90,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const side = ctx.createLinearGradient(0, 0, w, 0);
    side.addColorStop(0, 'rgba(0,0,0,1)');
    side.addColorStop(0.22, 'rgba(0,0,0,0)');
    side.addColorStop(0.78, 'rgba(0,0,0,0)');
    side.addColorStop(1, 'rgba(0,0,0,1)');
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = side;
    ctx.fillRect(0, 0, w, h);
  });
  const shafts = [];
  for (let i = 0; i < 3; i++) {
    const shaft = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62 + i * 0.2, 2.8),
      new THREE.MeshBasicMaterial({
        map: shaftTex, color: 0xffd2a0, transparent: true, opacity: 0.16 - i * 0.03,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      })
    );
    shaft.position.set(winX - 0.35 + i * 0.38, 1.35, ROOM.minZ + 1.15 + i * 0.22);
    shaft.rotation.x = -0.55;
    shaft.rotation.z = -0.08 + i * 0.04;
    root.add(shaft);
    shafts.push(shaft);
  }

  const dustCount = 90;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = winX - 1.1 + Math.random() * 2.4;
    dustPos[i * 3 + 1] = 0.4 + Math.random() * 2.1;
    dustPos[i * 3 + 2] = ROOM.minZ + 0.4 + Math.random() * 2.6;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color: 0xffe2b0, size: 0.028, transparent: true, opacity: 0.42,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
  }));
  root.add(dust);

  const contactSpots = [
    [deskX, deskZ, 1.05], [deskX + 0.04, deskZ + 0.68, 0.42],
    [beanX, beanZ, 0.72], [lampX, lampZ, 0.28],
    [sofaX, sofaZ, 1.15], [sofaX + 0.15, sofaZ - 1.28, 0.5],
    [mediaX, mediaZ, 0.9], [vinylX, vinylZ, 0.55],
    [teaX, teaZ, 0.8], [consoleX, consoleZ, 0.95],
    [ROOM.minX + 0.32, -1.35, 0.55], [ROOM.minX + 0.32, 1.55, 0.48]
  ];
  contactSpots.forEach(([x, z, r]) => {
    const blob = makeContactShadow(r, 0.34);
    blob.position.set(x, 0.013, z);
    root.add(blob);
  });

  const colliders = [
    collider(ROOM.minX, ROOM.minX + 0.62, -2.5, -0.2, 'bookshelf'),
    collider(ROOM.minX, ROOM.minX + 0.62, 0.82, 2.28, 'bookshelf2'),
    collider(deskX - 0.95, deskX + 0.95, deskZ - 0.48, deskZ + 0.42, 'desk'),
    collider(deskX - 0.32, deskX + 0.36, deskZ + 0.38, deskZ + 0.98, 'chair'),
    collider(deskX + 0.88, deskX + 1.22, deskZ - 0.32, deskZ + 0.18, 'pc'),
    collider(beanX - 0.7, beanX + 0.7, beanZ - 0.62, beanZ + 0.62, 'beanbag'),
    collider(beanX + 0.58, beanX + 1.12, beanZ + 0.28, beanZ + 0.82, 'sidetable'),
    collider(lampX - 0.2, lampX + 0.2, lampZ - 0.2, lampZ + 0.2, 'lamp'),
    collider(ROOM.maxX - 0.78, ROOM.maxX - 0.32, 2.32, 2.78, 'plantR'),
    collider(consoleX - 0.88, consoleX + 0.88, consoleZ - 0.28, consoleZ + 0.28, 'console'),
    collider(sofaX - 1.05, sofaX + 1.05, sofaZ - 0.48, sofaZ + 0.48, 'sofa'),
    collider(sofaX - 0.28, sofaX + 0.58, sofaZ - 1.7, sofaZ - 0.86, 'coffee'),
    collider(mediaX - 0.82, mediaX + 0.82, mediaZ - 0.28, mediaZ + 0.28, 'media'),
    collider(vinylX - 0.48, vinylX + 0.48, vinylZ - 0.32, vinylZ + 0.32, 'vinyl'),
    collider(mirrorX - 0.22, mirrorX + 0.28, mirrorZ - 0.32, mirrorZ + 0.32, 'mirror'),
    collider(teaX - 0.75, teaX + 0.75, teaZ - 0.32, teaZ + 0.32, 'tea'),
    collider(plantX - 0.28, plantX + 0.28, plantZ - 0.5, plantZ + 0.5, 'plants'),
    collider(ROOM.minX, ROOM.minX + 0.22, ROOM.minZ, ROOM.maxZ, 'wallL'),
    collider(ROOM.minX, ROOM.maxX, ROOM.minZ, ROOM.minZ + 0.22, 'wallB')
  ];

  const chairX = deskX + 0.04, chairZ = deskZ + 0.68;
  const interactables = [
    { id: 'chair', label: '坐下辦公', kind: 'sit', approach: { x: chairX, z: chairZ + 0.78 }, seat: { x: chairX, z: chairZ, yaw: Math.PI + 0.12 }, stand: { x: chairX, z: chairZ + 0.82 }, ignore: ['chair'], pose: 'deskSit', line: '坐好了，來看一下螢幕上的進度～', hold: true },
    { id: 'desk', label: '坐下辦公', kind: 'sit', approach: { x: chairX, z: chairZ + 0.78 }, seat: { x: chairX, z: chairZ, yaw: Math.PI + 0.12 }, stand: { x: chairX, z: chairZ + 0.82 }, ignore: ['chair'], pose: 'deskSit', line: '坐好了，來看一下螢幕上的進度～', hold: true },
    { id: 'sofa', label: '坐沙發休息', kind: 'sit', approach: { x: sofaX + 1.28, z: sofaZ - 0.1 }, seat: { x: sofaX, z: sofaZ - 0.04, yaw: Math.PI }, stand: { x: sofaX + 1.28, z: sofaZ - 0.1 }, ignore: ['sofa'], pose: 'sofaSit', line: '沙發好軟，讓我休息一下～', hold: true },
    { id: 'lamp', label: '開/關立燈', kind: 'act', approach: { x: lampX - 0.78, z: lampZ - 0.08 }, face: { x: lampX, z: lampZ }, pose: 'lampReach', lineOn: '立燈打開了，房間暖暖的。', lineOff: '先把燈關掉，讓夕陽陪我就好。' },
    { id: 'led', label: '開/關燈條', kind: 'act', approach: { x: deskX + 0.2, z: deskZ + 1.22 }, face: { x: deskX, z: deskZ }, pose: 'lampReach', lineOn: '桌邊燈條亮起來了。', lineOff: '燈條先關掉，眼睛休息一下。' },
    { id: 'beanbag', label: '摸摸貓咪', kind: 'act', approach: { x: beanX - 0.95, z: beanZ + 0.08 }, face: { x: beanX, z: beanZ }, pose: 'petCat', line: '乖喔…貓咪耳朵動了一下，好可愛。' },
    { id: 'shelf', label: '看書櫃', kind: 'act', approach: { x: ROOM.minX + 1.18, z: -1.35 }, face: { x: ROOM.minX + 0.32, z: -1.35 }, pose: 'browse', line: '這本封面好漂亮，還有好多小公仔！' },
    { id: 'window', label: '看窗外', kind: 'act', approach: { x: winX, z: ROOM.minZ + 1.38 }, face: { x: winX, z: winZ }, pose: 'gaze', line: '夕陽把城市染成金色了…', toggleBlinds: true },
    { id: 'monitors', label: '切換螢幕', kind: 'act', approach: { x: chairX, z: chairZ + 0.78 }, face: { x: deskX, z: deskZ }, pose: 'browse', lineOn: '螢幕亮起來了。', lineOff: '先把螢幕關掉休息一下。' },
    { id: 'vinyl', label: '播放唱片', kind: 'act', approach: { x: vinylX - 0.85, z: vinylZ + 0.15 }, face: { x: vinylX, z: vinylZ }, pose: 'groove', lineOn: '來點輕音樂，跟著節奏搖一搖～', lineOff: '音樂先停一下，房間安靜下來了。' },
    { id: 'mirror', label: '照鏡子', kind: 'act', approach: { x: mirrorX + 0.95, z: mirrorZ }, face: { x: mirrorX, z: mirrorZ }, pose: 'mirror', line: '今天這套衣服好看嗎？轉一圈給你看！' },
    { id: 'tea', label: '泡杯熱茶', kind: 'act', approach: { x: teaX, z: teaZ + 0.82 }, face: { x: teaX, z: teaZ }, pose: 'sip', line: '熱茶好香，慢慢喝一口～' },
    { id: 'plants', label: '幫植物澆水', kind: 'act', approach: { x: plantX - 0.85, z: plantZ }, face: { x: plantX, z: plantZ }, pose: 'water', line: '喝飽水的葉子看起來更有精神了。' },
    { id: 'sofaLie', label: '躺沙發休息', kind: 'sit', approach: { x: sofaX + 1.28, z: sofaZ - 0.1 }, seat: { x: sofaX - 0.25, z: sofaZ - 0.02, yaw: Math.PI }, stand: { x: sofaX + 1.28, z: sofaZ - 0.1 }, ignore: ['sofa'], pose: 'sofaLie', line: '躺一下下…沙發抱枕好舒服，不要叫我起來喔。', hold: true },
    { id: 'read', label: '坐沙發看書', kind: 'sit', approach: { x: sofaX + 1.28, z: sofaZ - 0.1 }, seat: { x: sofaX + 0.3, z: sofaZ - 0.04, yaw: Math.PI }, stand: { x: sofaX + 1.28, z: sofaZ - 0.1 }, ignore: ['sofa'], pose: 'readSit', line: '這本書看到一半了，陪我一起看完這一章吧。', hold: true },
    { id: 'floorSit', label: '坐地墊放空', kind: 'sit', approach: { x: sofaX + 1.35, z: sofaZ + 0.95 }, seat: { x: sofaX + 1.35, z: sofaZ + 0.15, yaw: Math.PI * 0.82 }, stand: { x: sofaX + 1.35, z: sofaZ + 0.95 }, ignore: [], pose: 'floorSit', line: '坐在地墊上放空，腦袋也跟著軟軟的。', hold: true },
    { id: 'tv', label: '玩遊戲', kind: 'sit', approach: { x: mediaX, z: mediaZ - 1.45 }, seat: { x: mediaX, z: mediaZ - 0.95, yaw: 0 }, stand: { x: mediaX, z: mediaZ - 1.5 }, ignore: [], pose: 'gameSit', line: '手把拿好，這關我一定會過！', hold: true }
  ];

  const hotspots = interactables.map((it) => ({
    name: it.id,
    x: it.approach.x,
    z: it.approach.z,
    faceX: (it.face && it.face.x) || (it.seat && it.seat.x),
    faceZ: (it.face && it.face.z) || (it.seat && it.seat.z),
    motion: null,
    line: it.line || it.lineOn
  }));

  const state = {
    lampOn: true,
    ledOn: true,
    vinylOn: false,
    monitorsOn: true,
    blindsOpen: true,
    teaOn: false,
    petT: 0,
    hoverId: null
  };

  // Daylight is driven from index.html by Taipei local time. Multipliers
  // compose with the lamp/blinds toggles instead of fighting them.
  const daylight = {
    cur: null, tgt: null,
    base: { sun: 1, win: 1, hemi: 1, patch: 1, shaft: 1, lampBoost: 1 }
  };
  function applyDaylight() {
    const d = daylight.cur || daylight.base;
    hemi.intensity = (state.lampOn ? 0.62 : 0.36) * d.hemi;
    sun.intensity = (state.blindsOpen ? 2.15 : 0.85) * d.sun;
    winLight.intensity = (state.blindsOpen ? 1.55 : 0.48) * d.win;
    lampLight.intensity = (state.lampOn ? 2.05 : 0.04) * d.lampBoost;
    if (d.sunColor) sun.color.copy(d.sunColor);
    if (d.hemiSky) hemi.color.copy(d.hemiSky);
    if (d.hemiGround) hemi.groundColor.copy(d.hemiGround);
    if (d.winColor) winLight.color.copy(d.winColor);
    if (d.bg) { scene.background.copy(d.bg); if (scene.fog) scene.fog.color.copy(d.bg); }
    if (d.skyTint) sky.material.color.copy(d.skyTint);
    shafts.forEach((sh, i) => { sh.material.opacity = (state.blindsOpen ? 0.16 - i * 0.03 : 0.03) * d.shaft; });
    dust.visible = state.blindsOpen && dust.userData.enabled !== false && d.shaft > 0.08;
  }
  function setDaylightTarget(params) {
    const toColor = (v) => v == null ? null : new THREE.Color(v);
    daylight.tgt = {
      sun: params.sun, win: params.win, hemi: params.hemi,
      patch: params.patch, shaft: params.shaft, lampBoost: params.lampBoost,
      sunColor: toColor(params.sunColor), hemiSky: toColor(params.hemiSky),
      hemiGround: toColor(params.hemiGround), winColor: toColor(params.winColor),
      bg: toColor(params.bg), skyTint: toColor(params.skyTint)
    };
    if (!daylight.cur) {
      daylight.cur = { ...daylight.tgt };
      for (const k of ['sunColor', 'hemiSky', 'hemiGround', 'winColor', 'bg', 'skyTint']) {
        if (daylight.tgt[k]) daylight.cur[k] = daylight.tgt[k].clone();
      }
      applyDaylight();
    }
  }
  function applyLamp() {
    shadeMat.emissiveIntensity = state.lampOn ? 0.72 : 0.04;
    shadeMat.emissive.setHex(state.lampOn ? 0xffc878 : 0x22180c);
    applyDaylight();
  }
  function applyLed() {
    ledLight.intensity = state.ledOn ? 1.28 : 0.02;
    ledStrip.material.emissiveIntensity = state.ledOn ? 2.4 : 0.08;
  }
  function applyMonitors() {
    screens.forEach((s) => { s.material.emissiveIntensity = state.monitorsOn ? 0.55 : 0.02; });
    tvMat.emissiveIntensity = state.monitorsOn ? 0.42 : 0.04;
    monitorGlow.intensity = state.monitorsOn ? 0.42 : 0.04;
  }
  function applyBlinds() {
    blinds.forEach((slat, i) => {
      slat.position.y = state.blindsOpen ? 0.58 - i * 0.15 : 0.62 - i * 0.045;
      slat.scale.y = state.blindsOpen ? 1 : 1.8;
    });
    glass.material.emissiveIntensity = state.blindsOpen ? 0.12 : 0.04;
    applyDaylight();
  }
  function applyVinyl() {
    vinylLed.material.emissive.setHex(state.vinylOn ? 0x7dcea0 : 0x221108);
    vinylLed.material.emissiveIntensity = state.vinylOn ? 1.6 : 0.2;
  }

  const hoverTargets = {
    chair: { x: chairX, z: chairZ },
    desk: { x: deskX, z: deskZ + 0.2 },
    sofa: { x: sofaX, z: sofaZ },
    lamp: { x: lampX, z: lampZ },
    led: { x: deskX, z: ROOM.minZ + 0.3 },
    beanbag: { x: beanX, z: beanZ },
    shelf: { x: ROOM.minX + 0.4, z: -1.35 },
    window: { x: winX, z: ROOM.minZ + 0.4 },
    monitors: { x: deskX, z: deskZ },
    vinyl: { x: vinylX, z: vinylZ },
    mirror: { x: mirrorX, z: mirrorZ },
    tea: { x: teaX, z: teaZ },
    plants: { x: plantX, z: plantZ },
    tv: { x: mediaX, z: mediaZ - 0.4 },
    sofaLie: { x: sofaX - 0.4, z: sofaZ },
    read: { x: sofaX + 0.15, z: sofaZ - 1.28 },
    floorSit: { x: sofaX + 1.35, z: sofaZ + 0.15 }
  };

  function setHover(id) {
    state.hoverId = id;
    const t = id && hoverTargets[id];
    hoverRing.visible = !!t;
    hoverRing.material.opacity = t ? 0.85 : 0;
    if (t) hoverRing.position.set(t.x, 0.02, t.z);
  }

  function findInteractable(id) {
    return interactables.find((it) => it.id === id) || null;
  }

  function trigger(id) {
    if (id === 'lamp') { state.lampOn = !state.lampOn; applyLamp(); return state.lampOn; }
    if (id === 'led') { state.ledOn = !state.ledOn; applyLed(); return state.ledOn; }
    if (id === 'vinyl') { state.vinylOn = !state.vinylOn; applyVinyl(); return state.vinylOn; }
    if (id === 'monitors') { state.monitorsOn = !state.monitorsOn; applyMonitors(); return state.monitorsOn; }
    if (id === 'window') { state.blindsOpen = !state.blindsOpen; applyBlinds(); return state.blindsOpen; }
    if (id === 'tea') { state.teaOn = true; return true; }
    if (id === 'beanbag') { state.petT = 2.4; return true; }
    return true;
  }

  function updateEffects(dt, time) {
    if (daylight.cur && daylight.tgt) {
      const k = Math.min(1, dt * 0.55);
      let moved = false;
      for (const key of ['sun', 'win', 'hemi', 'patch', 'shaft', 'lampBoost']) {
        const diff = daylight.tgt[key] - daylight.cur[key];
        if (Math.abs(diff) > 0.0005) { daylight.cur[key] += diff * k; moved = true; }
      }
      for (const key of ['sunColor', 'hemiSky', 'hemiGround', 'winColor', 'bg', 'skyTint']) {
        if (daylight.cur[key] && daylight.tgt[key]) { daylight.cur[key].lerp(daylight.tgt[key], k); moved = true; }
      }
      if (moved) applyDaylight();
    }
    if (state.vinylOn) {
      disc.rotation.y += dt * 4.2;
      label.rotation.y += dt * 4.2;
    }
    notes.forEach((n, i) => {
      if (!state.vinylOn) { n.visible = false; n.material.opacity = 0; return; }
      n.visible = true;
      const u = (time * 0.35 + i * 0.13) % 1;
      n.position.set(vinylX + Math.sin(time * 1.4 + i) * 0.18, 0.85 + u * 0.7, vinylZ + Math.cos(time * 1.1 + i) * 0.12);
      n.material.opacity = 0.75 * (1 - u);
    });
    steam.forEach((p, i) => {
      if (!state.teaOn) { p.visible = false; return; }
      p.visible = true;
      const u = (time * 0.45 + i * 0.14) % 1;
      p.position.set(teaX + 0.38 + Math.sin(time + i) * 0.02, 1.02 + u * 0.28, teaZ + 0.08);
      p.material.opacity = 0.45 * (1 - u);
    });
    if (state.petT > 0) {
      state.petT -= dt;
      catTail.rotation.z = Math.sin(time * 10) * 0.45;
      cat.position.y = 0.54 + Math.sin(time * 8) * 0.012;
    } else {
      catTail.rotation.z *= 0.9;
      cat.position.y += (0.54 - cat.position.y) * 0.1;
    }
    if (state.teaOn && Math.random() < dt * 0.02) state.teaOn = false;
    const pos = dust.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let y = pos.getY(i) + dt * (0.04 + (i % 5) * 0.008);
      let x = pos.getX(i) + Math.sin(time * 0.4 + i) * dt * 0.05;
      if (y > 2.55) y = 0.35;
      pos.setY(i, y);
      pos.setX(i, x);
    }
    pos.needsUpdate = true;
    sunPatch.material.opacity = Math.max(0, (state.blindsOpen ? 0.4 : 0.1) * ((daylight.cur && daylight.cur.patch) || 1) + Math.sin(time * 0.35) * 0.02 * ((daylight.cur && daylight.cur.patch) || 1));
  }

  applyLamp();
  applyLed();
  applyMonitors();
  applyBlinds();
  applyVinyl();

  const walkBounds = {
    minX: ROOM.minX + 0.72,
    maxX: ROOM.maxX - 0.55,
    minZ: ROOM.minZ + 1.15,
    maxZ: ROOM.maxZ - 0.62
  };
  const floorY = 0;

  return {
    root, colliders, hotspots, walkBounds, floorY, ROOM,
    interactables, state, setHover, findInteractable, trigger, updateEffects, setDaylightTarget,
    lights: { lampLight, ledLight, hemi, sun, winLight, fill, bounce },
    atmosphere: { sunPatch, shafts, dust }
  };
}

export function resolveCollision(x, z, radius, colliders, bounds, ignore) {
  const skin = radius + 0.012;
  let nx = Math.max(bounds.minX, Math.min(bounds.maxX, x));
  let nz = Math.max(bounds.minZ, Math.min(bounds.maxZ, z));
  for (let iter = 0; iter < 8; iter++) {
    for (const c of colliders) {
      if (ignore && ignore.includes(c.name)) continue;
      const cx = Math.max(c.minX, Math.min(nx, c.maxX));
      const cz = Math.max(c.minZ, Math.min(nz, c.maxZ));
      let dx = nx - cx, dz = nz - cz;
      const d2 = dx * dx + dz * dz;
      if (d2 < skin * skin) {
        if (d2 < 1e-8) {
          const left = nx - c.minX, right = c.maxX - nx, down = nz - c.minZ, up = c.maxZ - nz;
          const m = Math.min(left, right, down, up);
          if (m === left) nx = c.minX - skin;
          else if (m === right) nx = c.maxX + skin;
          else if (m === down) nz = c.minZ - skin;
          else nz = c.maxZ + skin;
        } else {
          const d = Math.sqrt(d2);
          const push = (skin - d) / d;
          nx += dx * push;
          nz += dz * push;
        }
      }
    }
    nx = Math.max(bounds.minX, Math.min(bounds.maxX, nx));
    nz = Math.max(bounds.minZ, Math.min(bounds.maxZ, nz));
  }
  return { x: nx, z: nz };
}

export function pointBlocked(x, z, radius, colliders, bounds, ignore) {
  if (x < bounds.minX || x > bounds.maxX || z < bounds.minZ || z > bounds.maxZ) return true;
  for (const c of colliders) {
    if (ignore && ignore.includes(c.name)) continue;
    const cx = Math.max(c.minX, Math.min(x, c.maxX));
    const cz = Math.max(c.minZ, Math.min(z, c.maxZ));
    const dx = x - cx, dz = z - cz;
    if (dx * dx + dz * dz < radius * radius) return true;
  }
  return false;
}

export function randomFreePoint(radius, colliders, bounds) {
  for (let i = 0; i < 24; i++) {
    const x = bounds.minX + Math.random() * (bounds.maxX - bounds.minX);
    const z = bounds.minZ + Math.random() * (bounds.maxZ - bounds.minZ);
    if (!pointBlocked(x, z, radius, colliders, bounds)) return { x, z };
  }
  return { x: 0.1, z: 0.3 };
}

export function nearestFreePoint(x, z, radius, colliders, bounds, preferX, preferZ, ignore) {
  if (!pointBlocked(x, z, radius, colliders, bounds, ignore)) return { x, z };
  const fromX = preferX ?? x, fromZ = preferZ ?? z;
  let best = null, bestScore = Infinity;
  const consider = (px, pz) => {
    if (px < bounds.minX || px > bounds.maxX || pz < bounds.minZ || pz > bounds.maxZ) return;
    if (pointBlocked(px, pz, radius, colliders, bounds, ignore)) return;
    const score = Math.hypot(px - x, pz - z) + Math.hypot(px - fromX, pz - fromZ) * 0.35;
    if (score < bestScore) {
      bestScore = score;
      best = { x: px, z: pz };
    }
  };
  const resolved = resolveCollision(x, z, radius, colliders, bounds, ignore);
  consider(resolved.x, resolved.z);
  for (let ring = 1; ring <= 28; ring++) {
    const reach = ring * 0.14;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      consider(x + Math.cos(a) * reach, z + Math.sin(a) * reach);
    }
  }
  return best || randomFreePoint(radius, colliders, bounds);
}
