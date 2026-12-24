import * as THREE from 'three';

const SKIN = 0xdfced1;

function boneIndex(skeleton, name) {
  return skeleton.bones.findIndex((b) => b.name === name);
}

export function bindPos(body, name) {
  const i = boneIndex(body.skeleton, name);
  if (i < 0) return new THREE.Vector3();
  const m = body.skeleton.boneInverses[i].clone().invert();
  const p = new THREE.Vector3().setFromMatrixPosition(m);
  p.applyMatrix4(body.bindMatrix.clone().invert());
  return p;
}

function solidSkinTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 16;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#dfced1';
  ctx.fillRect(0, 0, 16, 16);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function applySkinMap(mat, tex) {
  if (!mat) return mat;
  if (mat.map !== undefined) mat.map = tex;
  if (mat.uniforms) {
    ['map', 'shadeMultiplyTexture', 'rimMultiplyTexture', 'matcapTexture', 'emissiveMap'].forEach((key) => {
      if (mat.uniforms[key]) mat.uniforms[key].value = key === 'matcapTexture' ? null : tex;
    });
  }
  if (mat.color && mat.color.setRGB) mat.color.setRGB(1, 1, 1);
  mat.needsUpdate = true;
  return mat;
}

export function skinMaterial(body) {
  const src = body && (Array.isArray(body.material) ? body.material[0] : body.material);
  if (src && src.clone) {
    return applySkinMap(src.clone(), solidSkinTexture());
  }
  return new THREE.MeshStandardMaterial({
    color: SKIN,
    roughness: 0.58,
    metalness: 0.02
  });
}

export class SkinBuilder {
  constructor(skeleton) {
    this.skeleton = skeleton;
    this.pos = [];
    this.uv = [];
    this.skinIndex = [];
    this.skinWeight = [];
    this.idx = [];
    this.bones = {};
    skeleton.bones.forEach((b, i) => { this.bones[b.name] = i; });
  }

  bi(name) {
    const i = this.bones[name];
    return i == null ? 0 : i;
  }

  addVert(x, y, z, weights) {
    const i = this.pos.length / 3;
    this.pos.push(x, y, z);
    this.uv.push(0.5 + x * 0.4, y * 0.4);
    const pairs = (weights || []).filter((w) => w && w[1] > 0.001).slice(0, 4);
    let sum = 0;
    pairs.forEach((w) => { sum += w[1]; });
    if (!pairs.length || sum <= 0) {
      this.skinIndex.push(this.bi('J_Bip_C_Hips'), 0, 0, 0);
      this.skinWeight.push(1, 0, 0, 0);
    } else {
      for (let k = 0; k < 4; k++) {
        const p = pairs[k];
        this.skinIndex.push(p ? this.bi(p[0]) : 0);
        this.skinWeight.push(p ? p[1] / sum : 0);
      }
    }
    return i;
  }

  addTri(a, b, c) {
    this.idx.push(a, b, c);
  }

  basis(dir) {
    const n = dir.clone().normalize();
    const helper = Math.abs(n.y) < 0.92 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const u = new THREE.Vector3().crossVectors(helper, n).normalize();
    const v = new THREE.Vector3().crossVectors(n, u).normalize();
    return { n, u, v };
  }

  capsule(a, b, r0, r1, radial, segs, weightFn) {
    const dir = b.clone().sub(a);
    if (dir.lengthSq() < 1e-8) return;
    const { u, v } = this.basis(dir);
    const rings = [];
    for (let s = 0; s <= segs; s++) {
      const t = s / segs;
      const r = r0 + (r1 - r0) * t;
      const c = a.clone().lerp(b, t);
      const ring = [];
      for (let i = 0; i < radial; i++) {
        const ang = (i / radial) * Math.PI * 2;
        const px = c.x + (u.x * Math.cos(ang) + v.x * Math.sin(ang)) * r;
        const py = c.y + (u.y * Math.cos(ang) + v.y * Math.sin(ang)) * r;
        const pz = c.z + (u.z * Math.cos(ang) + v.z * Math.sin(ang)) * r;
        ring.push(this.addVert(px, py, pz, weightFn(t, px, py, pz)));
      }
      rings.push(ring);
    }
    for (let s = 0; s < segs; s++) {
      for (let i = 0; i < radial; i++) {
        const i2 = (i + 1) % radial;
        const a0 = rings[s][i], a1 = rings[s][i2];
        const b0 = rings[s + 1][i], b1 = rings[s + 1][i2];
        this.addTri(a0, b0, a1);
        this.addTri(a1, b0, b1);
      }
    }
  }

  lathe(profile, radial, weightFn) {
    const rings = [];
    profile.forEach((p, s) => {
      const t = s / Math.max(1, profile.length - 1);
      const ring = [];
      for (let i = 0; i < radial; i++) {
        const ang = (i / radial) * Math.PI * 2;
        const x = Math.cos(ang) * p.rx;
        const z = (p.cz || 0) + Math.sin(ang) * p.rz;
        ring.push(this.addVert(x, p.y, z, weightFn(t, x, p.y, z, p)));
      }
      rings.push(ring);
    });
    for (let s = 0; s < rings.length - 1; s++) {
      for (let i = 0; i < radial; i++) {
        const i2 = (i + 1) % radial;
        this.addTri(rings[s][i], rings[s + 1][i], rings[s][i2]);
        this.addTri(rings[s][i2], rings[s + 1][i], rings[s + 1][i2]);
      }
    }
  }

  ellipsoid(cx, cy, cz, rx, ry, rz, radial, stacks, weights) {
    const rings = [];
    for (let s = 0; s <= stacks; s++) {
      const v = s / stacks;
      const phi = v * Math.PI;
      const ring = [];
      const y = cy + Math.cos(phi) * ry;
      const rr = Math.max(0.001, Math.sin(phi));
      for (let i = 0; i < radial; i++) {
        const ang = (i / radial) * Math.PI * 2;
        ring.push(this.addVert(
          cx + Math.cos(ang) * rx * rr,
          y,
          cz + Math.sin(ang) * rz * rr,
          weights
        ));
      }
      rings.push(ring);
    }
    for (let s = 0; s < stacks; s++) {
      for (let i = 0; i < radial; i++) {
        const i2 = (i + 1) % radial;
        this.addTri(rings[s][i], rings[s + 1][i], rings[s][i2]);
        this.addTri(rings[s][i2], rings[s + 1][i], rings[s + 1][i2]);
      }
    }
  }

  toGeometry() {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.skinIndex, 4));
    geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.skinWeight, 4));
    geo.setIndex(this.idx);
    geo.computeVertexNormals();
    return geo;
  }
}

export function closeHem(builder, profilePoint, radial, weightFn, drop = 0.012) {
  const outer = [];
  const inner = [];
  for (let i = 0; i < radial; i++) {
    const ang = (i / radial) * Math.PI * 2;
    const x = Math.cos(ang) * profilePoint.rx;
    const z = (profilePoint.cz || 0) + Math.sin(ang) * profilePoint.rz;
    const w = weightFn(0, x, profilePoint.y, z, profilePoint);
    outer.push(builder.addVert(x, profilePoint.y, z, w));
    inner.push(builder.addVert(x * 0.92, profilePoint.y - drop, z * 0.92 + (profilePoint.cz || 0) * 0.08, w));
  }
  for (let i = 0; i < radial; i++) {
    const i2 = (i + 1) % radial;
    builder.addTri(outer[i], inner[i], outer[i2]);
    builder.addTri(outer[i2], inner[i], inner[i2]);
  }
}

export function torsoWeights(y) {
  if (y > 1.32) return [['J_Bip_C_Neck', 0.55], ['J_Bip_C_UpperChest', 0.45]];
  if (y > 1.22) return [['J_Bip_C_UpperChest', 0.75], ['J_Bip_C_Chest', 0.25]];
  if (y > 1.12) return [['J_Bip_C_Chest', 0.7], ['J_Bip_C_Spine', 0.3]];
  if (y > 1.02) return [['J_Bip_C_Spine', 0.65], ['J_Bip_C_Hips', 0.35]];
  return [['J_Bip_C_Hips', 1]];
}

export function limbWeights(t, a, b) {
  if (t < 0.16) return [[a, 1 - t * 1.6], [b, t * 1.6]];
  if (t > 0.84) return [[a, (1 - t) * 1.6], [b, 1 - (1 - t) * 1.6]];
  return [[a, 1 - t], [b, t]];
}

function keepHeadNeckHands(mesh, i) {
  const idx = mesh.geometry.attributes.skinIndex;
  const w = mesh.geometry.attributes.skinWeight;
  for (let k = 0; k < 4; k++) {
    if (w.getComponent(i, k) < 0.18) continue;
    const bone = mesh.skeleton.bones[idx.getComponent(i, k)];
    const n = bone ? bone.name : '';
    if (/Head|Hair|Eye|Face|Adj_/.test(n)) return true;
    if (/Hand|Index|Middle|Ring|Little|Thumb/.test(n)) return true;
  }
  return false;
}

function cleanKeepersMaterial(body) {
  const src = Array.isArray(body.material) ? body.material[0] : body.material;
  if (!src) return body.material;
  const mat = src.clone();
  const map = src.map || (src.uniforms && src.uniforms.map && src.uniforms.map.value);
  const img = map && map.image;
  if (!img) return mat;
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, c.width, c.height);
  const px = data.data;
  const skin = [223, 206, 209];
  for (let i = 0; i < px.length; i += 4) {
    const r = px[i], g = px[i + 1], b = px[i + 2], a = px[i + 3];
    if (a < 16) continue;
    const dark = r < 110 && g < 110 && b < 120;
    const purple = b > r + 16 && b > 70 && r < 160;
    const black = r < 55 && g < 55 && b < 55;
    if (dark || purple || black) {
      px[i] = skin[0];
      px[i + 1] = skin[1];
      px[i + 2] = skin[2];
    }
  }
  ctx.putImageData(data, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = map.flipY;
  tex.needsUpdate = true;
  applySkinMap(mat, tex);
  return mat;
}

function filterHead(body) {
  const geo = body.geometry.clone();
  geo.morphAttributes = {};
  const count = geo.attributes.position.count;
  const keep = new Uint8Array(count);
  for (let i = 0; i < count; i++) keep[i] = keepHeadNeckHands(body, i) ? 1 : 0;
  const index = geo.index;
  const next = [];
  if (index) {
    for (let i = 0; i < index.count; i += 3) {
      const a = index.getX(i), b = index.getX(i + 1), c = index.getX(i + 2);
      if (keep[a] && keep[b] && keep[c]) next.push(a, b, c);
    }
    geo.setIndex(next);
  }
  return geo;
}

function addHand(b, hand, side) {
  const sign = side === 'L' ? -1 : 1;
  const palm = hand.clone();
  palm.x += sign * 0.028;
  b.ellipsoid(palm.x, palm.y, palm.z, 0.028, 0.018, 0.034, 10, 7, [['J_Bip_' + side + '_Hand', 1]]);
  const fingers = [
    ['Index', 0.018],
    ['Middle', 0.006],
    ['Ring', -0.006],
    ['Little', -0.018]
  ];
  fingers.forEach(([finger, zOff]) => {
    const root = new THREE.Vector3(hand.x + sign * 0.042, hand.y - 0.002, hand.z + zOff);
    const tip = new THREE.Vector3(hand.x + sign * 0.092, hand.y - 0.004, hand.z + zOff);
    b.capsule(root, tip, 0.0075, 0.006, 6, 3, () => [['J_Bip_' + side + '_' + finger + '1', 0.55], ['J_Bip_' + side + '_Hand', 0.45]]);
  });
  const thumbRoot = new THREE.Vector3(hand.x + sign * 0.018, hand.y - 0.01, hand.z - 0.028);
  const thumbTip = new THREE.Vector3(hand.x + sign * 0.048, hand.y - 0.016, hand.z - 0.052);
  b.capsule(thumbRoot, thumbTip, 0.008, 0.0065, 6, 3, () => [['J_Bip_' + side + '_Thumb1', 0.6], ['J_Bip_' + side + '_Hand', 0.4]]);
}

function addFoot(b, foot, toe, side) {
  const heel = new THREE.Vector3(foot.x, 0.028, foot.z + 0.034);
  const ball = new THREE.Vector3(toe.x, 0.024, toe.z + 0.01);
  const tip = new THREE.Vector3(toe.x, 0.020, toe.z - 0.028);
  b.capsule(heel, ball, 0.030, 0.028, 12, 6, () => [['J_Bip_' + side + '_Foot', 1]]);
  b.capsule(ball, tip, 0.028, 0.020, 12, 5, (t) => (
    t < 0.45 ? [['J_Bip_' + side + '_Foot', 0.7], ['J_Bip_' + side + '_ToeBase', 0.3]]
      : [['J_Bip_' + side + '_ToeBase', 0.75], ['J_Bip_' + side + '_Foot', 0.25]]
  ));
  b.ellipsoid(foot.x, 0.042, foot.z + 0.006, 0.030, 0.034, 0.028, 12, 7, [['J_Bip_' + side + '_Foot', 1]]);
  b.capsule(
    new THREE.Vector3(foot.x, 0.118, foot.z + 0.004),
    new THREE.Vector3(foot.x, 0.046, foot.z + 0.008),
    0.030, 0.028, 12, 4,
    () => [['J_Bip_' + side + '_Foot', 0.7], ['J_Bip_' + side + '_LowerLeg', 0.3]]
  );
}

function buildGeneratedBody(body) {
  const b = new SkinBuilder(body.skeleton);
  const hips = bindPos(body, 'J_Bip_C_Hips');
  const neck = bindPos(body, 'J_Bip_C_Neck');
  const head = bindPos(body, 'J_Bip_C_Head');
  const lUA = bindPos(body, 'J_Bip_L_UpperArm');
  const lLA = bindPos(body, 'J_Bip_L_LowerArm');
  const lH = bindPos(body, 'J_Bip_L_Hand');
  const rUA = bindPos(body, 'J_Bip_R_UpperArm');
  const rLA = bindPos(body, 'J_Bip_R_LowerArm');
  const rH = bindPos(body, 'J_Bip_R_Hand');
  const lUL = bindPos(body, 'J_Bip_L_UpperLeg');
  const lLL = bindPos(body, 'J_Bip_L_LowerLeg');
  const lF = bindPos(body, 'J_Bip_L_Foot');
  const lT = bindPos(body, 'J_Bip_L_ToeBase');
  const rUL = bindPos(body, 'J_Bip_R_UpperLeg');
  const rLL = bindPos(body, 'J_Bip_R_LowerLeg');
  const rF = bindPos(body, 'J_Bip_R_Foot');
  const rT = bindPos(body, 'J_Bip_R_ToeBase');

  b.lathe([
    { y: 0.872, rx: 0.112, rz: 0.088, cz: -0.004 },
    { y: 0.918, rx: 0.126, rz: 0.096, cz: -0.006 },
    { y: 0.968, rx: 0.124, rz: 0.094, cz: -0.006 },
    { y: 1.020, rx: 0.106, rz: 0.080, cz: -0.010 },
    { y: 1.072, rx: 0.100, rz: 0.076, cz: -0.012 },
    { y: 1.124, rx: 0.114, rz: 0.088, cz: -0.016 },
    { y: 1.178, rx: 0.130, rz: 0.106, cz: -0.028 },
    { y: 1.224, rx: 0.128, rz: 0.098, cz: -0.016 },
    { y: 1.274, rx: 0.124, rz: 0.084, cz: -0.002 },
    { y: 1.322, rx: 0.112, rz: 0.072, cz: 0.014 },
    { y: 1.352, rx: 0.050, rz: 0.044, cz: 0.028 },
    { y: 1.400, rx: 0.046, rz: 0.042, cz: 0.026 }
  ], 24, (_t, _x, y) => torsoWeights(y));

  b.ellipsoid(-0.046, 1.190, -0.074, 0.052, 0.048, 0.046, 12, 8, [['J_Bip_C_Chest', 0.55], ['J_Sec_L_Bust1', 0.45]]);
  b.ellipsoid(0.046, 1.190, -0.074, 0.052, 0.048, 0.046, 12, 8, [['J_Bip_C_Chest', 0.55], ['J_Sec_R_Bust1', 0.45]]);

  b.capsule(
    new THREE.Vector3(0, neck.y - 0.03, neck.z + 0.004),
    new THREE.Vector3(0, head.y + 0.012, head.z + 0.006),
    0.046, 0.044, 16, 5,
    () => [['J_Bip_C_Neck', 0.7], ['J_Bip_C_Head', 0.3]]
  );

  const shoulderL = new THREE.Vector3(-0.096, 1.320, 0.016);
  const shoulderR = new THREE.Vector3(0.096, 1.320, 0.016);
  b.capsule(shoulderL, lUA, 0.048, 0.041, 12, 5, (t) => limbWeights(t, 'J_Bip_C_UpperChest', 'J_Bip_L_UpperArm'));
  b.capsule(shoulderR, rUA, 0.048, 0.041, 12, 5, (t) => limbWeights(t, 'J_Bip_C_UpperChest', 'J_Bip_R_UpperArm'));
  b.capsule(lUA, lLA, 0.040, 0.034, 12, 8, (t) => limbWeights(t, 'J_Bip_L_UpperArm', 'J_Bip_L_LowerArm'));
  b.capsule(rUA, rLA, 0.040, 0.034, 12, 8, (t) => limbWeights(t, 'J_Bip_R_UpperArm', 'J_Bip_R_LowerArm'));
  b.capsule(lLA, lH, 0.033, 0.028, 12, 7, (t) => limbWeights(t, 'J_Bip_L_LowerArm', 'J_Bip_L_Hand'));
  b.capsule(rLA, rH, 0.033, 0.028, 12, 7, (t) => limbWeights(t, 'J_Bip_R_LowerArm', 'J_Bip_R_Hand'));

  const hipL = new THREE.Vector3(lUL.x, hips.y - 0.018, lUL.z);
  const hipR = new THREE.Vector3(rUL.x, hips.y - 0.018, rUL.z);
  b.capsule(hipL, lLL, 0.064, 0.049, 14, 9, (t) => limbWeights(t, 'J_Bip_L_UpperLeg', 'J_Bip_L_LowerLeg'));
  b.capsule(hipR, rLL, 0.064, 0.049, 14, 9, (t) => limbWeights(t, 'J_Bip_R_UpperLeg', 'J_Bip_R_LowerLeg'));
  b.capsule(lLL, lF, 0.047, 0.031, 12, 8, (t) => limbWeights(t, 'J_Bip_L_LowerLeg', 'J_Bip_L_Foot'));
  b.capsule(rLL, rF, 0.047, 0.031, 12, 8, (t) => limbWeights(t, 'J_Bip_R_LowerLeg', 'J_Bip_R_Foot'));
  addFoot(b, lF, lT, 'L');
  addFoot(b, rF, rT, 'R');

  return b.toGeometry();
}

function makeSkinned(body, geo, material, name) {
  const mesh = new THREE.SkinnedMesh(geo, material);
  mesh.bind(body.skeleton, body.bindMatrix);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  mesh.name = name;
  body.parent.add(mesh);
  return mesh;
}

export function createCleanBody(vrm, body) {
  if (!body) {
    return { generated: null, keepers: null, show() {}, hide() {}, source: null };
  }
  const generated = makeSkinned(body, buildGeneratedBody(body), skinMaterial(body), 'cleanBody');
  const keepers = makeSkinned(body, filterHead(body), cleanKeepersMaterial(body), 'cleanKeepers');
  generated.visible = false;
  keepers.visible = false;
  return {
    generated,
    keepers,
    source: generated,
    show() {
      generated.visible = true;
      keepers.visible = true;
    },
    hide() {
      generated.visible = false;
      keepers.visible = false;
    }
  };
}
