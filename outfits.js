import * as THREE from 'three';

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
    metalness: opts.metalness ?? 0.04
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

const LOOKS = {
  lounge: {
    tops: () => clothMat(0xf1e4cf, { map: fabricTex('#f1e4cf', '#dcc8aa'), roughness: 0.92 }),
    bottoms: () => clothMat(0x6d8474, { map: fabricTex('#6d8474', '#587060'), roughness: 0.9 }),
    shoes: () => clothMat(0xf4efe6, { roughness: 0.7 }),
    onepiece: () => clothMat(0xf1e4cf, { roughness: 0.9 })
  },
  street: {
    tops: () => clothMat(0xffffff, { map: denimTex(), roughness: 0.66 }),
    bottoms: () => clothMat(0x2b4a73, { map: denimTex(), roughness: 0.72 }),
    shoes: () => clothMat(0xf3f1eb, { roughness: 0.48 }),
    onepiece: () => clothMat(0x35598a, { map: denimTex(), roughness: 0.68 })
  },
  smart: {
    tops: () => clothMat(0xc4a06a, { map: fabricTex('#c4a06a', '#a78450'), roughness: 0.88 }),
    bottoms: () => clothMat(0x2c3550, { map: fabricTex('#2c3550', '#232a40'), roughness: 0.76 }),
    shoes: () => clothMat(0x4a3020, { roughness: 0.4, metalness: 0.08 }),
    onepiece: () => clothMat(0xc4a06a, { roughness: 0.86 })
  },
  sport: {
    tops: () => clothMat(0xe07a62, { map: fabricTex('#e07a62', '#c45e4a'), roughness: 0.58 }),
    bottoms: () => clothMat(0x1c1c22, { roughness: 0.5 }),
    shoes: () => clothMat(0xf4f7fb, { roughness: 0.44 }),
    onepiece: () => clothMat(0xe07a62, { roughness: 0.58 })
  },
  evening: {
    tops: () => clothMat(0x7a2038, { map: fabricTex('#7a2038', '#5c1628'), roughness: 0.38, metalness: 0.12 }),
    bottoms: () => clothMat(0x6a1b30, { map: fabricTex('#6a1b30', '#4e1424'), roughness: 0.4, metalness: 0.1 }),
    shoes: () => clothMat(0x24161c, { roughness: 0.32, metalness: 0.16 }),
    onepiece: () => clothMat(0x7a2038, { roughness: 0.38, metalness: 0.12 })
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

  const hips = findBone(vrm.scene, 'J_Bip_C_Hips');
  const extras = [];
  if (hips) {
    const sash = new THREE.Mesh(
      new THREE.TorusGeometry(0.118, 0.01, 8, 22),
      clothMat(0xd4b06a, { metalness: 0.45, roughness: 0.32 })
    );
    sash.rotation.x = Math.PI / 2;
    sash.position.set(0, 0.04, 0);
    sash.visible = false;
    sash.castShadow = true;
    hips.add(sash);
    extras.push(sash);
  }

  let current = 'default';
  function apply(id) {
    const next = OUTFITS.some((o) => o.id === id) ? id : 'default';
    current = next;
    clothing.forEach((mesh) => {
      mesh.visible = true;
      if (next === 'default') {
        mesh.material = origMat.get(mesh);
      } else {
        const kind = mesh.userData.outfitKind;
        mesh.material = LOOKS[next][kind]();
      }
      mesh.material.needsUpdate = true;
    });
    extras.forEach((o) => { o.visible = next === 'evening'; });
    return next;
  }

  apply('default');
  return {
    outfits: OUTFITS,
    apply,
    get current() { return current; },
    clothing,
    bodyMesh: null,
    groups: {},
    byKind
  };
}
