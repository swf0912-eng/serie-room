import * as THREE from 'three';
import { bindPos, closeHem, createCleanBody, limbWeights, SkinBuilder, torsoWeights } from './base-body.js';

export const OUTFITS = [
  { id: 'default', name: '原本服裝', line: '換回原本的衣服啦！' },
  { id: 'lounge', name: '居家帽T', line: '帽T好軟，在家最舒服了～' },
  { id: 'street', name: '街頭丹寧', line: '丹寧外套配球鞋，出門剛剛好！' },
  { id: 'smart', name: '針織裙裝', line: '針織毛衣配裙子，今天比較正式一點。' },
  { id: 'sport', name: '運動休閒', line: '運動套裝穿好，等等去伸展一下！' },
  { id: 'evening', name: '晚宴洋裝', line: '酒紅洋裝換好了，好看嗎？' }
];

function matNames(mesh) {
  const m = mesh.material;
  if (!m) return [];
  return (Array.isArray(m) ? m : [m]).map((x) => (x && x.name) || '');
}

function canvasTex(draw, size = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2.2, 2.2);
  t.needsUpdate = true;
  return t;
}

function fabricTex(base, weave) {
  return canvasTex((ctx, s) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = weave;
    ctx.globalAlpha = 0.18;
    for (let i = 0; i < s; i += 5) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(s, i); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  });
}

function denimTex() {
  return canvasTex((ctx, s) => {
    ctx.fillStyle = '#2d4d78';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 800; i++) {
      ctx.fillStyle = i % 3 ? 'rgba(190,210,235,.14)' : 'rgba(16,28,48,.16)';
      ctx.fillRect((i * 37) % s, (i * 19) % s, 2, 2);
    }
  });
}

function clothMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    map: opts.map || null,
    roughness: opts.roughness ?? 0.8,
    metalness: opts.metalness ?? 0.04,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -4
  });
}

function classify(mesh) {
  const n = matNames(mesh).join('|');
  if (n.includes('Onepiece')) return 'onepiece';
  if (n.includes('Shoes')) return 'shoes';
  if (n.includes('Bottoms')) return 'bottoms';
  if (n.includes('Tops')) return 'tops';
  return null;
}

function findBone(root, name) {
  let found = null;
  root.traverse((o) => { if (!found && o.isBone && o.name === name) found = o; });
  return found;
}

function findBodyMesh(vrm) {
  let body = null;
  vrm.scene.traverse((o) => {
    if (!body && o.isSkinnedMesh && o.name === 'Body_(merged)baked') body = o;
  });
  return body;
}

function makeSkinned(body, geo, material) {
  const mesh = new THREE.SkinnedMesh(geo, material);
  mesh.bind(body.skeleton, body.bindMatrix);
  mesh.castShadow = true;
  mesh.receiveShadow = false;
  mesh.frustumCulled = false;
  mesh.name = 'outfitShell';
  body.parent.add(mesh);
  return mesh;
}

function torsoProfile(inflate, hemY, neckY) {
  return [
    { y: hemY, rx: 0.148 + inflate, rz: 0.118 + inflate, cz: -0.006 },
    { y: Math.max(hemY + 0.028, hemY + 0.01), rx: 0.150 + inflate, rz: 0.120 + inflate, cz: -0.006 },
    { y: Math.max(0.930, hemY + 0.055), rx: 0.152 + inflate, rz: 0.120 + inflate, cz: -0.006 },
    { y: Math.max(0.980, hemY + 0.090), rx: 0.148 + inflate, rz: 0.116 + inflate, cz: -0.006 },
    { y: 1.030, rx: 0.128 + inflate, rz: 0.100 + inflate, cz: -0.010 },
    { y: 1.080, rx: 0.122 + inflate, rz: 0.096 + inflate, cz: -0.012 },
    { y: 1.130, rx: 0.136 + inflate, rz: 0.108 + inflate, cz: -0.016 },
    { y: 1.185, rx: 0.152 + inflate, rz: 0.126 + inflate, cz: -0.028 },
    { y: 1.230, rx: 0.150 + inflate, rz: 0.118 + inflate, cz: -0.016 },
    { y: 1.278, rx: 0.144 + inflate, rz: 0.102 + inflate, cz: -0.002 },
    { y: 1.322, rx: 0.128 + inflate, rz: 0.088 + inflate, cz: 0.014 },
    { y: neckY, rx: 0.058 + inflate * 0.3, rz: 0.052 + inflate * 0.3, cz: 0.028 }
  ];
}

function buildTop(body, look) {
  const b = new SkinBuilder(body.skeleton);
  const inflate = look.inflate;
  const topProfile = torsoProfile(inflate, look.hemY, look.neckY);
  b.lathe(topProfile, 28, (_t, _x, y) => torsoWeights(y));
  closeHem(b, topProfile[0], 28, (_t, _x, y) => torsoWeights(y), 0.01);
  b.lathe([
    { y: look.neckY - 0.012, rx: 0.062 + inflate * 0.3, rz: 0.056 + inflate * 0.3, cz: 0.028 },
    { y: look.neckY + 0.018, rx: 0.056 + inflate * 0.2, rz: 0.050 + inflate * 0.2, cz: 0.030 }
  ], 20, () => [['J_Bip_C_Neck', 0.55], ['J_Bip_C_UpperChest', 0.45]]);
  const lUA = bindPos(body, 'J_Bip_L_UpperArm');
  const lLA = bindPos(body, 'J_Bip_L_LowerArm');
  const lH = bindPos(body, 'J_Bip_L_Hand');
  const rUA = bindPos(body, 'J_Bip_R_UpperArm');
  const rLA = bindPos(body, 'J_Bip_R_LowerArm');
  const rH = bindPos(body, 'J_Bip_R_Hand');
  const shoulderL = new THREE.Vector3(-0.100, 1.322, 0.016);
  const shoulderR = new THREE.Vector3(0.100, 1.322, 0.016);
  b.capsule(shoulderL, lUA, 0.056 + inflate, 0.050 + inflate, 12, 5, (t) => limbWeights(t, 'J_Bip_C_UpperChest', 'J_Bip_L_UpperArm'));
  b.capsule(shoulderR, rUA, 0.056 + inflate, 0.050 + inflate, 12, 5, (t) => limbWeights(t, 'J_Bip_C_UpperChest', 'J_Bip_R_UpperArm'));
  if (look.sleeve === 'long') {
    b.capsule(lUA, lLA, 0.050 + inflate, 0.042 + inflate, 12, 8, (t) => limbWeights(t, 'J_Bip_L_UpperArm', 'J_Bip_L_LowerArm'));
    b.capsule(rUA, rLA, 0.050 + inflate, 0.042 + inflate, 12, 8, (t) => limbWeights(t, 'J_Bip_R_UpperArm', 'J_Bip_R_LowerArm'));
    const lCuff = lH.clone().lerp(lLA, 0.16);
    const rCuff = rH.clone().lerp(rLA, 0.16);
    b.capsule(lLA, lCuff, 0.042 + inflate, 0.038 + inflate, 14, 6, (t) => limbWeights(t, 'J_Bip_L_LowerArm', 'J_Bip_L_Hand'));
    b.capsule(rLA, rCuff, 0.042 + inflate, 0.038 + inflate, 14, 6, (t) => limbWeights(t, 'J_Bip_R_LowerArm', 'J_Bip_R_Hand'));
    b.capsule(lCuff, lCuff.clone().lerp(lLA, 0.18), 0.040 + inflate, 0.040 + inflate, 14, 2, () => [['J_Bip_L_LowerArm', 0.35], ['J_Bip_L_Hand', 0.65]]);
    b.capsule(rCuff, rCuff.clone().lerp(rLA, 0.18), 0.040 + inflate, 0.040 + inflate, 14, 2, () => [['J_Bip_R_LowerArm', 0.35], ['J_Bip_R_Hand', 0.65]]);
  } else {
    const lMid = lUA.clone().lerp(lLA, 0.38);
    const rMid = rUA.clone().lerp(rLA, 0.38);
    b.capsule(lUA, lMid, 0.052 + inflate, 0.048 + inflate, 14, 5, (t) => limbWeights(t, 'J_Bip_L_UpperArm', 'J_Bip_L_LowerArm'));
    b.capsule(rUA, rMid, 0.052 + inflate, 0.048 + inflate, 14, 5, (t) => limbWeights(t, 'J_Bip_R_UpperArm', 'J_Bip_R_LowerArm'));
  }
  return b.toGeometry();
}

function buildPants(body, look) {
  const b = new SkinBuilder(body.skeleton);
  const inflate = look.inflate * 0.92;
  const hips = bindPos(body, 'J_Bip_C_Hips');
  const pantsProfile = [
    { y: look.pantsHemY, rx: 0.118 + inflate, rz: 0.094 + inflate, cz: -0.006 },
    { y: 0.930, rx: 0.124 + inflate, rz: 0.098 + inflate, cz: -0.006 },
    { y: 0.980, rx: 0.122 + inflate, rz: 0.096 + inflate, cz: -0.006 },
    { y: 1.010, rx: 0.112 + inflate, rz: 0.088 + inflate, cz: -0.010 }
  ];
  b.lathe(pantsProfile, 24, () => [['J_Bip_C_Hips', 1]]);
  closeHem(b, pantsProfile[0], 24, () => [['J_Bip_C_Hips', 1]], 0.008);
  const lUL = bindPos(body, 'J_Bip_L_UpperLeg');
  const lLL = bindPos(body, 'J_Bip_L_LowerLeg');
  const lF = bindPos(body, 'J_Bip_L_Foot');
  const rUL = bindPos(body, 'J_Bip_R_UpperLeg');
  const rLL = bindPos(body, 'J_Bip_R_LowerLeg');
  const rF = bindPos(body, 'J_Bip_R_Foot');
  const hipL = new THREE.Vector3(lUL.x, hips.y - 0.01, lUL.z);
  const hipR = new THREE.Vector3(rUL.x, hips.y - 0.01, rUL.z);
  b.capsule(hipL, lLL, 0.068 + inflate, 0.054 + inflate, 16, 8, (t) => limbWeights(t, 'J_Bip_L_UpperLeg', 'J_Bip_L_LowerLeg'));
  b.capsule(hipR, rLL, 0.068 + inflate, 0.054 + inflate, 16, 8, (t) => limbWeights(t, 'J_Bip_R_UpperLeg', 'J_Bip_R_LowerLeg'));
  if (look.pants === 'long') {
    const lCuff = lF.clone().lerp(lLL, 0.02);
    const rCuff = rF.clone().lerp(rLL, 0.02);
    lCuff.y = 0.086;
    rCuff.y = 0.086;
    b.capsule(lLL, lCuff, 0.052 + inflate, 0.046 + inflate, 16, 8, (t) => limbWeights(t, 'J_Bip_L_LowerLeg', 'J_Bip_L_Foot'));
    b.capsule(rLL, rCuff, 0.052 + inflate, 0.046 + inflate, 16, 8, (t) => limbWeights(t, 'J_Bip_R_LowerLeg', 'J_Bip_R_Foot'));
    b.capsule(lCuff, new THREE.Vector3(lCuff.x, 0.072, lCuff.z), 0.048 + inflate, 0.046 + inflate, 16, 2, () => [['J_Bip_L_LowerLeg', 0.55], ['J_Bip_L_Foot', 0.45]]);
    b.capsule(rCuff, new THREE.Vector3(rCuff.x, 0.072, rCuff.z), 0.048 + inflate, 0.046 + inflate, 16, 2, () => [['J_Bip_R_LowerLeg', 0.55], ['J_Bip_R_Foot', 0.45]]);
  }
  return b.toGeometry();
}

function buildSkirt(body, look) {
  const b = new SkinBuilder(body.skeleton);
  const inflate = look.inflate;
  const skirtProfile = [
    { y: look.skirtHemY, rx: look.skirtHemR + 0.04, rz: (look.skirtHemR + 0.04) * 1.02, cz: 0.012 },
    { y: look.skirtHemY + 0.10, rx: (look.skirtHemR + 0.04) * 0.92, rz: (look.skirtHemR + 0.04) * 0.94, cz: 0.008 },
    { y: 0.900, rx: 0.148 + inflate, rz: 0.128 + inflate, cz: 0.004 },
    { y: 0.960, rx: 0.136 + inflate, rz: 0.114 + inflate, cz: -0.002 },
    { y: 1.010, rx: 0.118 + inflate, rz: 0.096 + inflate, cz: -0.008 }
  ];
  const skirtW = (_t, x, y, z) => {
    if (y > 0.93) return [['J_Bip_C_Hips', 1]];
    const front = z < -0.01;
    if (front && x < -0.015) return [['J_Bip_C_Hips', 0.22], ['J_Bip_L_UpperLeg', 0.78]];
    if (front && x > 0.015) return [['J_Bip_C_Hips', 0.22], ['J_Bip_R_UpperLeg', 0.78]];
    if (front) return [['J_Bip_C_Hips', 0.24], ['J_Bip_L_UpperLeg', 0.38], ['J_Bip_R_UpperLeg', 0.38]];
    return [['J_Bip_C_Hips', 0.78], ['J_Bip_L_UpperLeg', 0.11], ['J_Bip_R_UpperLeg', 0.11]];
  };
  b.lathe(skirtProfile, 28, skirtW);
  closeHem(b, skirtProfile[0], 28, skirtW, 0.008);
  return b.toGeometry();
}

function buildShoes(body, look) {
  const b = new SkinBuilder(body.skeleton);
  const inflate = 0.012;
  [['L', 'J_Bip_L_Foot', 'J_Bip_L_ToeBase'], ['R', 'J_Bip_R_Foot', 'J_Bip_R_ToeBase']].forEach(([side, footName, toeName]) => {
    const foot = bindPos(body, footName);
    const toe = bindPos(body, toeName);
    const heel = new THREE.Vector3(foot.x, 0.030, foot.z + 0.042);
    const ball = new THREE.Vector3(toe.x, 0.026, toe.z + 0.012);
    const tip = new THREE.Vector3(toe.x, 0.022, toe.z - 0.036);
    b.capsule(heel, ball, 0.040 + inflate, 0.038 + inflate, 12, 6, () => [['J_Bip_' + side + '_Foot', 1]]);
    b.capsule(ball, tip, 0.038 + inflate, 0.028 + inflate, 12, 5, () => [['J_Bip_' + side + '_ToeBase', 0.6], ['J_Bip_' + side + '_Foot', 0.4]]);
    b.ellipsoid(foot.x, 0.046, foot.z + 0.006, 0.040 + inflate, 0.038, 0.038 + inflate, 12, 7, [['J_Bip_' + side + '_Foot', 1]]);
    b.capsule(
      new THREE.Vector3(foot.x, 0.092, foot.z + 0.004),
      new THREE.Vector3(foot.x, 0.048, foot.z + 0.008),
      0.036 + inflate, 0.038 + inflate, 12, 3,
      () => [['J_Bip_' + side + '_Foot', 0.75], ['J_Bip_' + side + '_LowerLeg', 0.25]]
    );
  });
  return b.toGeometry();
}

const LOOKS = {
  lounge: {
    top: () => clothMat(0xf1e4cf, { map: fabricTex('#f1e4cf', '#dcc8aa'), roughness: 0.92 }),
    bottom: () => clothMat(0x6d8474, { map: fabricTex('#6d8474', '#587060'), roughness: 0.9 }),
    shoes: () => clothMat(0xf4efe6, { roughness: 0.7 }),
    sleeve: 'long',
    pants: 'long',
    inflate: 0.022,
    hemY: 0.848,
    neckY: 1.368,
    pantsHemY: 0.868
  },
  street: {
    top: () => clothMat(0xffffff, { map: denimTex(), roughness: 0.66 }),
    bottom: () => clothMat(0x2b4a73, { map: denimTex(), roughness: 0.72 }),
    shoes: () => clothMat(0xf3f1eb, { roughness: 0.48 }),
    sleeve: 'long',
    pants: 'long',
    inflate: 0.024,
    hemY: 0.842,
    neckY: 1.366,
    pantsHemY: 0.862
  },
  smart: {
    top: () => clothMat(0xc4a06a, { map: fabricTex('#c4a06a', '#a78450'), roughness: 0.88 }),
    bottom: () => clothMat(0x2c3550, { map: fabricTex('#2c3550', '#232a40'), roughness: 0.76 }),
    shoes: () => clothMat(0x4a3020, { roughness: 0.4, metalness: 0.08 }),
    sleeve: 'long',
    pants: 'skirt',
    inflate: 0.020,
    hemY: 0.918,
    neckY: 1.366,
    skirtHemY: 0.58,
    skirtHemR: 0.24
  },
  sport: {
    top: () => clothMat(0xe07a62, { map: fabricTex('#e07a62', '#c45e4a'), roughness: 0.58 }),
    bottom: () => clothMat(0x1c1c22, { roughness: 0.5 }),
    shoes: () => clothMat(0xf4f7fb, { roughness: 0.44 }),
    sleeve: 'short',
    pants: 'long',
    inflate: 0.020,
    hemY: 0.852,
    neckY: 1.364,
    pantsHemY: 0.870
  },
  evening: {
    top: () => clothMat(0x7a2038, { map: fabricTex('#7a2038', '#5c1628'), roughness: 0.38, metalness: 0.12 }),
    bottom: () => clothMat(0x6a1b30, { map: fabricTex('#6a1b30', '#4e1424'), roughness: 0.4, metalness: 0.1 }),
    shoes: () => clothMat(0x24161c, { roughness: 0.32, metalness: 0.16 }),
    sleeve: 'short',
    pants: 'gown',
    inflate: 0.020,
    hemY: 0.955,
    neckY: 1.362,
    skirtHemY: 0.06,
    skirtHemR: 0.32
  }
};

export function createOutfitSystem(vrm) {
  const clothing = [];
  const byKind = { tops: [], bottoms: [], onepiece: [], shoes: [] };
  const origMat = new Map();
  vrm.scene.traverse((o) => {
    if (!o.isMesh) return;
    const kind = classify(o);
    if (!kind) return;
    clothing.push(o);
    byKind[kind].push(o);
    origMat.set(o, o.material);
    o.userData.outfitKind = kind;
  });

  const body = findBodyMesh(vrm);
  const clean = createCleanBody(vrm, body);
  const hips = findBone(vrm.scene, 'J_Bip_C_Hips');
  const extras = [];
  const shells = [];

  function clearShells() {
    shells.forEach((m) => {
      if (m.parent) m.parent.remove(m);
      if (m.geometry) m.geometry.dispose();
    });
    shells.length = 0;
    extras.forEach((o) => { if (o.parent) o.parent.remove(o); });
    extras.length = 0;
  }

  function addExtra(mesh, bone) {
    mesh.castShadow = true;
    mesh.frustumCulled = false;
    bone.add(mesh);
    extras.push(mesh);
  }

  function buildLook(id) {
    clearShells();
    if (!body || !LOOKS[id]) return;
    const look = LOOKS[id];
    shells.push(makeSkinned(body, buildTop(body, look), look.top()));
    if (look.pants === 'long') shells.push(makeSkinned(body, buildPants(body, look), look.bottom()));
    else shells.push(makeSkinned(body, buildSkirt(body, look), look.bottom()));
    shells.push(makeSkinned(body, buildShoes(body, look), look.shoes()));
    if (look.pants === 'gown' && hips) {
      const sash = new THREE.Mesh(
        new THREE.TorusGeometry(0.122, 0.01, 8, 22),
        clothMat(0xd4b06a, { metalness: 0.45, roughness: 0.32 })
      );
      sash.rotation.x = Math.PI / 2;
      sash.position.set(0, 0.03, 0);
      addExtra(sash, hips);
    }
  }

  let current = 'default';
  function apply(id) {
    const next = OUTFITS.some((o) => o.id === id) ? id : 'default';
    current = next;
    if (next === 'default') {
      clearShells();
      clothing.forEach((mesh) => {
        mesh.visible = true;
        mesh.material = origMat.get(mesh);
        mesh.material.needsUpdate = true;
      });
      if (body) body.visible = true;
      clean.hide();
    } else {
      clothing.forEach((mesh) => { mesh.visible = false; });
      if (body) body.visible = false;
      clean.show();
      buildLook(next);
    }
    return next;
  }

  apply('default');
  return {
    outfits: OUTFITS,
    apply,
    get current() { return current; },
    clothing,
    bodyMesh: body,
    cleanBody: clean,
    groups: {},
    byKind
  };
}
