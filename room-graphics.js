import * as THREE from 'three';

const QUALITY_KEY = 'vivid-quality';

export function detectMobile() {
  const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  const narrow = Math.min(window.innerWidth || 1280, window.innerHeight || 800) <= 820;
  const touch = (navigator.maxTouchPoints || 0) > 1;
  return !!(coarse || (touch && narrow) || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent || ''));
}

export function resolveQuality(mode) {
  const mobile = detectMobile();
  const high = mode === 'high' || (mode !== 'low' && !mobile);
  return {
    mode: mode || 'auto',
    mobile,
    high,
    dpr: high ? Math.min(window.devicePixelRatio || 1, 2) : Math.min(window.devicePixelRatio || 1, mobile ? 1.35 : 1.5),
    shadowSize: high ? 2048 : 1024,
    anisotropy: high ? 8 : 4,
    dust: high ? 90 : 36,
    shafts: high,
    post: high
  };
}

export function loadQualityMode() {
  const saved = localStorage.getItem(QUALITY_KEY);
  return saved === 'high' || saved === 'low' || saved === 'auto' ? saved : 'auto';
}

export function saveQualityMode(mode) {
  localStorage.setItem(QUALITY_KEY, mode);
}

export function configureRenderer(renderer, quality) {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = quality.high ? 1.08 : 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setPixelRatio(quality.dpr);
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function canvasTexture(canvas, { srgb = true, repeat = null, anisotropy = 4 } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = anisotropy;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (repeat) t.repeat.set(repeat[0], repeat[1]);
  t.needsUpdate = true;
  return t;
}

function hash2(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function valueNoise(x, y) {
  const x0 = Math.floor(x), y0 = Math.floor(y);
  const fx = x - x0, fy = y - y0;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = hash2(x0, y0), b = hash2(x0 + 1, y0);
  const c = hash2(x0, y0 + 1), d = hash2(x0 + 1, y0 + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

function fbm(x, y, oct = 4) {
  let v = 0, a = 0.5, f = 1;
  for (let i = 0; i < oct; i++) {
    v += a * valueNoise(x * f, y * f);
    a *= 0.5;
    f *= 2.03;
  }
  return v;
}

function heightToNormal(height, w, h, strength = 2.4) {
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(w, h);
  const at = (x, y) => height[((y + h) % h) * w + ((x + w) % w)];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      const nx = -dx, ny = -dy, nz = 1;
      const len = Math.hypot(nx, ny, nz) || 1;
      const i = (y * w + x) * 4;
      img.data[i] = Math.round((nx / len * 0.5 + 0.5) * 255);
      img.data[i + 1] = Math.round((ny / len * 0.5 + 0.5) * 255);
      img.data[i + 2] = Math.round((nz / len * 0.5 + 0.5) * 255);
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

export function makeWoodMaps({
  base = [168, 112, 64],
  dark = [92, 54, 28],
  plankH = 42,
  satin = 0.48,
  size = 512,
  repeat = [3.6, 3.2],
  anisotropy = 4
} = {}) {
  const albedo = makeCanvas(size, size);
  const rough = makeCanvas(size, size);
  const actx = albedo.getContext('2d');
  const rctx = rough.getContext('2d');
  const aimg = actx.createImageData(size, size);
  const rimg = rctx.createImageData(size, size);
  const height = new Float32Array(size * size);
  const planks = Math.max(4, Math.round(size / plankH));
  for (let y = 0; y < size; y++) {
    const plank = Math.floor(y / (size / planks));
    const plankShift = (plank * 37) % 90;
    const edge = Math.min(y % (size / planks), (size / planks) - (y % (size / planks)));
    for (let x = 0; x < size; x++) {
      const gx = x + plankShift;
      const grain = fbm(gx * 0.035, y * 0.18 + plank * 3.1, 5);
      const fine = fbm(gx * 0.22, y * 0.9, 3);
      const knot = Math.max(0, 1 - Math.hypot((gx % 180) - 90, (y % 160) - 70) / 18);
      const tone = 0.42 + grain * 0.46 + fine * 0.12 - knot * 0.18;
      const seam = edge < 1.6 ? 0.55 : 1;
      const i = (y * size + x) * 4;
      aimg.data[i] = Math.max(0, Math.min(255, (base[0] * tone + dark[0] * (1 - tone)) * seam));
      aimg.data[i + 1] = Math.max(0, Math.min(255, (base[1] * tone + dark[1] * (1 - tone)) * seam));
      aimg.data[i + 2] = Math.max(0, Math.min(255, (base[2] * tone + dark[2] * (1 - tone)) * seam));
      aimg.data[i + 3] = 255;
      const rv = Math.round((satin + (1 - grain) * 0.18 + (edge < 1.6 ? 0.12 : 0)) * 255);
      rimg.data[i] = rimg.data[i + 1] = rimg.data[i + 2] = rv;
      rimg.data[i + 3] = 255;
      height[y * size + x] = grain * 0.7 + fine * 0.3 - (edge < 1.6 ? 0.45 : 0);
    }
  }
  actx.putImageData(aimg, 0, 0);
  rctx.putImageData(rimg, 0, 0);
  const ncanvas = heightToNormal(height, size, size, 3.1);
  return {
    map: canvasTexture(albedo, { srgb: true, repeat, anisotropy }),
    roughnessMap: canvasTexture(rough, { srgb: false, repeat, anisotropy }),
    normalMap: canvasTexture(ncanvas, { srgb: false, repeat, anisotropy })
  };
}

export function makePlasterMaps({ size = 512, repeat = [2.4, 1.6], anisotropy = 4 } = {}) {
  const albedo = makeCanvas(size, size);
  const rough = makeCanvas(size, size);
  const actx = albedo.getContext('2d');
  const rctx = rough.getContext('2d');
  const aimg = actx.createImageData(size, size);
  const rimg = rctx.createImageData(size, size);
  const height = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const n = fbm(x * 0.035, y * 0.035, 5);
      const speck = fbm(x * 0.18, y * 0.18, 3);
      const i = (y * size + x) * 4;
      aimg.data[i] = Math.round(226 + n * 18 - speck * 8);
      aimg.data[i + 1] = Math.round(210 + n * 14 - speck * 6);
      aimg.data[i + 2] = Math.round(190 + n * 10 - speck * 4);
      aimg.data[i + 3] = 255;
      const rv = Math.round((0.86 + n * 0.1) * 255);
      rimg.data[i] = rimg.data[i + 1] = rimg.data[i + 2] = rv;
      rimg.data[i + 3] = 255;
      height[y * size + x] = n * 0.55 + speck * 0.45;
    }
  }
  actx.putImageData(aimg, 0, 0);
  rctx.putImageData(rimg, 0, 0);
  return {
    map: canvasTexture(albedo, { srgb: true, repeat, anisotropy }),
    roughnessMap: canvasTexture(rough, { srgb: false, repeat, anisotropy }),
    normalMap: canvasTexture(heightToNormal(height, size, size, 1.6), { srgb: false, repeat, anisotropy })
  };
}

export function makeFabricMaps({
  color = [127, 148, 120],
  size = 256,
  repeat = [3.2, 3.2],
  anisotropy = 4,
  weave = 7
} = {}) {
  const albedo = makeCanvas(size, size);
  const rough = makeCanvas(size, size);
  const actx = albedo.getContext('2d');
  const rctx = rough.getContext('2d');
  const aimg = actx.createImageData(size, size);
  const rimg = rctx.createImageData(size, size);
  const height = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const wx = Math.sin(x * weave * 0.35) * 0.5 + 0.5;
      const wy = Math.sin(y * weave * 0.35) * 0.5 + 0.5;
      const thread = (Math.floor(x / 3) + Math.floor(y / 3)) % 2 ? wx : wy;
      const n = fbm(x * 0.08, y * 0.08, 3);
      const shade = 0.78 + thread * 0.16 + n * 0.08;
      const i = (y * size + x) * 4;
      aimg.data[i] = Math.round(color[0] * shade);
      aimg.data[i + 1] = Math.round(color[1] * shade);
      aimg.data[i + 2] = Math.round(color[2] * shade);
      aimg.data[i + 3] = 255;
      const rv = Math.round((0.82 + (1 - thread) * 0.12) * 255);
      rimg.data[i] = rimg.data[i + 1] = rimg.data[i + 2] = rv;
      rimg.data[i + 3] = 255;
      height[y * size + x] = thread * 0.7 + n * 0.3;
    }
  }
  actx.putImageData(aimg, 0, 0);
  rctx.putImageData(rimg, 0, 0);
  return {
    map: canvasTexture(albedo, { srgb: true, repeat, anisotropy }),
    roughnessMap: canvasTexture(rough, { srgb: false, repeat, anisotropy }),
    normalMap: canvasTexture(heightToNormal(height, size, size, 2.2), { srgb: false, repeat, anisotropy })
  };
}

export function makeRugMaps({ size = 512, anisotropy = 4 } = {}) {
  const albedo = makeCanvas(size, size);
  const rough = makeCanvas(size, size);
  const actx = albedo.getContext('2d');
  const rctx = rough.getContext('2d');
  actx.fillStyle = '#cbb79a';
  actx.fillRect(0, 0, size, size);
  const cells = 8, s = size / cells;
  const cols = ['#b08968', '#d9c4a4', '#8d9a86', '#c4a484', '#efe4d2', '#9aa38a'];
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      actx.fillStyle = cols[(x * 3 + y * 5) % cols.length];
      actx.beginPath();
      actx.moveTo(x * s + s / 2, y * s + 4);
      actx.lineTo(x * s + s - 4, y * s + s / 2);
      actx.lineTo(x * s + s / 2, y * s + s - 4);
      actx.lineTo(x * s + 4, y * s + s / 2);
      actx.closePath();
      actx.fill();
    }
  }
  const aimg = actx.getImageData(0, 0, size, size);
  const rimg = rctx.createImageData(size, size);
  const height = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const weave = ((x + y) % 4 < 2 ? 0.12 : 0) + fbm(x * 0.12, y * 0.12, 3) * 0.18;
      const i = (y * size + x) * 4;
      aimg.data[i] = Math.max(0, aimg.data[i] - weave * 28);
      aimg.data[i + 1] = Math.max(0, aimg.data[i + 1] - weave * 24);
      aimg.data[i + 2] = Math.max(0, aimg.data[i + 2] - weave * 18);
      const rv = Math.round((0.9 + weave * 0.08) * 255);
      rimg.data[i] = rimg.data[i + 1] = rimg.data[i + 2] = rv;
      rimg.data[i + 3] = 255;
      height[y * size + x] = weave;
    }
  }
  actx.putImageData(aimg, 0, 0);
  rctx.putImageData(rimg, 0, 0);
  actx.strokeStyle = 'rgba(90,60,40,.28)';
  actx.lineWidth = 12;
  actx.strokeRect(10, 10, size - 20, size - 20);
  return {
    map: canvasTexture(albedo, { srgb: true, anisotropy }),
    roughnessMap: canvasTexture(rough, { srgb: false, anisotropy }),
    normalMap: canvasTexture(heightToNormal(height, size, size, 2.8), { srgb: false, anisotropy })
  };
}

export function makeMetalMaps({ size = 256, anisotropy = 4 } = {}) {
  const rough = makeCanvas(size, size);
  const rctx = rough.getContext('2d');
  const rimg = rctx.createImageData(size, size);
  const height = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const brush = fbm(x * 0.4, y * 0.02, 3);
      const i = (y * size + x) * 4;
      const rv = Math.round((0.28 + brush * 0.22) * 255);
      rimg.data[i] = rimg.data[i + 1] = rimg.data[i + 2] = rv;
      rimg.data[i + 3] = 255;
      height[y * size + x] = brush;
    }
  }
  rctx.putImageData(rimg, 0, 0);
  return {
    roughnessMap: canvasTexture(rough, { srgb: false, repeat: [2, 2], anisotropy }),
    normalMap: canvasTexture(heightToNormal(height, size, size, 1.1), { srgb: false, repeat: [2, 2], anisotropy })
  };
}

export function pbrMaterial(color, maps, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    map: maps && maps.map || null,
    roughnessMap: maps && maps.roughnessMap || null,
    normalMap: maps && maps.normalMap || null,
    normalScale: new THREE.Vector2(opts.normalScale ?? 0.55, opts.normalScale ?? 0.55),
    roughness: opts.roughness ?? 0.7,
    metalness: opts.metalness ?? 0.04,
    envMapIntensity: opts.envMapIntensity ?? 0.85,
    emissive: opts.emissive || 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 1,
    transparent: !!opts.transparent,
    opacity: opts.opacity ?? 1,
    side: opts.side || THREE.FrontSide
  });
}

function buildWarmInteriorEnv() {
  const env = new THREE.Scene();
  const room = new THREE.Mesh(
    new THREE.BoxGeometry(18, 10, 18),
    new THREE.MeshBasicMaterial({ color: 0x3a2a22, side: THREE.BackSide })
  );
  env.add(room);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    new THREE.MeshBasicMaterial({ color: 0x6a4528 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -4.8;
  env.add(floor);
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    new THREE.MeshBasicMaterial({ color: 0xffe6c8 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 4.8;
  env.add(ceiling);
  const windowGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(6.4, 3.4),
    new THREE.MeshBasicMaterial({ color: 0xffb070 })
  );
  windowGlow.position.set(1.2, 0.6, -8.7);
  env.add(windowGlow);
  const sunCore = new THREE.Mesh(
    new THREE.CircleGeometry(1.15, 24),
    new THREE.MeshBasicMaterial({ color: 0xffe1a0 })
  );
  sunCore.position.set(2.1, 1.1, -8.65);
  env.add(sunCore);
  const fillWall = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 6),
    new THREE.MeshBasicMaterial({ color: 0x8aa0c8 })
  );
  fillWall.position.set(-8.6, 0.4, 1.2);
  fillWall.rotation.y = Math.PI / 2;
  env.add(fillWall);
  const lamp = new THREE.PointLight(0xffc078, 18, 20, 2);
  lamp.position.set(4.2, 1.4, 1.2);
  env.add(lamp);
  const hemi = new THREE.HemisphereLight(0xffe2c4, 0x4a3428, 1.4);
  env.add(hemi);
  return env;
}

export function applyEnvironment(renderer, scene) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene = buildWarmInteriorEnv();
  const rt = pmrem.fromScene(envScene, 0.035, 0.1, 40);
  scene.environment = rt.texture;
  if ('environmentIntensity' in scene) scene.environmentIntensity = 0.72;
  pmrem.dispose();
  envScene.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) o.material.dispose();
  });
  return rt.texture;
}

function classifyMaterial(name) {
  const n = (name || '').toLowerCase();
  if (/face|skin|body/.test(n) && !/cloth|tops|bottoms/.test(n)) return 'skin';
  if (/eye|iris|highlight|eyewhite|brow/.test(n)) return 'eye';
  if (/hair/.test(n)) return 'hair';
  if (/cloth|tops|bottoms|skirt|onepiece|accessory|shoes/.test(n)) return 'cloth';
  return 'other';
}

function matsOf(mesh) {
  if (!mesh || !mesh.material) return [];
  return Array.isArray(mesh.material) ? mesh.material : [mesh.material];
}

export function enhanceCharacterMaterials(root) {
  if (!root) return;
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true;
    o.receiveShadow = false;
    matsOf(o).forEach((mat) => {
      if (!mat) return;
      const kind = classifyMaterial(mat.name || o.name);
      if (mat.isMToonMaterial) {
        if (kind === 'skin') {
          mat.shadingShiftFactor = Math.max(mat.shadingShiftFactor || 0, 0.08);
          mat.shadingToonyFactor = Math.min(mat.shadingToonyFactor ?? 0.9, 0.92);
          mat.giEqualizationFactor = Math.max(mat.giEqualizationFactor ?? 0.9, 0.92);
          if (mat.shadeColorFactor) {
            mat.shadeColorFactor.r = Math.min(1, mat.shadeColorFactor.r * 1.04 + 0.04);
            mat.shadeColorFactor.g = Math.min(1, mat.shadeColorFactor.g * 1.03 + 0.03);
            mat.shadeColorFactor.b = Math.min(1, mat.shadeColorFactor.b * 1.02 + 0.02);
          }
          mat.parametricRimColorFactor.setRGB(0.18, 0.12, 0.08);
          mat.rimLightingMixFactor = 0.18;
          mat.parametricRimFresnelPowerFactor = 2.4;
          mat.parametricRimLiftFactor = 0.05;
        } else if (kind === 'hair') {
          mat.parametricRimColorFactor.setRGB(0.62, 0.48, 0.32);
          mat.rimLightingMixFactor = 0.5;
          mat.parametricRimFresnelPowerFactor = 1.7;
          mat.parametricRimLiftFactor = 0.12;
          mat.shadingShiftFactor = (mat.shadingShiftFactor || 0) + 0.04;
        } else if (kind === 'eye') {
          mat.parametricRimColorFactor.setRGB(0.35, 0.32, 0.28);
          mat.rimLightingMixFactor = 0.22;
          if (mat.emissiveIntensity != null) mat.emissiveIntensity = Math.max(mat.emissiveIntensity, 0.08);
        } else {
          mat.parametricRimColorFactor.setRGB(0.28, 0.22, 0.16);
          mat.rimLightingMixFactor = Math.max(mat.rimLightingMixFactor || 0, 0.28);
          mat.parametricRimFresnelPowerFactor = 2.1;
        }
        mat.needsUpdate = true;
      } else if (mat.isMeshStandardMaterial) {
        mat.envMapIntensity = kind === 'skin' ? 0.28 : kind === 'cloth' ? 0.62 : 0.5;
        if (kind === 'skin') {
          mat.roughness = Math.min(mat.roughness ?? 0.62, 0.58);
          mat.metalness = 0.0;
        } else if (kind === 'cloth') {
          mat.roughness = Math.min(0.78, Math.max(0.52, mat.roughness ?? 0.68));
          mat.metalness = /vita|neon|metal/i.test(mat.name || '') ? 0.18 : 0.03;
        }
        mat.needsUpdate = true;
      }
    });
  });
}

export function createCharacterLights(scene) {
  const key = new THREE.DirectionalLight(0xffd2a8, 0.82);
  key.position.set(1.6, 2.4, 1.8);
  const fill = new THREE.DirectionalLight(0xffe8d4, 0.55);
  fill.position.set(-1.4, 1.8, 2.2);
  const rim = new THREE.DirectionalLight(0xffc48a, 0.48);
  rim.position.set(-0.6, 2.1, -2.2);
  const face = new THREE.PointLight(0xffe0c4, 0.55, 3.4, 1.6);
  scene.add(key, fill, rim, face);
  return { key, fill, rim, face };
}

export function updateCharacterLights(lights, avatar, camera) {
  if (!lights || !avatar) return;
  const x = avatar.position.x, z = avatar.position.z;
  lights.key.position.set(x + 1.5, 2.35, z + 1.7);
  lights.fill.position.set(x - 1.3, 1.7, z + 2.0);
  lights.rim.position.set(x - 0.4, 2.05, z - 2.1);
  lights.face.position.set(x, 1.42, z + 0.85);
  if (camera) {
    lights.fill.position.lerp(camera.position, 0.18);
    lights.fill.position.y = Math.max(1.35, lights.fill.position.y);
  }
}

export function makeContactShadow(radius = 0.42, opacity = 0.38) {
  const size = 128;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  g.addColorStop(0, `rgba(28,16,8,${opacity})`);
  g.addColorStop(0.45, `rgba(28,16,8,${opacity * 0.45})`);
  g.addColorStop(1, 'rgba(28,16,8,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 1 })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.012;
  mesh.renderOrder = 1;
  mesh.userData.contactShadow = true;
  return mesh;
}

export function applyShadowQuality(sun, quality) {
  if (!sun || !sun.shadow) return;
  sun.shadow.mapSize.set(quality.shadowSize, quality.shadowSize);
  if (sun.shadow.map) {
    sun.shadow.map.dispose();
    sun.shadow.map = null;
  }
  sun.shadow.needsUpdate = true;
}

export function bindQualityUI(onChange) {
  const row = document.getElementById('qualityRow');
  if (!row) return loadQualityMode();
  const mode = loadQualityMode();
  const paint = (next) => {
    row.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.q === next));
  };
  paint(mode);
  row.querySelectorAll('button').forEach((b) => {
    b.onclick = () => {
      const next = b.dataset.q;
      saveQualityMode(next);
      paint(next);
      onChange(next);
    };
  });
  return mode;
}
