import * as THREE from 'three';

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
  t.anisotropy = 4;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  t.needsUpdate = true;
  return t;
}

function woodTex(base, grain) {
  return canvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 64) {
      ctx.fillStyle = y % 128 === 0 ? grain : shade(base, -8);
      ctx.fillRect(0, y, w, 62);
      ctx.strokeStyle = 'rgba(60,32,12,.28)';
      ctx.beginPath();
      for (let x = 0; x < w; x += 7) {
        ctx.moveTo(x, y + 8 + Math.sin(x * 0.07 + y) * 3);
        ctx.lineTo(x + 18, y + 40 + Math.cos(x * 0.05) * 4);
      }
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,220,160,.06)';
      ctx.fillRect(0, y, w, 3);
    }
  }, [7.1, 6.6]);
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
}

function rugTex() {
  return canvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#cbb79a';
    ctx.fillRect(0, 0, w, h);
    const cells = 8, s = w / cells;
    const cols = ['#b08968', '#d9c4a4', '#8d9a86', '#c4a484', '#efe4d2', '#9aa38a'];
    for (let y = 0; y < cells; y++) {
      for (let x = 0; x < cells; x++) {
        ctx.fillStyle = cols[(x * 3 + y * 5) % cols.length];
        ctx.beginPath();
        ctx.moveTo(x * s + s / 2, y * s + 4);
        ctx.lineTo(x * s + s - 4, y * s + s / 2);
        ctx.lineTo(x * s + s / 2, y * s + s - 4);
        ctx.lineTo(x * s + 4, y * s + s / 2);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.strokeStyle = 'rgba(90,60,40,.25)';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, w - 16, h - 16);
  });
}

function sunsetTex() {
  return canvasTex(512, 384, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#5b3a78');
    g.addColorStop(0.28, '#e07a4a');
    g.addColorStop(0.5, '#f2b15a');
    g.addColorStop(0.62, '#f0c27a');
    g.addColorStop(0.63, '#3a4d6a');
    g.addColorStop(1, '#1b2438');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffd27a';
    ctx.beginPath();
    ctx.arc(w * 0.62, h * 0.48, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,210,140,.25)';
    ctx.fillRect(0, h * 0.62, w, 18);
    ctx.fillStyle = '#1a2233';
    const buildings = [20, 48, 70, 110, 140, 175, 210, 250, 290, 330, 370, 410, 455];
    buildings.forEach((x, i) => {
      const bh = 40 + (i * 17) % 70;
      ctx.fillRect(x, h * 0.62 - bh, 22 + (i % 3) * 8, bh + 40);
      ctx.fillStyle = i % 2 ? '#f2c56a' : '#1a2233';
      for (let wy = h * 0.62 - bh + 8; wy < h * 0.62; wy += 10) {
        ctx.fillRect(x + 4, wy, 4, 5);
        ctx.fillRect(x + 12, wy, 4, 5);
      }
      ctx.fillStyle = '#1a2233';
    });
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
  return new THREE.MeshStandardMaterial({
    color, roughness: opts.roughness ?? 0.72, metalness: opts.metalness ?? 0.04,
    map: opts.map || null, emissive: opts.emissive || 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 1,
    transparent: !!opts.transparent, opacity: opts.opacity ?? 1
  });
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
  const leafMat = mat(0x3f7a45, { roughness: 0.85 });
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

  const woodFloor = woodTex('#b07a45', '#8d5a2c');
  const woodFurn = woodTex('#8a5a32', '#6a4020');
  woodFurn.repeat.set(1.4, 1.4);
  const wallMat = mat(0xe8d7c4, { roughness: 0.92 });
  const trimMat = mat(0x6b4630, { map: woodFurn });
  const darkWood = mat(0x5a3a24, { map: woodFurn, roughness: 0.65 });
  const fabric = mat(0x7f9478, { roughness: 0.95 });
  const fabricWarm = mat(0xc4a484, { roughness: 0.94 });
  const black = mat(0x1a1a1e, { roughness: 0.45, metalness: 0.2 });
  const bookCols = [0x8b3a3a, 0x2f4d6e, 0xc4a15a, 0x3d5c45, 0x6b3f6e, 0xd9d0c1];

  const floorW = ROOM.width + 0.2;
  const floorD = ROOM.depth + 0.2;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(floorW, floorD), mat(0xffffff, { map: woodFloor, roughness: 0.7 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.3), mat(0xffffff, { map: rugTex(), roughness: 0.95 }));
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0.2, 0.008, 0.35);
  rug.receiveShadow = true;
  root.add(rug);
  const loungeRug = new THREE.Mesh(new THREE.CircleGeometry(1.55, 28), mat(0xffffff, { map: rugTex(), roughness: 0.95 }));
  loungeRug.rotation.x = -Math.PI / 2;
  loungeRug.position.set(3.55, 0.007, 1.55);
  loungeRug.receiveShadow = true;
  root.add(loungeRug);

  const leftWall = box(0.1, ROOM.wallH, ROOM.depth + 0.12, wallMat, ROOM.minX, ROOM.wallH / 2, (ROOM.minZ + ROOM.maxZ) / 2, false);
  const backWall = box(ROOM.width + 0.12, ROOM.wallH, 0.1, wallMat, (ROOM.minX + ROOM.maxX) / 2, ROOM.wallH / 2, ROOM.minZ, false);
  root.add(leftWall, backWall);
  root.add(box(0.12, 0.09, ROOM.depth + 0.12, trimMat, ROOM.minX + 0.03, 0.045, (ROOM.minZ + ROOM.maxZ) / 2, false));
  root.add(box(ROOM.width + 0.12, 0.09, 0.12, trimMat, (ROOM.minX + ROOM.maxX) / 2, 0.045, ROOM.minZ + 0.03, false));

  const shelf = makeBookshelf(darkWood, trimMat, bookCols, 2.15);
  shelf.position.set(ROOM.minX + 0.32, 0, -1.35);
  root.add(shelf);
  root.add(plant(ROOM.minX + 0.38, 2.22, -2.15, 1.2, true));
  root.add(plant(ROOM.minX + 0.38, 2.22, -0.55, 0.95, false));

  const shelf2 = makeBookshelf(darkWood, trimMat, bookCols, 1.35);
  shelf2.position.set(ROOM.minX + 0.32, 0, 1.55);
  root.add(shelf2);

  const deskX = -3.55, deskZ = ROOM.minZ + 0.72;
  const desk = new THREE.Group();
  desk.add(box(1.7, 0.06, 0.74, darkWood, 0, 0.74, 0));
  desk.add(box(0.08, 0.72, 0.66, darkWood, -0.76, 0.36, 0));
  desk.add(box(0.38, 0.62, 0.54, mat(0x2a2d33), 0.58, 0.31, 0.02));
  for (let i = 0; i < 3; i++) desk.add(box(0.34, 0.04, 0.5, mat(0x3a3e46), 0.58, 0.18 + i * 0.16, 0.02));
  const monMat = mat(0x111318, { roughness: 0.35 });
  [-0.32, 0.32].forEach((x, i) => {
    desk.add(box(0.54, 0.32, 0.03, monMat, x, 1.04, 0.2));
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.28), mat(0xffffff, { map: screenTex(i === 1), emissive: 0x88aacc, emissiveIntensity: 0.45 }));
    screen.position.set(x, 1.04, 0.218);
    desk.add(screen);
    desk.add(box(0.04, 0.16, 0.04, black, x, 0.85, 0.18));
  });
  desk.add(box(0.46, 0.02, 0.15, black, -0.08, 0.78, -0.14));
  desk.add(cyl(0.035, 0.03, 0.08, mat(0xf2efe8), 0.48, 0.8, -0.12, 10));
  desk.position.set(deskX, 0, deskZ);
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
  chair.rotation.y = Math.PI + 0.12;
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
  root.add(box(1.32, 0.015, 0.03, mat(0xffd9a0, { emissive: 0xffb45a, emissiveIntensity: 2.2 }), deskX, 2.29, ROOM.minZ + 0.22, false));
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
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.32, 1.4), mat(0xffffff, { map: sunsetTex(), emissive: 0xffaa66, emissiveIntensity: 0.45 }));
  glass.position.z = 0.04;
  win.add(glass);
  for (let i = 0; i < 8; i++) win.add(box(2.32, 0.028, 0.02, mat(0xd8c4a4), 0, 0.58 - i * 0.15, 0.055, false));
  win.position.set(winX, 1.72, winZ);
  root.add(win);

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
  root.add(bean);
  const cat = makeCat();
  cat.position.set(beanX - 0.03, 0.54, beanZ - 0.03);
  cat.rotation.y = -0.6;
  root.add(cat);
  const cushion = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), mat(0xf2efe6));
  cushion.scale.set(1.1, 0.55, 1);
  cushion.position.set(beanX + 0.28, 0.5, beanZ - 0.14);
  root.add(cushion);

  root.add(cyl(0.22, 0.22, 0.04, darkWood, beanX + 0.85, 0.42, beanZ + 0.55, 16));
  root.add(cyl(0.03, 0.035, 0.4, darkWood, beanX + 0.85, 0.2, beanZ + 0.55, 8));
  root.add(cyl(0.035, 0.03, 0.07, mat(0xf4f0ea), beanX + 0.85, 0.48, beanZ + 0.55, 10));
  root.add(box(0.12, 0.02, 0.16, mat(0x6b4a32), beanX + 0.76, 0.45, beanZ + 0.4));

  const lampX = ROOM.maxX - 0.55, lampZ = 0.15;
  root.add(cyl(0.13, 0.15, 0.03, darkWood, lampX, 0.02, lampZ, 12));
  root.add(cyl(0.016, 0.016, 1.28, mat(0x3a2a20), lampX, 0.66, lampZ, 8));
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.21, 0.24, 16, 1, true), mat(0xf3e0b8, { emissive: 0xffc878, emissiveIntensity: 0.55, roughness: 0.8 }));
  shade.position.set(lampX, 1.36, lampZ);
  root.add(shade);

  root.add(plant(ROOM.maxX - 0.55, 0, 2.55, 1.25, false));
  root.add(plant(0.15, 0, ROOM.minZ + 0.28, 0.95, false));
  root.add(plant(ROOM.maxX - 0.7, 0, ROOM.minZ + 0.45, 1.05, false));
  root.add(plant(-1.85, 0, 2.85, 1.1, false));
  root.add(plant(winX - 1.55, 0, ROOM.minZ + 0.38, 1.0, false));

  root.add(box(0.16, 0.03, 0.1, black, 0.7, 0.025, 1.15));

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
  sofa.add(box(1.85, 0.42, 0.16, fabricWarm, 0, 0.62, -0.32));
  sofa.add(box(0.16, 0.32, 0.78, fabricWarm, -0.92, 0.5, 0));
  sofa.add(box(0.16, 0.32, 0.78, fabricWarm, 0.92, 0.5, 0));
  sofa.add(box(0.42, 0.12, 0.32, mat(0xf0e2cc), -0.4, 0.52, 0.08));
  sofa.add(box(0.38, 0.12, 0.3, mat(0xd9c4a4), 0.38, 0.52, 0.06));
  sofa.position.set(sofaX, 0, sofaZ);
  root.add(sofa);
  root.add(plant(sofaX - 1.35, 0, sofaZ - 0.15, 0.95, false));
  const floorCushion = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), mat(0xd9b48a, { roughness: 0.95 }));
  floorCushion.scale.set(1.15, 0.42, 1.05);
  floorCushion.position.set(sofaX + 1.35, 0.1, sofaZ + 0.15);
  floorCushion.castShadow = true;
  root.add(floorCushion);
  root.add(cyl(0.38, 0.38, 0.05, darkWood, sofaX + 0.15, 0.32, sofaZ - 1.05, 18));
  root.add(cyl(0.05, 0.06, 0.3, darkWood, sofaX + 0.15, 0.15, sofaZ - 1.05, 10));
  root.add(box(0.18, 0.03, 0.24, mat(0x6b4a32), sofaX + 0.02, 0.36, sofaZ - 1.12));
  root.add(cyl(0.03, 0.028, 0.07, mat(0xf4f0ea), sofaX + 0.28, 0.38, sofaZ - 0.96, 10));

  // Low media cabinet on the right-front
  const mediaX = 2.55, mediaZ = ROOM.maxZ - 0.62;
  root.add(box(1.45, 0.48, 0.4, darkWood, mediaX, 0.24, mediaZ));
  root.add(box(0.7, 0.08, 0.08, black, mediaX, 0.56, mediaZ));
  root.add(box(0.55, 0.32, 0.04, mat(0x111318), mediaX, 0.78, mediaZ - 0.02));
  const tv = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.28), mat(0xffffff, { map: screenTex(false), emissive: 0x88aacc, emissiveIntensity: 0.35 }));
  tv.position.set(mediaX, 0.78, mediaZ + 0.01);
  root.add(tv);

  scene.fog = new THREE.Fog(0x241810, 16, 34);
  const hemi = new THREE.HemisphereLight(0xffe2c4, 0x3a2a22, 0.78);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffb070, 1.4);
  sun.position.set(3.4, 5.2, -6.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 28;
  sun.shadow.camera.left = -10;
  sun.shadow.camera.right = 10;
  sun.shadow.camera.top = 10;
  sun.shadow.camera.bottom = -10;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0x9bb4ff, 0.3);
  fill.position.set(-5.2, 3.2, 5.4);
  scene.add(fill);
  const lampLight = new THREE.PointLight(0xffc078, 1.7, 7.2, 1.6);
  lampLight.position.set(lampX, 1.32, lampZ);
  scene.add(lampLight);
  const ledLight = new THREE.PointLight(0xffb45a, 1.15, 5.4, 1.8);
  ledLight.position.set(deskX, 2.25, ROOM.minZ + 0.4);
  scene.add(ledLight);
  const pcLight = new THREE.PointLight(0xff8a3a, 0.75, 3.4, 2);
  pcLight.position.set(deskX + 1.1, 0.3, deskZ);
  scene.add(pcLight);
  const winLight = new THREE.PointLight(0xff9a55, 1.35, 9.5, 1.7);
  winLight.position.set(winX, 1.7, ROOM.minZ + 0.45);
  scene.add(winLight);
  const sofaLight = new THREE.PointLight(0xffd2a0, 0.55, 5.5, 1.8);
  sofaLight.position.set(sofaX, 1.6, sofaZ);
  scene.add(sofaLight);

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
    collider(sofaX - 0.28, sofaX + 0.58, sofaZ - 1.48, sofaZ - 0.62, 'coffee'),
    collider(mediaX - 0.82, mediaX + 0.82, mediaZ - 0.28, mediaZ + 0.28, 'media'),
    collider(ROOM.minX, ROOM.minX + 0.22, ROOM.minZ, ROOM.maxZ, 'wallL'),
    collider(ROOM.minX, ROOM.maxX, ROOM.minZ, ROOM.minZ + 0.22, 'wallB')
  ];

  const hotspots = [
    { name: 'window', x: winX, z: ROOM.minZ + 1.35, faceX: winX, faceZ: winZ, motion: '左右張望', line: '夕陽好漂亮…窗外的城市亮起來了。' },
    { name: 'beanbag', x: beanX - 1.05, z: beanZ, faceX: beanX, faceZ: beanZ, motion: '想睡', line: '貓咪睡得好香，我也想窩一下…' },
    { name: 'desk', x: deskX + 0.15, z: deskZ + 1.25, faceX: deskX, faceZ: deskZ, motion: '托腮思考', line: '桌上的畫面好複雜，讓我想想。' },
    { name: 'lamp', x: lampX - 0.85, z: lampZ - 0.15, faceX: lampX, faceZ: lampZ, motion: '眨眼放電', line: '這盞燈暖暖的，好舒服。' },
    { name: 'shelf', x: ROOM.minX + 1.15, z: -1.35, faceX: ROOM.minX + 0.32, faceZ: -1.35, motion: '伸手邀請', line: '架上好多小玩偶，要一起看嗎？' },
    { name: 'sofa', x: sofaX + 0.1, z: sofaZ - 1.55, faceX: sofaX, faceZ: sofaZ, motion: '想睡', line: '沙發看起來軟軟的，坐一下也好。' }
  ];

  const walkBounds = {
    minX: ROOM.minX + 0.72,
    maxX: ROOM.maxX - 0.55,
    minZ: ROOM.minZ + 1.15,
    maxZ: ROOM.maxZ - 0.62
  };
  const floorY = 0;

  return { root, colliders, hotspots, walkBounds, floorY, ROOM };
}

export function resolveCollision(x, z, radius, colliders, bounds) {
  const skin = radius + 0.012;
  let nx = Math.max(bounds.minX, Math.min(bounds.maxX, x));
  let nz = Math.max(bounds.minZ, Math.min(bounds.maxZ, z));
  for (let iter = 0; iter < 8; iter++) {
    for (const c of colliders) {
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

export function pointBlocked(x, z, radius, colliders, bounds) {
  if (x < bounds.minX || x > bounds.maxX || z < bounds.minZ || z > bounds.maxZ) return true;
  for (const c of colliders) {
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

export function nearestFreePoint(x, z, radius, colliders, bounds, preferX, preferZ) {
  if (!pointBlocked(x, z, radius, colliders, bounds)) return { x, z };
  const fromX = preferX ?? x, fromZ = preferZ ?? z;
  let best = null, bestScore = Infinity;
  const consider = (px, pz) => {
    if (px < bounds.minX || px > bounds.maxX || pz < bounds.minZ || pz > bounds.maxZ) return;
    if (pointBlocked(px, pz, radius, colliders, bounds)) return;
    const score = Math.hypot(px - x, pz - z) + Math.hypot(px - fromX, pz - fromZ) * 0.35;
    if (score < bestScore) {
      bestScore = score;
      best = { x: px, z: pz };
    }
  };
  const resolved = resolveCollision(x, z, radius, colliders, bounds);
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
