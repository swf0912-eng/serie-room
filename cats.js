// Two free-roaming cats (orange tabby + siamese) sharing the cozy room.
// Model: free BOOTH cat by Sukkodotcom (see cats/cat-data-1.js header).
// Procedural bone animation: every pose is a set of rotations about
// cat-space axes (pitch = +z side axis, yaw = +y, roll = +x forward axis),
// applied as world-space premultiplies so no bone local axis is guessed:
//   local = parentWorldInv * axisAngle(worldAxis, angle) * parentWorld * rest
import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { clone as skeletonClone } from 'three/addons/utils/SkeletonUtils.js';
import { resolveCollision, pointBlocked, randomFreePoint, nearestFreePoint } from './cozy-room.js';
import { makeContactShadow } from './room-graphics.js';

export const CAT_SCALE = 0.0075; // model units are cm; height ends up ~0.47 m
const PIVOT_Y = 0.26; // tilt pivot near body centre so rolls stay grounded
const CAT_RADIUS = 0.19;

// Bone roles mapped from the model's Japanese bone names (measured in cm,
// head +x, tail -x, centre z ~ -5.7). Front legs: 008 chain on +z side,
// 011 chain on -z side. Hind legs: 013 chain +z, 016 chain -z.
export const BONES = {
  root: 'ボーン', hips: 'ボーン001', spine: 'ボーン002',
  chestNeck: 'ボーン003', neck: 'ボーン004', earA: 'ボーン005', earB: 'ボーン006',
  chestFL: 'ボーン007', flU: 'ボーン008', flL: 'ボーン009', flP: 'ボーン009_end',
  chestFR: 'ボーン010', frU: 'ボーン011', frL: 'ボーン012', frP: 'ボーン012_end',
  hlU: 'ボーン013', hlM: 'ボーン014', hlL: 'ボーン015', hlP: 'ボーン015_end',
  hrU: 'ボーン016', hrM: 'ボーン017', hrL: 'ボーン018', hrP: 'ボーン018_end',
  tail0: 'ボーン019', tail1: 'ボーン020', tail2: 'ボーン021',
  tail3: 'ボーン022', tail4: 'ボーン023', tail5: 'ボーン024'
};
const TAIL_KEYS = ['tail0', 'tail1', 'tail2', 'tail3', 'tail4', 'tail5'];
const CHEST_KEYS = ['chestNeck', 'chestFL', 'chestFR'];

// ---------------------------------------------------------------- poses
// A pose: { bodyY, bodyZ, bodyPitch, bodyRoll, rot: { boneKey: [pitch, yaw, roll] } }
// Positive pitch swings a downward leg forward / raises the nose.
function blankPose() {
  return { bodyY: 0, bodyZ: 0, bodyPitch: 0, bodyRoll: 0, rot: {} };
}
function setRot(pose, key, pitch, yaw, roll) {
  pose.rot[key] = [pitch || 0, yaw || 0, roll || 0];
}
function addRot(pose, key, pitch, yaw, roll) {
  const cur = pose.rot[key] || [0, 0, 0];
  pose.rot[key] = [cur[0] + (pitch || 0), cur[1] + (yaw || 0), cur[2] + (roll || 0)];
}
function tailPose(pose, pitch, yawFn) {
  TAIL_KEYS.forEach((k, i) => setRot(pose, k, pitch, yawFn ? yawFn(i) : 0, 0));
}
function earTwitch(pose, t, seed) {
  const gate = Math.pow(Math.max(0, Math.sin(t * 0.53 + seed * 7.3)), 24);
  if (gate > 0.02) addRot(pose, seed > 0.5 ? 'earA' : 'earB', Math.sin(t * 34) * 0.28 * gate, 0, 0);
}
function breathe(pose, t, amp) {
  const b = Math.sin(t * 1.7) * amp;
  addRot(pose, 'spine', b, 0, 0);
  CHEST_KEYS.forEach((k) => addRot(pose, k, b * 0.7, 0, 0));
}

function sitBase(pose, t, seed) {
  pose.bodyY = -0.135;
  setRot(pose, 'root', 0.34, 0, 0);
  setRot(pose, 'spine', 0.1, 0, 0);
  CHEST_KEYS.forEach((k) => setRot(pose, k, 0.06, 0, 0));
  setRot(pose, 'neck', -0.3, Math.sin(t * 0.37 + seed * 5) * 0.22, 0);
  setRot(pose, 'flU', -0.3, 0, 0); setRot(pose, 'flL', -0.05, 0, 0); setRot(pose, 'flP', 0.12, 0, 0);
  setRot(pose, 'frU', -0.3, 0, 0); setRot(pose, 'frL', -0.05, 0, 0); setRot(pose, 'frP', 0.12, 0, 0);
  setRot(pose, 'hlU', 0.95, 0, 0.14); setRot(pose, 'hlM', -1.85, 0, 0); setRot(pose, 'hlL', 1.15, 0, 0); setRot(pose, 'hlP', -0.3, 0, 0);
  setRot(pose, 'hrU', 0.95, 0, -0.14); setRot(pose, 'hrM', -1.85, 0, 0); setRot(pose, 'hrL', 1.15, 0, 0); setRot(pose, 'hrP', -0.3, 0, 0);
  tailPose(pose, -0.07, (i) => 0.34 + Math.sin(t * 1.9 - i * 0.7) * 0.05 * (i / 5));
  breathe(pose, t, 0.014);
  earTwitch(pose, t, seed);
}

function lieBase(pose, t, seed) {
  pose.bodyY = -0.145;
  setRot(pose, 'root', 0.04, 0, 0);
  setRot(pose, 'spine', 0.03, 0, 0);
  setRot(pose, 'flU', 0.62, 0, 0.06); setRot(pose, 'flL', 0.58, 0, 0); setRot(pose, 'flP', -0.55, 0, 0);
  setRot(pose, 'frU', 0.62, 0, -0.06); setRot(pose, 'frL', 0.58, 0, 0); setRot(pose, 'frP', -0.55, 0, 0);
  setRot(pose, 'hlU', 1.0, 0, 0.2); setRot(pose, 'hlM', -1.9, 0, 0); setRot(pose, 'hlL', 1.2, 0, 0); setRot(pose, 'hlP', -0.35, 0, 0);
  setRot(pose, 'hrU', 1.0, 0, -0.2); setRot(pose, 'hrM', -1.9, 0, 0); setRot(pose, 'hrL', 1.2, 0, 0); setRot(pose, 'hrP', -0.35, 0, 0);
  tailPose(pose, -0.05, (i) => 0.3 + Math.sin(t * 1.4 - i * 0.6) * 0.04 * (i / 5));
  breathe(pose, t, 0.016);
  earTwitch(pose, t, seed);
}

export function computePose(name, t, phase, seed, opts) {
  const pose = blankPose();
  const amp = (opts && opts.amp != null) ? opts.amp : 1;
  switch (name) {
    case 'walk': {
      // Diagonal gait: front-left + hind-right in phase, the other pair opposite.
      const leg = (ph, front, uKey, lKey, pKey, mKey) => {
        const s = Math.sin(ph);
        const bend = Math.pow(Math.max(0, Math.cos(ph)), 1.3);
        if (front) {
          const u = 0.4 * s * amp;
          const l = (-0.14 - 0.62 * bend) * amp;
          setRot(pose, uKey, u, 0, 0);
          setRot(pose, lKey, l, 0, 0);
          setRot(pose, pKey, -(u + l) * 0.55 + 0.04, 0, 0);
        } else {
          const u = 0.36 * s * amp;
          const m = (-0.1 - 0.55 * bend) * amp;
          const l = (0.12 + 0.45 * bend) * amp;
          setRot(pose, uKey, u, 0, 0);
          setRot(pose, mKey, m, 0, 0);
          setRot(pose, lKey, l, 0, 0);
          setRot(pose, pKey, -(u + m + l) * 0.5, 0, 0);
        }
      };
      leg(phase, true, 'flU', 'flL', 'flP');
      leg(phase + Math.PI, true, 'frU', 'frL', 'frP');
      leg(phase + Math.PI, false, 'hlU', 'hlL', 'hlP', 'hlM');
      leg(phase, false, 'hrU', 'hrL', 'hrP', 'hrM');
      pose.bodyY = -0.004 + Math.sin(phase * 2) * 0.006 * amp;
      pose.bodyPitch = Math.sin(phase * 2 + 0.8) * 0.025 * amp;
      pose.bodyRoll = Math.sin(phase) * 0.035 * amp;
      setRot(pose, 'root', 0, Math.sin(phase) * 0.03 * amp, 0);
      setRot(pose, 'spine', 0, Math.sin(phase) * 0.05 * amp, 0);
      CHEST_KEYS.forEach((k) => setRot(pose, k, 0, -Math.sin(phase) * 0.04 * amp, 0));
      setRot(pose, 'neck', Math.sin(phase * 2) * 0.04, -Math.sin(phase) * 0.03, 0);
      tailPose(pose, Math.sin(phase * 2) * 0.04, (i) => Math.sin(phase - i * 0.7) * 0.13);
      break;
    }
    case 'sit':
      sitBase(pose, t, seed);
      break;
    case 'groom': {
      sitBase(pose, t, seed);
      const rub = Math.sin(t * 5.2);
      setRot(pose, 'flU', 1.15, 0, 0.1);
      setRot(pose, 'flL', -2.5 + rub * 0.16, 0, 0);
      setRot(pose, 'flP', 0.45, 0, 0);
      addRot(pose, 'spine', 0.12, 0, 0);
      setRot(pose, 'neck', -1.0 + rub * 0.07, -0.34, 0.08);
      break;
    }
    case 'lie':
      lieBase(pose, t, seed);
      setRot(pose, 'neck', -0.02, Math.sin(t * 0.3 + seed * 4) * 0.3, 0);
      break;
    case 'sleepLoaf':
      lieBase(pose, t, seed);
      pose.bodyY = -0.152;
      setRot(pose, 'spine', 0.09, 0, 0);
      setRot(pose, 'neck', -0.58, 0.18, 0.1);
      breathe(pose, t, 0.02);
      break;
    case 'sleepSide': {
      pose.bodyRoll = 1.3;
      pose.bodyY = -0.122;
      pose.bodyZ = -0.03;
      setRot(pose, 'root', 0.06, 0, 0);
      setRot(pose, 'spine', 0.14, 0.06, 0);
      CHEST_KEYS.forEach((k) => setRot(pose, k, 0.05, 0, 0));
      setRot(pose, 'neck', -0.28, 0.3, 0.12);
      setRot(pose, 'flU', 0.38, 0, 0.12); setRot(pose, 'flL', -0.55, 0, 0); setRot(pose, 'flP', 0.25, 0, 0);
      setRot(pose, 'frU', 0.3, 0, -0.1); setRot(pose, 'frL', -0.45, 0, 0); setRot(pose, 'frP', 0.2, 0, 0);
      setRot(pose, 'hlU', 0.62, 0, 0.18); setRot(pose, 'hlM', -1.05, 0, 0); setRot(pose, 'hlL', 0.72, 0, 0); setRot(pose, 'hlP', -0.25, 0, 0);
      setRot(pose, 'hrU', 0.55, 0, -0.15); setRot(pose, 'hrM', -0.95, 0, 0); setRot(pose, 'hrL', 0.65, 0, 0); setRot(pose, 'hrP', -0.22, 0, 0);
      tailPose(pose, -0.04, (i) => 0.26 + Math.sin(t * 0.9 - i * 0.5) * 0.03 * (i / 5));
      breathe(pose, t, 0.022);
      earTwitch(pose, t, seed);
      break;
    }
    case 'stretch': {
      const sway = Math.sin(t * 2.2);
      pose.bodyY = 0.0 + sway * 0.006;
      setRot(pose, 'root', -0.3, 0, 0);
      setRot(pose, 'spine', -0.08, 0, 0);
      CHEST_KEYS.forEach((k) => setRot(pose, k, -0.05, 0, 0));
      setRot(pose, 'neck', -0.32 + sway * 0.05, 0, 0);
      setRot(pose, 'flU', 0.86 + Math.sin(t * 3.4) * 0.05, 0, 0.05);
      setRot(pose, 'flL', 0.62, 0, 0); setRot(pose, 'flP', -0.4, 0, 0);
      setRot(pose, 'frU', 0.86 + Math.sin(t * 3.4 + Math.PI) * 0.05, 0, -0.05);
      setRot(pose, 'frL', 0.62, 0, 0); setRot(pose, 'frP', -0.4, 0, 0);
      setRot(pose, 'hlU', -0.28, 0, 0.08); setRot(pose, 'hlM', -0.12, 0, 0); setRot(pose, 'hlL', 0.18, 0, 0); setRot(pose, 'hlP', -0.1, 0, 0);
      setRot(pose, 'hrU', -0.28, 0, -0.08); setRot(pose, 'hrM', -0.12, 0, 0); setRot(pose, 'hrL', 0.18, 0, 0); setRot(pose, 'hrP', -0.1, 0, 0);
      tailPose(pose, 0.17, (i) => Math.sin(t * 2.6 - i * 0.6) * 0.1);
      break;
    }
    case 'belly': {
      pose.bodyRoll = 2.45 + Math.sin(t * 4.6) * 0.2;
      pose.bodyY = -0.088;
      pose.bodyZ = -0.01;
      setRot(pose, 'root', -0.08, 0, 0);
      setRot(pose, 'spine', -0.14, Math.sin(t * 4.6) * 0.08, 0);
      setRot(pose, 'neck', -0.3, Math.sin(t * 3.1) * 0.3, 0);
      const paw = Math.sin(t * 6.2);
      setRot(pose, 'flU', 0.72 + paw * 0.12, 0, 0.15); setRot(pose, 'flL', -1.12, 0, 0); setRot(pose, 'flP', 0.4, 0, 0);
      setRot(pose, 'frU', 0.72 - paw * 0.12, 0, -0.15); setRot(pose, 'frL', -1.12, 0, 0); setRot(pose, 'frP', 0.4, 0, 0);
      setRot(pose, 'hlU', 0.82, 0, 0.22); setRot(pose, 'hlM', -1.22, 0, 0); setRot(pose, 'hlL', 0.82, 0, 0); setRot(pose, 'hlP', -0.3, 0, 0);
      setRot(pose, 'hrU', 0.82, 0, -0.22); setRot(pose, 'hrM', -1.22, 0, 0); setRot(pose, 'hrL', 0.82, 0, 0); setRot(pose, 'hrP', -0.3, 0, 0);
      tailPose(pose, -0.03, (i) => Math.sin(t * 5 - i * 0.7) * 0.16);
      break;
    }
    case 'rub': {
      const sway = Math.sin(t * 2.4);
      pose.bodyRoll = sway * 0.26;
      pose.bodyY = -0.004;
      setRot(pose, 'root', 0, sway * 0.1, 0);
      setRot(pose, 'spine', 0.04, sway * 0.16, 0);
      setRot(pose, 'neck', -0.18, Math.sin(t * 2.4 + 0.7) * 0.5, sway * 0.18);
      setRot(pose, 'flU', Math.max(0, sway) * 0.3, 0, 0.06); setRot(pose, 'flL', -Math.max(0, sway) * 0.4, 0, 0);
      setRot(pose, 'frU', Math.max(0, -sway) * 0.3, 0, -0.06); setRot(pose, 'frL', -Math.max(0, -sway) * 0.4, 0, 0);
      tailPose(pose, 0.13, (i) => Math.sin(t * 3.2 - i * 0.6) * 0.14);
      earTwitch(pose, t, seed);
      break;
    }
    case 'crouch': {
      pose.bodyY = -0.045;
      setRot(pose, 'root', 0.08, 0, 0);
      setRot(pose, 'neck', -0.12, 0, 0);
      setRot(pose, 'flU', 0.35, 0, 0.05); setRot(pose, 'flL', -0.55, 0, 0); setRot(pose, 'flP', 0.25, 0, 0);
      setRot(pose, 'frU', 0.35, 0, -0.05); setRot(pose, 'frL', -0.55, 0, 0); setRot(pose, 'frP', 0.25, 0, 0);
      setRot(pose, 'hlU', 0.55, 0, 0.1); setRot(pose, 'hlM', -0.85, 0, 0); setRot(pose, 'hlL', 0.55, 0, 0); setRot(pose, 'hlP', -0.2, 0, 0);
      setRot(pose, 'hrU', 0.55, 0, -0.1); setRot(pose, 'hrM', -0.85, 0, 0); setRot(pose, 'hrL', 0.55, 0, 0); setRot(pose, 'hrP', -0.2, 0, 0);
      tailPose(pose, -0.06, (i) => Math.sin(t * 4 - i * 0.6) * 0.06);
      break;
    }
    case 'jump': {
      setRot(pose, 'root', -0.06, 0, 0);
      setRot(pose, 'spine', -0.12, 0, 0);
      setRot(pose, 'neck', 0.16, 0, 0);
      setRot(pose, 'flU', 0.55, 0, 0.06); setRot(pose, 'flL', -0.72, 0, 0); setRot(pose, 'flP', 0.3, 0, 0);
      setRot(pose, 'frU', 0.55, 0, -0.06); setRot(pose, 'frL', -0.72, 0, 0); setRot(pose, 'frP', 0.3, 0, 0);
      setRot(pose, 'hlU', -0.55, 0, 0.1); setRot(pose, 'hlM', 0.35, 0, 0); setRot(pose, 'hlL', -0.3, 0, 0); setRot(pose, 'hlP', 0.1, 0, 0);
      setRot(pose, 'hrU', -0.55, 0, -0.1); setRot(pose, 'hrM', 0.35, 0, 0); setRot(pose, 'hrL', -0.3, 0, 0); setRot(pose, 'hrP', 0.1, 0, 0);
      tailPose(pose, -0.09, (i) => Math.sin(t * 3 - i * 0.6) * 0.08);
      break;
    }
    case 'stand':
    default: {
      setRot(pose, 'neck', Math.sin(t * 0.31 + seed * 6) * 0.09,
        Math.sin(t * 0.23 + seed * 9) * 0.28, Math.sin(t * 0.19 + seed * 3) * 0.05);
      setRot(pose, 'flU', 0.02, 0, 0.02); setRot(pose, 'frU', -0.02, 0, -0.02);
      setRot(pose, 'hlU', -0.02, 0, 0.03); setRot(pose, 'hrU', 0.02, 0, -0.03);
      tailPose(pose, 0.04 + Math.sin(t * 1.3 + seed * 4) * 0.03,
        (i) => Math.sin(t * 1.7 + seed * 5 - i * 0.6) * 0.1);
      breathe(pose, t, 0.013);
      earTwitch(pose, t, seed);
      break;
    }
  }
  return pose;
}

export function blendPose(cur, target, k) {
  cur.bodyY += (target.bodyY - cur.bodyY) * k;
  cur.bodyZ += (target.bodyZ - cur.bodyZ) * k;
  cur.bodyPitch += (target.bodyPitch - cur.bodyPitch) * k;
  cur.bodyRoll += (target.bodyRoll - cur.bodyRoll) * k;
  const keys = new Set([...Object.keys(cur.rot), ...Object.keys(target.rot)]);
  for (const key of keys) {
    const c = cur.rot[key] || [0, 0, 0];
    const tg = target.rot[key] || [0, 0, 0];
    cur.rot[key] = [
      c[0] + (tg[0] - c[0]) * k,
      c[1] + (tg[1] - c[1]) * k,
      c[2] + (tg[2] - c[2]) * k
    ];
  }
  return cur;
}

// ---------------------------------------------------------------- rig
const _q1 = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const _q3 = new THREE.Quaternion();
const _axis = new THREE.Vector3();
const CAT_AXES = [
  new THREE.Vector3(0, 0, 1), // pitch
  new THREE.Vector3(0, 1, 0), // yaw
  new THREE.Vector3(1, 0, 0)  // roll
];

// Wrap a parsed/cloned FBX object: group (position + yaw) > tilt > spin > model.
// Model head is +x; spin turns it to the room convention (forward +z).
export function buildRig(model) {
  const group = new THREE.Group();
  const tilt = new THREE.Group();
  tilt.rotation.order = 'ZXY';
  tilt.position.y = PIVOT_Y;
  const spin = new THREE.Group();
  spin.rotation.y = -Math.PI / 2;
  spin.position.y = -PIVOT_Y;
  model.scale.setScalar(CAT_SCALE);
  // Centre the body over the group origin and lift paws to y = 0.
  model.position.set(-0.0428, 0.022, 0.045);
  spin.add(model);
  tilt.add(spin);
  group.add(tilt);

  const byName = {};
  model.traverse((o) => { if (o.isBone) byName[o.name] = o; });
  const bones = {};
  const rest = {};
  for (const [key, name] of Object.entries(BONES)) {
    const bone = byName[name];
    if (!bone) continue;
    bones[key] = bone;
    rest[key] = bone.quaternion.clone();
  }
  const depth = (bone) => {
    let d = 0;
    let p = bone.parent;
    while (p) { d++; p = p.parent; }
    return d;
  };
  const order = Object.keys(bones).sort((a, b) => depth(bones[a]) - depth(bones[b]));
  return { group, tilt, spin, model, bones, rest, order };
}

export function applyPose(rig, pose) {
  rig.tilt.position.y = PIVOT_Y + pose.bodyY;
  rig.tilt.position.x = -pose.bodyZ; // cat +z side maps to group -x
  rig.tilt.rotation.x = -pose.bodyPitch; // nose up is negative rotation.x
  rig.tilt.rotation.z = pose.bodyRoll;
  for (const key of rig.order) rig.bones[key].quaternion.copy(rig.rest[key]);
  rig.group.updateMatrixWorld(true);
  // World directions of the cat-space axes under the current tilt.
  rig.tilt.getWorldQuaternion(_q3);
  _q3.multiply(_q1.setFromAxisAngle(_axis.set(0, 1, 0), -Math.PI / 2));
  const worldAxes = CAT_AXES.map((a) => a.clone().applyQuaternion(_q3));
  for (const key of rig.order) {
    const angles = pose.rot[key];
    if (!angles) continue;
    const bone = rig.bones[key];
    for (let i = 0; i < 3; i++) {
      const ang = angles[i];
      if (!ang || Math.abs(ang) < 1e-5) continue;
      bone.parent.getWorldQuaternion(_q1);
      _q2.setFromAxisAngle(worldAxes[i], ang);
      // local = parentWorldInv * R * parentWorld * currentLocal
      bone.quaternion.premultiply(_q1).premultiply(_q2).premultiply(_q1.invert());
    }
  }
  rig.model.updateMatrixWorld(true);
}

// ---------------------------------------------------------------- system
const SOFA = { x: -3.35, z: 3.15, seatY: 0.47 }; // matches cozy-room.js sofa
const MEOWS = ['喵～', '喵嗚～', '呼嚕呼嚕…', '喵！', '咪～'];
const PET_LINES = {
  orange: ['橘子翻肚了！好可愛～', '橘子蹭蹭，毛好軟喔。', '橘子又在撒嬌了，摸摸頭。'],
  siamese: ['芝麻呼嚕呼嚕的，心情很好呢。', '芝麻蹭過來了，好乖好乖。', '芝麻的藍眼睛好漂亮，摸摸。']
};

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const el = document.createElement('script');
    el.src = src;
    el.onload = resolve;
    el.onerror = () => reject(new Error('load failed: ' + src));
    document.head.appendChild(el);
  });
}

function base64ToArrayBuffer(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
function angleLerp(cur, target, maxStep) {
  let d = target - cur;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return cur + Math.max(-maxStep, Math.min(maxStep, d));
}

export function initCats(opts) {
  const { scene, room, stage, camera, getVivid, say } = opts;
  const colliders = room.colliders;
  const bounds = room.walkBounds;
  const cats = [];
  let sofaClaimedBy = null;

  const bubble = document.createElement('div');
  bubble.style.cssText = 'position:absolute;left:0;top:0;transform:translate(-50%,-130%);' +
    'background:rgba(255,250,238,.95);color:#4a3a28;font-size:14px;font-weight:700;' +
    'padding:4px 10px;border-radius:12px;border-bottom-left-radius:3px;opacity:0;' +
    'transition:opacity .2s ease;pointer-events:none;box-shadow:0 4px 14px rgba(0,0,0,.3);z-index:9;white-space:nowrap';
  if (stage) stage.appendChild(bubble);
  let bubbleCat = null;
  let bubbleUntil = 0;

  function meow(cat, now) {
    bubble.textContent = cat.name + '：' + pick(MEOWS);
    bubble.style.opacity = '1';
    bubbleCat = cat;
    bubbleUntil = now + 2.2;
  }

  function makeCat(def, model) {
    const rig = buildRig(model);
    rig.group.name = 'cat-' + def.id;
    const start = nearestFreePoint(def.x, def.z, CAT_RADIUS, colliders, bounds);
    const cat = {
      ...def,
      rig,
      x: start.x, z: start.z, y: 0, yaw: def.yaw,
      mode: 'rest', poseName: 'stand', timer: rand(2, 5),
      phase: rand(0, Math.PI * 2), speed: 0, amp: 0,
      target: null, afterWalk: null, followUntil: 0,
      onSofa: false, jump: null, stuckT: 0, stuckX: start.x, stuckZ: start.z, stuckCount: 0,
      extraPitch: 0, faceYaw: null,
      pose: blankPose()
    };
    rig.group.position.set(cat.x, 0, cat.z);
    rig.group.rotation.y = cat.yaw;
    rig.group.traverse((o) => { o.userData.catId = def.id; });
    scene.add(rig.group);
    const shadow = makeContactShadow(0.34, 0.34);
    shadow.position.set(cat.x, 0.012, cat.z);
    scene.add(shadow);
    cat.shadow = shadow;
    cats.push(cat);
    return cat;
  }

  function otherCat(cat) {
    return cats.find((c) => c !== cat) || null;
  }

  function walkTo(cat, x, z, afterWalk) {
    const p = nearestFreePoint(x, z, CAT_RADIUS, colliders, bounds, cat.x, cat.z);
    cat.target = p;
    cat.finalTarget = p;
    cat.detour = false;
    cat.afterWalk = afterWalk || null;
    cat.mode = 'walk';
    cat.stuckT = 0;
    cat.stuckCount = 0;
    cat.stuckX = cat.x;
    cat.stuckZ = cat.z;
  }

  function rest(cat, poseName, dur, faceYaw) {
    cat.mode = 'rest';
    cat.poseName = poseName;
    cat.timer = dur;
    cat.faceYaw = faceYaw != null ? faceYaw : null;
    cat.target = null;
  }

  function decide(cat, now) {
    if (cat.onSofa) {
      if (Math.random() < 0.55) {
        rest(cat, pick(['sit', 'lie', 'sleepLoaf', 'groom']), rand(9, 18), Math.PI + rand(-0.5, 0.5));
      } else {
        startJump(cat, false);
      }
      return;
    }
    const r = Math.random();
    const other = otherCat(cat);
    if (r < 0.3) {
      const p = randomFreePoint(CAT_RADIUS, colliders, bounds);
      walkTo(cat, p.x, p.z, () => decideRest(cat));
    } else if (r < 0.58) {
      decideRest(cat);
    } else if (r < 0.72) {
      cat.mode = 'follow';
      cat.followUntil = now + rand(9, 15);
      cat.timer = cat.followUntil - now;
    } else if (r < 0.84 && other && !other.onSofa) {
      const a = rand(0, Math.PI * 2);
      walkTo(cat, other.x + Math.sin(a) * 0.52, other.z + Math.cos(a) * 0.52, () => {
        const o = otherCat(cat);
        const face = o ? Math.atan2(o.x - cat.x, o.z - cat.z) : null;
        rest(cat, pick(['sit', 'lie', 'groom']), rand(4, 8), face);
      });
    } else if (!sofaClaimedBy) {
      const off = rand(0.58, 0.72);
      walkTo(cat, SOFA.x + off, SOFA.z - 0.68, () => {
        if (sofaClaimedBy && sofaClaimedBy !== cat) { decideRest(cat); return; }
        cat.sofaOff = off;
        startJump(cat, true);
      });
    } else {
      const p = randomFreePoint(CAT_RADIUS, colliders, bounds);
      walkTo(cat, p.x, p.z, () => decideRest(cat));
    }
  }

  function decideRest(cat) {
    const choices = [
      ['stand', rand(2.5, 5)], ['sit', rand(5, 10)], ['lie', rand(7, 14)],
      ['groom', rand(5, 8)], ['stretch', rand(3.5, 5)],
      ['sleepLoaf', rand(12, 22)], ['sleepSide', rand(12, 24)]
    ];
    const weights = [0.16, 0.24, 0.2, 0.14, 0.08, 0.09, 0.09];
    let r = Math.random();
    for (let i = 0; i < choices.length; i++) {
      r -= weights[i];
      if (r <= 0) { rest(cat, choices[i][0], choices[i][1]); return; }
    }
    rest(cat, 'sit', 6);
  }

  function startJump(cat, up) {
    const off = cat.sofaOff || 0;
    if (up) {
      sofaClaimedBy = cat;
      cat.jump = {
        stage: 'crouch', t: 0, up: true,
        from: { x: cat.x, y: 0, z: cat.z },
        to: { x: SOFA.x + off, y: SOFA.seatY, z: SOFA.z - 0.02 },
        yaw: 0
      };
    } else {
      cat.jump = {
        stage: 'crouch', t: 0, up: false,
        from: { x: cat.x, y: SOFA.seatY, z: cat.z },
        to: { x: SOFA.x + off, y: 0, z: SOFA.z - 0.68 },
        yaw: Math.PI
      };
    }
    cat.mode = 'jump';
  }

  function updateJump(cat, dt) {
    const j = cat.jump;
    j.t += dt;
    cat.yaw = angleLerp(cat.yaw, j.yaw, dt * 4);
    if (j.stage === 'crouch') {
      cat.poseName = 'crouch';
      if (j.t >= 0.38) { j.stage = 'air'; j.t = 0; }
      return;
    }
    if (j.stage === 'air') {
      const dur = 0.62;
      const u = Math.min(1, j.t / dur);
      cat.poseName = 'jump';
      cat.x = j.from.x + (j.to.x - j.from.x) * u;
      cat.z = j.from.z + (j.to.z - j.from.z) * u;
      cat.y = j.from.y + (j.to.y - j.from.y) * u + Math.sin(u * Math.PI) * 0.3;
      cat.extraPitch = 0.52 * Math.sin(Math.PI * (0.5 - u));
      if (u >= 1) { j.stage = 'land'; j.t = 0; cat.y = j.to.y; cat.extraPitch = 0; }
      return;
    }
    // land
    cat.poseName = 'crouch';
    if (j.t >= 0.32) {
      cat.onSofa = j.up;
      if (!j.up && sofaClaimedBy === cat) sofaClaimedBy = null;
      cat.jump = null;
      if (cat.onSofa) rest(cat, pick(['sit', 'lie']), rand(9, 16), Math.PI + rand(-0.5, 0.5));
      else decideRest(cat);
    }
  }

  function steer(cat, dt, tx, tz, arriveDist, maxSpeed) {
    const dx = tx - cat.x;
    const dz = tz - cat.z;
    const dist = Math.hypot(dx, dz);
    if (dist <= arriveDist) {
      cat.speed = Math.max(0, cat.speed - dt * 2.2);
      return true;
    }
    const desiredYaw = Math.atan2(dx, dz);
    cat.yaw = angleLerp(cat.yaw, desiredYaw, dt * 2.8);
    let dyaw = desiredYaw - cat.yaw;
    while (dyaw > Math.PI) dyaw -= Math.PI * 2;
    while (dyaw < -Math.PI) dyaw += Math.PI * 2;
    const align = Math.max(0.15, Math.cos(dyaw));
    const targetSpeed = maxSpeed * align * Math.min(1, 0.35 + dist / 0.7);
    cat.speed += Math.max(-dt * 2.4, Math.min(dt * 1.6, targetSpeed - cat.speed));
    const nx = cat.x + Math.sin(cat.yaw) * cat.speed * dt;
    const nz = cat.z + Math.cos(cat.yaw) * cat.speed * dt;
    const resolved = resolveCollision(nx, nz, CAT_RADIUS, colliders, bounds);
    cat.x = resolved.x;
    cat.z = resolved.z;
    cat.phase += dt * cat.speed * 18.5;
    return false;
  }

  function updateCat(cat, dt, now) {
    cat.timer -= dt;
    let moving = false;
    if (cat.mode === 'walk' && cat.target) {
      moving = true;
      const arrived = steer(cat, dt, cat.target.x, cat.target.z, 0.14, cat.walkSpeed);
      cat.stuckT += dt;
      if (cat.stuckT > 1.1) {
        const moved = Math.hypot(cat.x - cat.stuckX, cat.z - cat.stuckZ);
        cat.stuckT = 0;
        cat.stuckX = cat.x;
        cat.stuckZ = cat.z;
        if (moved < 0.03 && !arrived) {
          cat.stuckCount++;
          if (cat.stuckCount >= 2) {
            const done = cat.afterWalk;
            cat.afterWalk = null;
            if (done) done(); else decideRest(cat);
          } else {
            const p = randomFreePoint(CAT_RADIUS, colliders, bounds);
            cat.target = p; // detour waypoint, then re-aim at the goal
            cat.detour = true;
          }
        }
      }
      if (arrived) {
        if (cat.detour) {
          cat.detour = false;
          cat.target = cat.finalTarget;
        } else {
          const done = cat.afterWalk;
          cat.afterWalk = null;
          cat.speed = 0;
          if (done) done(); else decideRest(cat);
        }
      }
    } else if (cat.mode === 'follow') {
      const v = getVivid ? getVivid() : { x: 0, z: 0 };
      const dx = cat.x - v.x;
      const dz = cat.z - v.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.62) {
        moving = true;
        const ring = 0.55 / Math.max(dist, 0.001);
        steer(cat, dt, v.x + dx * ring, v.z + dz * ring, 0.05, dist > 2 ? 0.88 : cat.walkSpeed);
      } else {
        cat.speed = Math.max(0, cat.speed - dt * 2.2);
        cat.yaw = angleLerp(cat.yaw, Math.atan2(v.x - cat.x, v.z - cat.z), dt * 2.2);
        cat.poseName = cat.timer % 7 < 3.5 ? 'sit' : 'stand';
      }
      if (now >= cat.followUntil) decide(cat, now);
    } else if (cat.mode === 'jump') {
      updateJump(cat, dt);
    } else if (cat.mode === 'pet') {
      if (cat.timer <= 0) rest(cat, pick(['stand', 'sit', 'stretch']), rand(3, 6));
    } else { // rest
      cat.speed = Math.max(0, cat.speed - dt * 2.2);
      if (cat.faceYaw != null) cat.yaw = angleLerp(cat.yaw, cat.faceYaw, dt * 1.8);
      if (cat.timer <= 0) decide(cat, now);
    }

    // Soft separation from the other cat and from Vivid (floor only).
    if (!cat.onSofa && cat.mode !== 'jump') {
      const other = otherCat(cat);
      if (other && !other.onSofa) {
        const dx = cat.x - other.x;
        const dz = cat.z - other.z;
        const d = Math.hypot(dx, dz);
        if (d > 0.001 && d < 0.4) {
          const push = (0.4 - d) * 0.5 * dt * 3;
          const resolved = resolveCollision(cat.x + (dx / d) * push, cat.z + (dz / d) * push, CAT_RADIUS, colliders, bounds);
          cat.x = resolved.x;
          cat.z = resolved.z;
        }
      }
      if (getVivid && cat.mode !== 'follow') {
        const v = getVivid();
        const dx = cat.x - v.x;
        const dz = cat.z - v.z;
        const d = Math.hypot(dx, dz);
        if (d > 0.001 && d < 0.36) {
          const push = (0.36 - d) * dt * 2.5;
          const resolved = resolveCollision(cat.x + (dx / d) * push, cat.z + (dz / d) * push, CAT_RADIUS, colliders, bounds);
          cat.x = resolved.x;
          cat.z = resolved.z;
        }
      }
    }

    // Pose blending: walk targets track tightly, rest poses ease in.
    const poseName = moving && cat.speed > 0.04 ? 'walk' : cat.poseName;
    cat.amp += ((moving ? Math.min(1, cat.speed / cat.walkSpeed + 0.25) : 0) - cat.amp) * Math.min(1, dt * 6);
    const target = computePose(poseName, now, cat.phase, cat.seed, { amp: Math.max(0.35, cat.amp) });
    target.bodyPitch += cat.extraPitch;
    const tau = poseName === 'walk' ? 0.07 : 0.32;
    blendPose(cat.pose, target, 1 - Math.exp(-dt / tau));
    cat.rig.group.position.set(cat.x, cat.y, cat.z);
    cat.rig.group.rotation.y = cat.yaw;
    applyPose(cat.rig, cat.pose);
    if (cat.shadow) {
      cat.shadow.position.set(cat.x, (cat.onSofa || cat.mode === 'jump' ? cat.y : 0) + 0.012, cat.z);
      const airFade = cat.mode === 'jump' ? 0.55 : 1;
      cat.shadow.scale.setScalar(airFade);
    }
  }

  const system = {
    cats,
    ready: null,
    update(dt, now) {
      for (const cat of cats) updateCat(cat, dt, now);
      if (bubbleCat) {
        if (now > bubbleUntil) {
          bubble.style.opacity = '0';
          bubbleCat = null;
        } else if (stage && camera) {
          const head = bubbleCat.rig.bones.neck;
          const p = new THREE.Vector3();
          if (head) head.getWorldPosition(p);
          else p.set(bubbleCat.x, 0.5, bubbleCat.z);
          p.y += 0.22;
          p.project(camera);
          const r = stage.getBoundingClientRect();
          bubble.style.left = ((p.x * 0.5 + 0.5) * r.width) + 'px';
          bubble.style.top = ((-p.y * 0.5 + 0.5) * r.height) + 'px';
        }
      }
    },
    pick(raycaster) {
      if (!cats.length) return null;
      const groups = cats.map((c) => c.rig.group);
      const hits = raycaster.intersectObjects(groups, true);
      for (const h of hits) {
        const id = h.object.userData && h.object.userData.catId;
        if (id) return cats.find((c) => c.id === id) || null;
      }
      return null;
    },
    pet(cat, now) {
      if (!cat || cat.mode === 'jump') return false;
      const wasSleeping = cat.poseName === 'sleepLoaf' || cat.poseName === 'sleepSide';
      cat.mode = 'pet';
      cat.poseName = wasSleeping ? 'stretch' : (Math.random() < 0.55 ? 'belly' : 'rub');
      cat.timer = rand(2.4, 3.2);
      cat.speed = 0;
      meow(cat, now);
      if (say && Math.random() < 0.75) say(pick(PET_LINES[cat.id] || PET_LINES.orange));
      return true;
    }
  };

  system.ready = (async () => {
    await Promise.all([loadScript('cats/cat-data-1.js'), loadScript('cats/cat-data-2.js')]);
    const buffer = base64ToArrayBuffer(window.CAT_FBX_PARTS.join(''));
    const base = new FBXLoader().parse(buffer, '');
    const defs = [
      { id: 'orange', name: '橘子', tex: 'orange', x: 1.25, z: 0.95, yaw: -0.7, seed: 0.31, walkSpeed: 0.5 },
      { id: 'siamese', name: '芝麻', tex: 'siamese', x: -1.45, z: -0.65, yaw: 0.85, seed: 0.73, walkSpeed: 0.58 }
    ];
    for (const def of defs) {
      const model = skeletonClone(base);
      const tex = new THREE.TextureLoader().load(window.CAT_TEX[def.tex]);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      const material = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, metalness: 0 });
      model.traverse((o) => {
        if (o.isMesh) {
          o.material = material;
          o.castShadow = true;
          o.receiveShadow = false;
          o.frustumCulled = false;
        }
      });
      makeCat(def, model);
    }
    return cats;
  })().catch((err) => {
    console.warn('cats failed to load', err);
    return [];
  });

  return system;
}
