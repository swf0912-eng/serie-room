import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MToonMaterial } from '@pixiv/three-vrm';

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
  },
  {
    id: 'police',
    name: '特警制服',
    line: '特警制服換好了，今天由我來守護這個房間！',
    dataParts: ['./outfits/police-data-1.js', './outfits/police-data-2.js'],
    partsGlobal: 'POLICE_PARTS',
    source: 'ぞんぞん子 警察官 by zonzong_0719 (VRoid Hub)'
  },
  {
    id: 'santa',
    name: '聖誕洋裝',
    line: '聖誕洋裝換好了，禮物準備好了嗎？',
    dataParts: ['./outfits/santa-data-1.js', './outfits/santa-data-2.js'],
    partsGlobal: 'SANTA_PARTS',
    source: 'サンタ by あるないち (VRoid Hub)'
  },
  {
    id: 'sheep',
    name: '羊年針織裝',
    line: '羊年針織裝穿好了，毛茸茸的超暖和！',
    dataParts: ['./outfits/sheep-data-1.js', './outfits/sheep-data-2.js'],
    partsGlobal: 'SHEEP_PARTS',
    source: '白ニットの羊少女 by はねむーん (VRoid Hub)'
  },
  {
    id: 'swimsuit-ocean-bikini',
    name: '海藍比基尼',
    line: '海藍條紋比基尼，夏天就是要去海邊！',
    url: './outfits/swimsuit-ocean-bikini.glb',
    source: 'VRoid Base Female CC0'
  },
  {
    id: 'swimsuit-coral-frill',
    name: '珊瑚荷葉比基尼',
    line: '珊瑚粉荷葉比基尼，荷葉邊好可愛！',
    url: './outfits/swimsuit-coral-frill.glb',
    source: 'VRoid Base Female CC0'
  },
  {
    id: 'swimsuit-school-navy',
    name: '經典校園泳裝',
    line: '深藍校園泳裝穿好了，等等一起下水吧！',
    url: './outfits/swimsuit-school-navy.glb',
    source: 'VRoid Base Female CC0'
  },
  {
    id: 'swimsuit-tropical',
    name: '熱帶印花泳裝',
    line: '熱帶扶桑花泳裝，感覺像在度假～',
    url: './outfits/swimsuit-tropical.glb',
    source: 'VRoid Base Female CC0'
  },
  {
    id: 'swimsuit-sporty',
    name: '運動競泳裝',
    line: '白底水藍競泳裝，今天想游個痛快！',
    url: './outfits/swimsuit-sporty.glb',
    source: 'VRoid Base Female CC0'
  }
];

const _bindWorld = new THREE.Matrix4();
const _predWorld = new THREE.Matrix4();
const _predPos = new THREE.Vector3();
const _bindPos = new THREE.Vector3();
const _restEuler = new THREE.Euler();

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

function isHumanoidBone(name) {
  return !!name && (name === 'Root' || name.startsWith('J_Bip_'));
}

function fallbackParentName(name) {
  if (!name) return 'J_Bip_C_Hips';
  if (name === 'J_Bip_C_Hips') return 'Root';
  if (name === 'J_Bip_C_Spine') return 'J_Bip_C_Hips';
  if (name === 'J_Bip_C_Chest') return 'J_Bip_C_Spine';
  if (name === 'J_Bip_C_UpperChest') return 'J_Bip_C_Chest';
  if (name === 'J_Bip_C_Neck') return 'J_Bip_C_UpperChest';
  if (name === 'J_Bip_C_Head') return 'J_Bip_C_Neck';
  if (/J_Bip_L_Shoulder/.test(name)) return 'J_Bip_C_UpperChest';
  if (/J_Bip_R_Shoulder/.test(name)) return 'J_Bip_C_UpperChest';
  if (/J_Bip_L_UpperArm/.test(name)) return 'J_Bip_L_Shoulder';
  if (/J_Bip_R_UpperArm/.test(name)) return 'J_Bip_R_Shoulder';
  if (/J_Bip_L_LowerArm/.test(name)) return 'J_Bip_L_UpperArm';
  if (/J_Bip_R_LowerArm/.test(name)) return 'J_Bip_R_UpperArm';
  if (/J_Bip_L_Hand/.test(name)) return 'J_Bip_L_LowerArm';
  if (/J_Bip_R_Hand/.test(name)) return 'J_Bip_R_LowerArm';
  if (/J_Bip_L_UpperLeg/.test(name)) return 'J_Bip_C_Hips';
  if (/J_Bip_R_UpperLeg/.test(name)) return 'J_Bip_C_Hips';
  if (/J_Bip_L_LowerLeg/.test(name)) return 'J_Bip_L_UpperLeg';
  if (/J_Bip_R_LowerLeg/.test(name)) return 'J_Bip_R_UpperLeg';
  if (/J_Bip_L_Foot/.test(name)) return 'J_Bip_L_LowerLeg';
  if (/J_Bip_R_Foot/.test(name)) return 'J_Bip_R_LowerLeg';
  if (/J_Bip_L_ToeBase/.test(name)) return 'J_Bip_L_Foot';
  if (/J_Bip_R_ToeBase/.test(name)) return 'J_Bip_R_Foot';
  if (/Bust2$/.test(name)) return name.replace(/2$/, '1');
  if (/Bust1$/.test(name)) return 'J_Bip_C_UpperChest';
  if (/TipSleeve$/.test(name)) return name.replace('TipSleeve', 'LowerSleeve');
  if (/LowerSleeve$/.test(name) && name.includes('_L_')) return 'J_Bip_L_LowerArm';
  if (/LowerSleeve$/.test(name) && name.includes('_R_')) return 'J_Bip_R_LowerArm';
  if (/SkirtSide1$/.test(name)) return name.replace(/1$/, '0');
  if (/SkirtSide2$/.test(name)) return name.replace(/2$/, '1');
  if (/SkirtBack1$/.test(name)) return name.replace(/1$/, '0');
  if (/SkirtBack2$/.test(name)) return name.replace(/2$/, '1');
  if (/SkirtFront1$/.test(name)) return name.replace(/1$/, '0');
  if (/SkirtFront2$/.test(name)) return name.replace(/2$/, '1');
  if (/SkirtSide/.test(name)) return 'J_Bip_C_Hips';
  if (/Skirt(Back|Front)/.test(name) && name.includes('_L_')) return 'J_Bip_L_UpperLeg';
  if (/Skirt(Back|Front)/.test(name) && name.includes('_R_')) return 'J_Bip_R_UpperLeg';
  if (/Sleeve/.test(name) && name.includes('_L_')) return 'J_Bip_L_LowerArm';
  if (/Sleeve/.test(name) && name.includes('_R_')) return 'J_Bip_R_LowerArm';
  if (/Bust/.test(name)) return 'J_Bip_C_UpperChest';
  if (/Skirt/.test(name) && name.includes('_L_')) return 'J_Bip_L_UpperLeg';
  if (/Skirt/.test(name) && name.includes('_R_')) return 'J_Bip_R_UpperLeg';
  return 'J_Bip_C_Hips';
}

function hostForExtra(bone, vividBones, parent) {
  const parentName = (parent && parent.name) || bone.userData.outfitParentName || fallbackParentName(bone.name);
  if (parent && parent.userData && parent.userData.outfitExtra) return parent;
  if (parentName && vividBones[parentName]) return vividBones[parentName];
  const named = fallbackParentName(bone.name);
  if (named && vividBones[named]) return vividBones[named];
  if (/Sleeve/.test(bone.name || '')) {
    return bone.name.includes('_R_') ? vividBones.J_Bip_R_LowerArm : vividBones.J_Bip_L_LowerArm;
  }
  if (/Bust/.test(bone.name || '')) return vividBones.J_Bip_C_UpperChest;
  if (/Skirt/.test(bone.name || '')) {
    return bone.name.includes('_R_') ? vividBones.J_Bip_R_UpperLeg : vividBones.J_Bip_L_UpperLeg;
  }
  return vividBones.J_Bip_C_Spine || vividBones.J_Bip_C_Hips;
}

function collectBindWorlds(gltf, bones) {
  const bindWorld = new Map();
  const consider = (mesh) => {
    if (!mesh || !mesh.isSkinnedMesh || !mesh.skeleton) return;
    mesh.skeleton.bones.forEach((bone, i) => {
      if (!bone || bindWorld.has(bone) || !mesh.skeleton.boneInverses[i]) return;
      bindWorld.set(bone, mesh.skeleton.boneInverses[i].clone().invert());
    });
  };
  gltf.scene.traverse(consider);
  bones.forEach((bone) => {
    if (!bindWorld.has(bone)) {
      bone.updateMatrix();
      bindWorld.set(bone, bone.matrix.clone());
    }
  });
  return bindWorld;
}

function restoreDonorHierarchy(gltf) {
  const bones = gatherOutfitBones(gltf);
  const byName = {};
  bones.forEach((bone) => {
    if (bone.name && !byName[bone.name]) byName[bone.name] = bone;
    bone.updateMatrix();
  });
  const bindWorld = collectBindWorlds(gltf, bones);
  const root = byName.Root || byName.J_Bip_C_Hips || bones[0];

  bones.forEach((bone) => {
    if (!bone || bone === root) return;
    bone.updateMatrix();
    const target = bindWorld.get(bone);
    if (!target) return;
    _bindPos.setFromMatrixPosition(target);
    let best = null;
    let bestErr = Infinity;
    const close = [];
    bones.forEach((other) => {
      if (!other || other === bone) return;
      const parentBind = bindWorld.get(other);
      if (!parentBind) return;
      _predWorld.multiplyMatrices(parentBind, bone.matrix);
      _predPos.setFromMatrixPosition(_predWorld);
      const err = _predPos.distanceTo(_bindPos);
      if (err < bestErr) {
        bestErr = err;
        best = other;
      }
      if (err < 0.006) close.push(other);
    });
    const named = byName[fallbackParentName(bone.name)];
    let parent = null;
    if (named && named !== bone && close.includes(named)) parent = named;
    else if (best && bestErr < 0.006) parent = best;
    else parent = named;
    if (!parent || parent === bone) parent = root;
    if (parent && bone.parent !== parent) parent.add(bone);
    bone.userData.outfitParentName = parent.name || '';
  });
  if (root) root.userData.outfitParentName = '';
  return bones;
}

function adoptExtraBones(bones, vividBones) {
  const extras = [];
  const extraSet = new Set();
  bones.forEach((bone) => {
    if (!bone || !bone.name || isHumanoidBone(bone.name)) return;
    extraSet.add(bone);
  });
  bones.forEach((bone) => {
    if (!extraSet.has(bone)) return;
    const parent = bone.parent;
    const host = hostForExtra(bone, vividBones, parent);
    if (host && bone.parent !== host && !(parent && extraSet.has(parent))) host.add(bone);
    bone.userData.outfitExtra = true;
    bone.userData.outfitHost = (parent && extraSet.has(parent)) ? parent.name : ((host && host.name) || fallbackParentName(bone.name));
    bone.userData.restPosition = bone.position.clone();
    bone.userData.restQuaternion = bone.quaternion.clone();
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
      || hostForExtra(bone, vividBones, null);
    if (host && bone.parent !== host) host.add(bone);
    if (bone.userData.restPosition) bone.position.copy(bone.userData.restPosition);
    if (bone.userData.restQuaternion) bone.quaternion.copy(bone.userData.restQuaternion);
    bone.updateMatrixWorld(true);
  });
}

function findVividSkinMaterial(vrm) {
  let face = null;
  let body = null;
  vrm.scene.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    mats.forEach((mat) => {
      if (!mat || !mat.isMToonMaterial) return;
      const name = mat.name || '';
      if (/Face_00_SKIN/.test(name)) face = mat;
      else if (/Body_00_SKIN/.test(name)) body = mat;
    });
  });
  return face || body;
}

function makeWarmShadeTexture(map) {
  const image = map && map.image;
  if (!image || !image.width || !image.height) return map;
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = pixels.data;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 8) continue;
    data[i] = Math.min(255, data[i] * 0.97 + 6);
    data[i + 1] = Math.min(255, data[i + 1] * 0.90 + 2);
    data[i + 2] = Math.min(255, data[i + 2] * 0.92 + 4);
  }
  ctx.putImageData(pixels, 0, 0);
  const shade = new THREE.CanvasTexture(canvas);
  shade.colorSpace = THREE.SRGBColorSpace;
  shade.flipY = !!map.flipY;
  shade.wrapS = map.wrapS;
  shade.wrapT = map.wrapT;
  shade.magFilter = map.magFilter;
  shade.minFilter = map.minFilter;
  shade.needsUpdate = true;
  return shade;
}

function convertSwimsuitMaterial(mat, faceMat) {
  const map = mat.map || null;
  if (map) {
    map.colorSpace = THREE.SRGBColorSpace;
    map.flipY = false;
    map.needsUpdate = true;
  }
  // Build a fresh MToonMaterial. Cloning Vivid's face material keeps face-only
  // maps/defines and paints the body the wrong color.
  const mtoon = new MToonMaterial();
  mtoon.name = mat.name || 'F00_001_01_Body_00_SKIN';
  mtoon.map = map;
  mtoon.shadeMultiplyTexture = map ? makeWarmShadeTexture(map) : null;
  mtoon.color.setRGB(1, 1, 1);
  mtoon.shadeColorFactor.setRGB(1, 1, 1);
  if (faceMat && faceMat.isMToonMaterial) {
    mtoon.shadingShiftFactor = faceMat.shadingShiftFactor;
    mtoon.shadingToonyFactor = faceMat.shadingToonyFactor;
    mtoon.giEqualizationFactor = faceMat.giEqualizationFactor;
    if (faceMat.color) mtoon.color.copy(faceMat.color);
    if (faceMat.shadeColorFactor) mtoon.shadeColorFactor.copy(faceMat.shadeColorFactor);
  } else {
    mtoon.shadingShiftFactor = 1;
    mtoon.shadingToonyFactor = 1;
    mtoon.giEqualizationFactor = 0.9;
    mtoon.color.setRGB(1, 1, 1);
    mtoon.shadeColorFactor.setRGB(1, 1, 1);
  }
  mtoon.outlineWidthMode = 'none';
  mtoon.outlineWidthFactor = 0;
  mtoon.side = THREE.DoubleSide;
  mtoon.transparent = false;
  mtoon.opacity = 1;
  mtoon.alphaTest = mat.alphaTest || 0.35;
  mtoon.depthWrite = true;
  mtoon.needsUpdate = true;
  if (typeof mtoon.update === 'function') mtoon.update(0);
  return mtoon;
}

function convertMaterials(mesh, vrm, swimsuit) {
  const src = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  const cloth = /CLOTH|Tops|Bottoms|Skirt|Accessory/i;
  const faceMat = vrm ? findVividSkinMaterial(vrm) : null;
  const next = src.map((mat) => {
    if (!mat) return mat;
    const name = mat.name || '';
    if (swimsuit && /F00_001_01_Body_00_SKIN/.test(name)) return convertSwimsuitMaterial(mat, faceMat);
    const map = mat.map || null;
    if (map) {
      map.colorSpace = THREE.SRGBColorSpace;
      map.needsUpdate = true;
    }
    const isCloth = cloth.test(name);
    const alphaMode = mat.alphaTest > 0 || mat.transparent || isCloth;
    const converted = new THREE.MeshStandardMaterial({
      name,
      map,
      color: 0xffffff,
      roughness: name.includes('SKIN') ? 0.62 : 0.7,
      metalness: 0.02,
      side: THREE.DoubleSide,
      transparent: !!mat.transparent,
      opacity: mat.opacity ?? 1,
      alphaTest: mat.alphaTest || (alphaMode ? 0.35 : 0),
      depthWrite: !mat.transparent,
      polygonOffset: isCloth,
      polygonOffsetFactor: isCloth ? -1 : 0,
      polygonOffsetUnits: isCloth ? -1 : 0
    });
    converted.needsUpdate = true;
    return converted;
  });
  mesh.material = Array.isArray(mesh.material) ? next : next[0];
}

function bindOutfitScene(gltf, vrm, body, swimsuit) {
  restoreDonorHierarchy(gltf);
  const vividBones = collectBones(vrm.scene);
  const outfitBones = gatherOutfitBones(gltf);
  const extras = adoptExtraBones(outfitBones, vividBones);
  const meshes = [];
  gltf.scene.updateMatrixWorld(true);
  vrm.scene.updateMatrixWorld(true);

  gltf.scene.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    convertMaterials(o, vrm, swimsuit);
    const nextBones = o.skeleton.bones.map((bone) => {
      if (!bone) return bone;
      if (isHumanoidBone(bone.name) && vividBones[bone.name]) return vividBones[bone.name];
      return bone;
    });
    nextBones.forEach((bone, i) => {
      if (bone) return;
      nextBones[i] = o.skeleton.bones[i];
    });
    const skeleton = new THREE.Skeleton(nextBones, o.skeleton.boneInverses);
    o.bind(skeleton, o.bindMatrix);
    o.castShadow = true;
    o.receiveShadow = true;
    o.frustumCulled = false;
    o.name = 'vroidOutfit';
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    const cloth = mats.some((m) => m && /CLOTH|Tops|Bottoms|Skirt|Accessory/i.test(m.name || ''));
    o.renderOrder = cloth ? 2 : 1;
    meshes.push(o);
  });

  const group = new THREE.Group();
  group.name = 'vroidOutfitRoot';
  meshes.forEach((mesh) => group.add(mesh));
  extras.forEach((bone) => {
    if (!bone.parent) {
      const host = hostForExtra(bone, vividBones, null);
      if (host) {
        host.add(bone);
        bone.userData.outfitHost = host.name;
      }
    }
    bone.updateMatrixWorld(true);
  });
  detachExtras(extras);
  (body && body.parent ? body.parent : vrm.scene).add(group);
  group.visible = false;
  return { group, meshes, extras };
}

function skirtKind(name) {
  if (!name || !/Skirt/i.test(name)) return null;
  if (/Front/i.test(name)) return 'front';
  if (/Back/i.test(name)) return 'back';
  if (/Side/i.test(name)) return 'side';
  return 'other';
}

function applySkirtFollow(extras, vividBones, state) {
  if (!extras || !extras.length) return;
  const leftLeg = vividBones.J_Bip_L_UpperLeg;
  const rightLeg = vividBones.J_Bip_R_UpperLeg;
  const leftPitch = leftLeg ? leftLeg.rotation.x : 0;
  const rightPitch = rightLeg ? rightLeg.rotation.x : 0;
  const avgPitch = (leftPitch + rightPitch) * 0.5;
  const sit = THREE.MathUtils.clamp(avgPitch / 1.35, 0, 1);
  const walk = state && state.walking ? THREE.MathUtils.clamp((state.speed || 0) / 1.02, 0, 1) : 0;
  const seated = !!(state && state.seated);
  const sitAmt = Math.max(sit, seated ? 1 : 0);

  extras.forEach((bone) => {
    const kind = skirtKind(bone.name);
    if (!kind || !bone.userData.restQuaternion) return;
    bone.quaternion.copy(bone.userData.restQuaternion);
    if (bone.userData.restPosition) bone.position.copy(bone.userData.restPosition);
    _restEuler.setFromQuaternion(bone.quaternion, 'XYZ');

    const sideSign = /_L_/.test(bone.name) ? 1 : -1;
    const tip = /2$/.test(bone.name) ? 1 : (/1$/.test(bone.name) ? 0.72 : 0.5);
    let dx = 0;
    let dy = 0;
    let dz = 0;
    let lift = 0;
    let outward = 0;

    if (kind === 'front') {
      dx -= sitAmt * 0.62 * tip;
      dx -= Math.max(0, leftPitch, rightPitch) * 0.18 * walk;
      lift += sitAmt * 0.018 * tip;
      outward += sitAmt * 0.012 * tip;
    } else if (kind === 'back') {
      dx += sitAmt * 0.58 * tip;
      dx += sitAmt * 0.12;
      lift += sitAmt * 0.01 * tip;
      outward += sitAmt * 0.016 * tip;
    } else if (kind === 'side') {
      dz += sideSign * sitAmt * 0.28 * tip;
      dx += sitAmt * 0.08 * tip;
      outward += sitAmt * 0.02 * tip;
    }

    if (walk > 0) {
      const swing = kind === 'front' ? leftPitch - rightPitch : rightPitch - leftPitch;
      dx += swing * 0.22 * tip;
      if (kind === 'side') dz += sideSign * Math.abs(swing) * 0.16 * tip;
      outward += walk * 0.008 * tip;
    }

    bone.rotation.set(_restEuler.x + dx, _restEuler.y + dy, _restEuler.z + dz);
    if (kind === 'side') bone.position.x += sideSign * outward;
    else if (kind === 'front') bone.position.z -= outward;
    else if (kind === 'back') bone.position.z += outward;
    bone.position.y += lift;
  });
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

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const el = document.createElement('script');
      el.src = src;
      el.onload = resolve;
      el.onerror = () => reject(new Error('Failed to load ' + src));
      document.head.appendChild(el);
    });
  }

  async function loadGltf(spec) {
    if (!spec.dataParts) return loader.loadAsync(spec.url);
    for (const src of spec.dataParts) await loadScript(src);
    const b64 = (window[spec.partsGlobal] || []).join('');
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return loader.parseAsync(bytes.buffer, '');
  }

  async function loadOutfit(spec) {
    if (cache.has(spec.id)) return cache.get(spec.id);
    if (pending.has(spec.id)) return pending.get(spec.id);
    const job = loadGltf(spec).then((gltf) => {
      const bound = bindOutfitScene(gltf, vrm, body, /^swimsuit-/.test(spec.id));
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

  function update(dt, state) {
    if (!active || !active.extras) return;
    applySkirtFollow(active.extras, collectBones(vrm.scene), state || {});
  }

  apply('default');
  return {
    outfits: OUTFITS,
    apply,
    update,
    get current() { return current; },
    get wideSleeves() {
      return !!(active && active.extras && active.extras.some((bone) => /Sleeve/i.test(bone.name || '')));
    },
    clothing,
    bodyMesh: body,
    bodyMeshes,
    cache
  };
}
