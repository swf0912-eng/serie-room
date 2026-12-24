import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const OUTFITS = [
  { id: 'default', name: '原本服裝', line: '換回原本的衣服啦！' },
  {
    id: 'sendagaya-shibu',
    name: '學院針織背心',
    line: '白襯衫配針織背心，今天走學院風！',
    url: './outfits/sendagaya-shibu.glb',
    source: 'Sendagaya_Shibu.vrm'
  },
  {
    id: 'sendagaya-shino',
    name: '藍結學院制服',
    line: '藍領結的學院制服，看起來比較俐落。',
    url: './outfits/sendagaya-shino.glb',
    source: 'Sendagaya_Shino.vrm'
  },
  {
    id: 'darkness-shibu',
    name: '暗黑哥德洋裝',
    line: '暗黑哥德洋裝換好了，有沒有比較神秘？',
    url: './outfits/darkness-shibu.glb',
    source: 'Darkness_Shibu.vrm'
  },
  {
    id: 'victoria-rubin',
    name: '粉白荷葉洋裝',
    line: '粉白荷葉洋裝，轉一圈給你看！',
    url: './outfits/victoria-rubin.glb',
    source: 'Victoria_Rubin.vrm'
  },
  {
    id: 'vita',
    name: '霓虹機能戰衣',
    line: '霓虹機能戰衣上線，閃閃發亮！',
    url: './outfits/vita.glb',
    source: 'Vita.vrm'
  },
  {
    id: 'vivi',
    name: '抹茶女僕裝',
    line: '抹茶女僕裝穿好了，要不要來杯茶？',
    url: './outfits/vivi.glb',
    source: 'Vivi.vrm'
  },
  {
    id: 'hair-sample-dress',
    name: '純白長袖洋裝',
    line: '純白長袖洋裝，今天想走溫柔路線。',
    url: './outfits/hair-sample-dress.glb',
    source: 'HairSample_Female.vrm'
  }
];

function findBodyMeshes(vrm) {
  const meshes = [];
  vrm.scene.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    const n = o.name || '';
    if (n === 'Body' || n.startsWith('Body_') || n.includes('Body_')) meshes.push(o);
  });
  return meshes;
}

function collectBones(root) {
  const map = {};
  root.traverse((o) => {
    if (o.isBone && o.name && !o.userData.outfitExtra && !map[o.name]) map[o.name] = o;
  });
  return map;
}

function gatherOutfitBones(gltf) {
  const bones = [];
  const seen = new Set();
  const add = (bone) => {
    if (!bone || !bone.isBone || seen.has(bone)) return;
    seen.add(bone);
    bones.push(bone);
  };
  gltf.scene.traverse((o) => add(o));
  gltf.scene.traverse((o) => {
    if (o.isSkinnedMesh && o.skeleton) o.skeleton.bones.forEach(add);
  });
  return bones;
}

function adoptExtraBones(bones, vividBones) {
  const extras = [];
  const byName = {};
  bones.forEach((bone) => {
    if (bone.name && !byName[bone.name]) byName[bone.name] = bone;
  });
  const pending = bones.filter((bone) => bone.name && !vividBones[bone.name]);
  let guard = 0;
  while (pending.length && guard < 64) {
    guard += 1;
    for (let i = pending.length - 1; i >= 0; i--) {
      const bone = pending[i];
      const parent = bone.parent;
      const parentName = parent && parent.name;
      const host = parentName
        ? (vividBones[parentName] || (byName[parentName] && byName[parentName].userData.outfitExtra ? byName[parentName] : null))
        : null;
      if (!host) continue;
      if (bone.parent !== host) host.add(bone);
      bone.userData.outfitExtra = true;
      bone.userData.outfitHost = host.name || '';
      extras.push(bone);
      pending.splice(i, 1);
    }
  }
  pending.forEach((bone) => {
    bone.userData.outfitExtra = true;
    bone.userData.outfitHost = (bone.parent && bone.parent.name) || 'J_Bip_C_Hips';
    extras.push(bone);
  });
  return extras;
}

function detachExtras(extras) {
  const set = new Set(extras || []);
  (extras || []).forEach((bone) => {
    if (bone.parent && !set.has(bone.parent)) bone.parent.remove(bone);
  });
}

function attachExtras(extras, vividBones) {
  const set = new Set(extras || []);
  (extras || []).forEach((bone) => {
    if (bone.parent && set.has(bone.parent)) return;
    const hostName = bone.userData.outfitHost;
    const host = (hostName && vividBones[hostName])
      || (extras || []).find((other) => other.name === hostName)
      || vividBones.J_Bip_C_Hips
      || vividBones.J_Bip_C_UpperChest;
    if (host && bone.parent !== host) host.add(bone);
    bone.updateMatrixWorld(true);
  });
}

function convertMaterials(mesh) {
  const src = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  const next = src.map((mat) => {
    if (!mat) return mat;
    const map = mat.map || null;
    if (map) {
      map.colorSpace = THREE.SRGBColorSpace;
      map.needsUpdate = true;
    }
    const alphaMode = mat.alphaTest > 0 || mat.transparent;
    const converted = new THREE.MeshStandardMaterial({
      name: mat.name || '',
      map,
      color: 0xffffff,
      roughness: (mat.name || '').includes('SKIN') ? 0.62 : 0.7,
      metalness: 0.02,
      side: THREE.DoubleSide,
      transparent: !!mat.transparent,
      opacity: mat.opacity ?? 1,
      alphaTest: mat.alphaTest || (alphaMode ? 0.45 : 0),
      depthWrite: !mat.transparent
    });
    converted.needsUpdate = true;
    return converted;
  });
  mesh.material = Array.isArray(mesh.material) ? next : next[0];
}

function bindOutfitScene(gltf, vrm, body) {
  const vividBones = collectBones(vrm.scene);
  const outfitBones = gatherOutfitBones(gltf);
  const extras = adoptExtraBones(outfitBones, vividBones);
  const meshes = [];
  gltf.scene.updateMatrixWorld(true);
  vrm.scene.updateMatrixWorld(true);

  gltf.scene.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    convertMaterials(o);
    const nextBones = o.skeleton.bones.map((bone) => vividBones[bone.name] || bone);
    const skeleton = new THREE.Skeleton(nextBones, o.skeleton.boneInverses);
    o.bind(skeleton, o.bindMatrix);
    o.castShadow = true;
    o.receiveShadow = true;
    o.frustumCulled = false;
    o.name = 'vroidOutfit';
    meshes.push(o);
  });

  const group = new THREE.Group();
  group.name = 'vroidOutfitRoot';
  meshes.forEach((mesh) => group.add(mesh));
  extras.forEach((bone) => {
    if (!bone.parent) {
      const hips = vividBones.J_Bip_C_Hips;
      if (hips) {
        hips.add(bone);
        bone.userData.outfitHost = hips.name;
      }
    }
    bone.updateMatrixWorld(true);
  });
  detachExtras(extras);
  (body && body.parent ? body.parent : vrm.scene).add(group);
  group.visible = false;
  return { group, meshes, extras };
}

export function createOutfitSystem(vrm) {
  const bodyMeshes = findBodyMeshes(vrm);
  const body = bodyMeshes[0] || null;
  const clothing = [];
  vrm.scene.traverse((o) => {
    if (o.isMesh) clothing.push(o);
  });

  const loader = new GLTFLoader();
  const cache = new Map();
  const pending = new Map();
  let current = 'default';
  let active = null;
  let loadToken = 0;

  function setDefaultVisible(visible) {
    bodyMeshes.forEach((mesh) => { mesh.visible = visible; });
  }

  function hideActive() {
    if (active && active.group) active.group.visible = false;
    if (active && active.extras) detachExtras(active.extras);
    active = null;
  }

  async function loadOutfit(spec) {
    if (cache.has(spec.id)) return cache.get(spec.id);
    if (pending.has(spec.id)) return pending.get(spec.id);
    const job = loader.loadAsync(spec.url).then((gltf) => {
      const bound = bindOutfitScene(gltf, vrm, body);
      cache.set(spec.id, bound);
      pending.delete(spec.id);
      return bound;
    }).catch((err) => {
      pending.delete(spec.id);
      throw err;
    });
    pending.set(spec.id, job);
    return job;
  }

  async function apply(id) {
    const spec = OUTFITS.find((o) => o.id === id) || OUTFITS[0];
    const token = ++loadToken;
    if (spec.id === 'default') {
      hideActive();
      setDefaultVisible(true);
      current = 'default';
      return current;
    }
    const bound = await loadOutfit(spec);
    if (token !== loadToken) {
      if (bound !== active) detachExtras(bound.extras);
      return current;
    }
    hideActive();
    setDefaultVisible(false);
    attachExtras(bound.extras, collectBones(vrm.scene));
    bound.group.visible = true;
    bound.meshes.forEach((m) => { m.visible = true; });
    active = bound;
    current = spec.id;
    return current;
  }

  apply('default');
  return {
    outfits: OUTFITS,
    apply,
    get current() { return current; },
    clothing,
    bodyMesh: body,
    bodyMeshes,
    cache
  };
}
