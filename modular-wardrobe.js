import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const WARDROBE_CATEGORIES = [
  { id: 'sets', name: '套裝', zone: 'full' },
  { id: 'hat', name: '帽子', zone: 'head' },
  { id: 'glasses', name: '眼鏡', zone: 'head' },
  { id: 'earrings', name: '耳環', zone: 'head' },
  { id: 'top', name: '上衣', zone: 'torso' },
  { id: 'pants', name: '褲子', zone: 'hips' },
  { id: 'skirt', name: '裙子', zone: 'hips' },
  { id: 'gloves', name: '手套', zone: 'hands' },
  { id: 'socks', name: '襪子', zone: 'feet' },
  { id: 'shoes', name: '鞋子', zone: 'feet' }
];

export const MODULAR_ITEMS = {
  hat: [
    { id: 'hat-beret', name: '酒紅貝雷帽', line: '貝雷帽戴好了，有沒有比較有氣質？' },
    { id: 'hat-straw', name: '夏日草帽', line: '草帽遮陽剛剛好！' },
    { id: 'hat-baseball', name: '海軍棒球帽', line: '棒球帽一戴，今天走休閒風。' },
    { id: 'hat-beanie', name: '奶油毛線帽', line: '毛線帽暖呼呼的。' },
    { id: 'hat-bucket', name: '卡其漁夫帽', line: '漁夫帽戴起來好輕鬆。' },
    { id: 'hat-witch', name: '星夜魔女帽', line: '魔女帽……今晚要不要施個小魔法？' },
    { id: 'hat-fedora', name: '焦糖紳士帽', line: '紳士帽一壓，氣場出來了。' },
    { id: 'hat-catear', name: '粉貓耳帽', line: '貓耳帽！喵～' },
    { id: 'hat-visor', name: '薄荷遮陽帽', line: '遮陽帽戴上，眼睛比較舒服。' },
    { id: 'hat-flower', name: '花冠髮箍', line: '花冠戴好了，像春天一樣。' }
  ],
  glasses: [
    { id: 'gl-round', name: '金絲圓框眼鏡', line: '圓框眼鏡，看起來比較溫柔。' },
    { id: 'gl-square', name: '黑框方眼鏡', line: '黑框眼鏡，讀書模式啟動。' },
    { id: 'gl-cateye', name: '酒紅貓眼眼鏡', line: '貓眼眼鏡好有個性。' },
    { id: 'gl-aviator', name: '飛行員墨鏡', line: '墨鏡一戴，閃閃發亮。' },
    { id: 'gl-half', name: '半框眼鏡', line: '半框眼鏡比較輕巧。' },
    { id: 'gl-heart', name: '愛心墨鏡', line: '愛心墨鏡！今天心情很好。' },
    { id: 'gl-oval', name: '細橢圓眼鏡', line: '細框眼鏡，斯文路線。' },
    { id: 'gl-sport', name: '運動護目鏡', line: '護目鏡戴好，準備出發！' },
    { id: 'gl-tortoise', name: '玳瑁厚框眼鏡', line: '玳瑁框眼鏡，復古感滿滿。' },
    { id: 'gl-rimless', name: '無框水晶眼鏡', line: '無框眼鏡幾乎看不見呢。' }
  ],
  earrings: [
    { id: 'er-pearl', name: '珍珠耳釘', line: '珍珠耳釘，小小的也很亮。' },
    { id: 'er-hoop', name: '金色圓耳環', line: '金圈耳環晃啊晃。' },
    { id: 'er-tassel', name: '流蘇耳環', line: '流蘇耳環好有動感。' },
    { id: 'er-star', name: '星星耳環', line: '星星耳環，今晚也要發光。' },
    { id: 'er-heart', name: '愛心耳環', line: '愛心耳環戴上了！' },
    { id: 'er-drop', name: '水滴寶石耳環', line: '水滴寶石亮晶晶。' },
    { id: 'er-feather', name: '羽毛耳環', line: '羽毛耳環輕輕的。' },
    { id: 'er-bow', name: '蝴蝶結耳環', line: '蝴蝶結耳環好可愛。' },
    { id: 'er-moon', name: '月亮耳環', line: '月亮耳環，像夜空一樣。' },
    { id: 'er-crystal', name: '水晶吊墜耳環', line: '水晶吊墜轉一轉就閃。' }
  ],
  top: [
    { id: 'top-tee', name: '奶油短袖T恤', line: '短袖T恤，輕鬆出門！' },
    { id: 'top-shirt', name: '白底藍條襯衫', line: '條紋襯衫穿好了。' },
    { id: 'top-tank', name: '薄荷背心', line: '背心好清爽。' },
    { id: 'top-hoodie', name: '霧粉連帽衛衣', line: '衛衣帽子也可以戴起來喔。' },
    { id: 'top-offshoulder', name: '露肩荷葉上衣', line: '露肩上衣，肩膀線條好好看。' },
    { id: 'top-turtleneck', name: '高領針織衫', line: '高領毛衣暖暖的。' },
    { id: 'top-crop', name: '短版牛仔外套', line: '短版外套，比例變好了。' },
    { id: 'top-puff', name: '泡泡袖上衣', line: '泡泡袖轉起來好可愛。' },
    { id: 'top-sport', name: '運動短背心', line: '運動背心，等等去伸展！' },
    { id: 'top-ruffle', name: '蕾絲荷葉襯衫', line: '蕾絲襯衫，今天走甜美風。' }
  ],
  pants: [
    { id: 'pt-jeans', name: '經典牛仔褲', line: '牛仔褲最好搭了。' },
    { id: 'pt-shorts', name: '卡其短褲', line: '短褲好凉快。' },
    { id: 'pt-wide', name: '亞麻寬褲', line: '寬褲走起路來飄飄的。' },
    { id: 'pt-skinny', name: '黑色緊身褲', line: '緊身褲線條很俐落。' },
    { id: 'pt-cargo', name: '軍綠工裝褲', line: '工裝褲口袋好多！' },
    { id: 'pt-flare', name: '深藍喇叭褲', line: '喇叭褲有復古味道。' },
    { id: 'pt-capri', name: '白色七分褲', line: '七分褲剛剛好。' },
    { id: 'pt-jogger', name: '灰色運動褲', line: '運動褲最自在。' },
    { id: 'pt-high', name: '高腰直筒褲', line: '高腰褲把比例拉長了。' },
    { id: 'pt-balloon', name: '燈籠褲', line: '燈籠褲圓滾滾的好可愛。' }
  ],
  skirt: [
    { id: 'sk-a', name: '櫻粉A字裙', line: 'A字裙轉一圈給你看！' },
    { id: 'sk-pleat', name: '學院百褶裙', line: '百褶裙，學院風完成。' },
    { id: 'sk-mini', name: '牛仔迷你裙', line: '迷你裙好有活力。' },
    { id: 'sk-long', name: '亞麻長裙', line: '長裙走路會輕輕晃。' },
    { id: 'sk-ruffle', name: '荷葉層次裙', line: '荷葉裙好蓬。' },
    { id: 'sk-pencil', name: '酒紅鉛筆裙', line: '鉛筆裙比較正式。' },
    { id: 'sk-tier', name: '三層蛋糕裙', line: '蛋糕裙一層一層好可愛。' },
    { id: 'sk-denim', name: '水洗牛仔裙', line: '牛仔裙百搭！' },
    { id: 'sk-tulle', name: '薄紗澎裙', line: '紗裙像雲一樣。' },
    { id: 'sk-wrap', name: '不對稱裹裙', line: '裹裙有點特別吧？' }
  ],
  gloves: [
    { id: 'gv-short', name: '白色短手套', line: '短手套戴好了。' },
    { id: 'gv-long', name: '黑色長手套', line: '長手套比較優雅。' },
    { id: 'gv-fingerless', name: '露指皮手套', line: '露指手套方便活動。' },
    { id: 'gv-lace', name: '蕾絲手套', line: '蕾絲手套好精緻。' },
    { id: 'gv-sport', name: '運動手套', line: '運動手套抓得比較穩。' },
    { id: 'gv-knit', name: '毛線手套', line: '毛線手套暖呼呼。' },
    { id: 'gv-opera', name: '緞面歌劇手套', line: '歌劇手套，晚宴也可以。' },
    { id: 'gv-half', name: '半指手套', line: '半指手套剛剛好。' },
    { id: 'gv-leather', name: '焦糖皮手套', line: '皮手套很有質感。' },
    { id: 'gv-bow', name: '蝴蝶結手套', line: '手套上的蝴蝶結好可愛。' }
  ],
  socks: [
    { id: 'so-ankle', name: '白色短襪', line: '短襪穿好了。' },
    { id: 'so-crew', name: '條紋中筒襪', line: '中筒襪剛剛好。' },
    { id: 'so-knee', name: '黑色過膝襪', line: '過膝襪把腿拉長了。' },
    { id: 'so-stripe', name: '彩虹條紋襪', line: '條紋襪好活潑。' },
    { id: 'so-fishnet', name: '細網襪', line: '網襪有點個性。' },
    { id: 'so-loose', name: '泡泡襪', line: '泡泡襪堆在腳踝好可愛。' },
    { id: 'so-sport', name: '運動長襪', line: '運動襪吸汗又舒服。' },
    { id: 'so-lace', name: '蕾絲花邊襪', line: '蕾絲襪邊好精緻。' },
    { id: 'so-boat', name: '隱形船襪', line: '船襪幾乎看不見呢。' },
    { id: 'so-wool', name: '羊毛厚襪', line: '厚襪暖暖的。' }
  ],
  shoes: [
    { id: 'sh-sneaker', name: '白粉運動鞋', line: '運動鞋穿好，可以跑跳了！' },
    { id: 'sh-loafer', name: '焦糖樂福鞋', line: '樂福鞋走學院風。' },
    { id: 'sh-heel', name: '酒紅高跟鞋', line: '高跟鞋喀喀喀。' },
    { id: 'sh-boot', name: '黑色長靴', line: '長靴氣場全開。' },
    { id: 'sh-sandal', name: '編織涼鞋', line: '涼鞋好夏天。' },
    { id: 'sh-maryjane', name: '漆皮瑪莉珍', line: '瑪莉珍鞋好乖。' },
    { id: 'sh-platform', name: '厚底鞋', line: '厚底鞋偷偷長高了。' },
    { id: 'sh-ankle', name: '短靴', line: '短靴剛剛好。' },
    { id: 'sh-slipper', name: '室內拖鞋', line: '拖鞋在房間裡最舒服。' },
    { id: 'sh-ballet', name: '芭蕾舞鞋', line: '芭蕾舞鞋輕輕的。' }
  ]
};

const BODY_SLOTS = ['top', 'pants', 'skirt', 'gloves', 'socks', 'shoes'];
const ACCESSORY_SLOTS = ['hat', 'glasses', 'earrings'];
const ALL_SLOTS = ACCESSORY_SLOTS.concat(BODY_SLOTS);
const BODY_URL = './outfits/vroid-base-body.glb';

const _bindWorld = new THREE.Matrix4();
const _predWorld = new THREE.Matrix4();
const _predPos = new THREE.Vector3();
const _bindPos = new THREE.Vector3();

function canvasTex(draw, size = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.needsUpdate = true;
  return t;
}

function fill(ctx, s, color) {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, s, s);
}

function clothMat(map, extras = {}) {
  const mat = new THREE.MeshStandardMaterial({
    map,
    color: 0xffffff,
    roughness: extras.roughness ?? 0.68,
    metalness: extras.metalness ?? 0.04,
    side: THREE.DoubleSide,
    transparent: !!extras.transparent,
    opacity: extras.opacity ?? 1,
    alphaTest: extras.alphaTest ?? 0,
    polygonOffset: true,
    polygonOffsetFactor: extras.offset ?? -1,
    polygonOffsetUnits: extras.offset ?? -1
  });
  mat.name = extras.name || 'ModularCloth';
  return mat;
}

function metalMat(color, extras = {}) {
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: extras.roughness ?? 0.28,
    metalness: extras.metalness ?? 0.72,
    side: THREE.DoubleSide
  });
  mat.name = extras.name || 'ModularMetal';
  return mat;
}

const TEX = {};
function tex(key, painter) {
  if (!TEX[key]) TEX[key] = canvasTex(painter);
  return TEX[key];
}

function paintSolid(color, noise = 10) {
  return (ctx, s) => {
    fill(ctx, s, color);
    for (let i = 0; i < 900; i++) {
      const n = (Math.random() - 0.5) * noise;
      ctx.fillStyle = `rgba(255,255,255,${0.03 + Math.random() * 0.04})`;
      ctx.fillRect(Math.random() * s, Math.random() * s, 2, 2);
      ctx.fillStyle = `rgba(0,0,0,${0.03})`;
      ctx.fillRect(Math.random() * s, Math.random() * s, 1 + n * 0.01, 1);
    }
  };
}

function paintStripe(bg, fg, w = 18) {
  return (ctx, s) => {
    fill(ctx, s, bg);
    ctx.fillStyle = fg;
    for (let y = 0; y < s; y += w * 2) ctx.fillRect(0, y, s, w);
  };
}

function paintPlaid(a, b, c) {
  return (ctx, s) => {
    fill(ctx, s, a);
    ctx.fillStyle = b;
    for (let i = 0; i < s; i += 32) {
      ctx.fillRect(i, 0, 10, s);
      ctx.fillRect(0, i, s, 10);
    }
    ctx.fillStyle = c;
    for (let i = 16; i < s; i += 32) {
      ctx.fillRect(i, 0, 4, s);
      ctx.fillRect(0, i, s, 4);
    }
  };
}

function paintDots(bg, fg, r = 7) {
  return (ctx, s) => {
    fill(ctx, s, bg);
    ctx.fillStyle = fg;
    for (let y = 12; y < s; y += 28) {
      for (let x = 12; x < s; x += 28) {
        ctx.beginPath();
        ctx.arc(x + ((y / 28) % 2) * 10, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };
}

function paintKnit(color) {
  return (ctx, s) => {
    fill(ctx, s, color);
    ctx.strokeStyle = 'rgba(255,255,255,.18)';
    ctx.lineWidth = 2;
    for (let y = 0; y < s; y += 8) {
      ctx.beginPath();
      for (let x = 0; x < s; x += 8) {
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 4, y + 6, x + 8, y);
      }
      ctx.stroke();
    }
  };
}

function paintDenim(color) {
  return (ctx, s) => {
    fill(ctx, s, color);
    ctx.strokeStyle = 'rgba(255,255,255,.08)';
    for (let i = -s; i < s * 2; i += 4) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + s, s);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(0,0,0,.08)';
    for (let i = -s; i < s * 2; i += 5) {
      ctx.beginPath();
      ctx.moveTo(i, s);
      ctx.lineTo(i + s, 0);
      ctx.stroke();
    }
  };
}

function paintLace(bg) {
  return (ctx, s) => {
    fill(ctx, s, bg);
    ctx.strokeStyle = 'rgba(255,255,255,.55)';
    ctx.lineWidth = 1.4;
    for (let y = 8; y < s; y += 16) {
      for (let x = 8; x < s; x += 16) {
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  };
}

function paintFloral(bg, petal) {
  return (ctx, s) => {
    fill(ctx, s, bg);
    for (let y = 20; y < s; y += 42) {
      for (let x = 20; x < s; x += 42) {
        ctx.fillStyle = petal;
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.ellipse(x + Math.cos(a) * 8, y + Math.sin(a) * 8, 6, 3.4, a, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#f2d36b';
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };
}

function paintStraw() {
  return (ctx, s) => {
    fill(ctx, s, '#d7b56a');
    ctx.strokeStyle = 'rgba(120,80,30,.35)';
    for (let y = 0; y < s; y += 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(s, y + 3);
      ctx.stroke();
    }
  };
}

function geoFrom(positions, indices, uvs, joints, weights) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  if (joints) {
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(joints, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(weights, 4));
  }
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

function addTri(indices, a, b, c) {
  indices.push(a, b, c);
}

function tubeRings(rings, segs, boneOf, axis = 'y') {
  const positions = [];
  const uvs = [];
  const indices = [];
  const joints = [];
  const weights = [];
  rings.forEach((ring, ri) => {
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const a = t * Math.PI * 2;
      let x = ring.x, y = ring.y, z = ring.z;
      if (axis === 'x') {
        y += Math.cos(a) * ring.rx;
        z += Math.sin(a) * ring.rz;
      } else if (axis === 'z') {
        x += Math.cos(a) * ring.rx;
        y += Math.sin(a) * ring.rz;
      } else {
        x += Math.cos(a) * ring.rx;
        z += Math.sin(a) * ring.rz;
      }
      positions.push(x, y, z);
      uvs.push(t, ri / Math.max(1, rings.length - 1));
      const w = boneOf(x, y, z, ring);
      joints.push(w[0], w[1], w[2], w[3]);
      weights.push(w[4], w[5], w[6], w[7]);
    }
  });
  const stride = segs + 1;
  for (let r = 0; r < rings.length - 1; r++) {
    for (let i = 0; i < segs; i++) {
      const a = r * stride + i;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      addTri(indices, a, c, b);
      addTri(indices, b, c, d);
    }
  }
  return geoFrom(positions, indices, uvs, joints, weights);
}

function mergeGeos(geos) {
  const positions = [];
  const uvs = [];
  const indices = [];
  const joints = [];
  const weights = [];
  let base = 0;
  geos.forEach((g) => {
    const p = g.getAttribute('position');
    const uv = g.getAttribute('uv');
    const si = g.getAttribute('skinIndex');
    const sw = g.getAttribute('skinWeight');
    for (let i = 0; i < p.count; i++) {
      positions.push(p.getX(i), p.getY(i), p.getZ(i));
      uvs.push(uv.getX(i), uv.getY(i));
      if (si) {
        joints.push(si.getX(i), si.getY(i), si.getZ(i), si.getW(i));
        weights.push(sw.getX(i), sw.getY(i), sw.getZ(i), sw.getW(i));
      }
    }
    const idx = g.getIndex();
    for (let i = 0; i < idx.count; i++) indices.push(idx.getX(i) + base);
    base += p.count;
    g.dispose();
  });
  return geoFrom(positions, indices, uvs, joints.length ? joints : null, weights.length ? weights : null);
}

function collectBones(root) {
  const map = {};
  root.traverse((o) => {
    if (o.isBone && o.name && !map[o.name]) map[o.name] = o;
  });
  return map;
}

function findVividBody(vrm) {
  let body = null;
  vrm.scene.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    const n = o.name || '';
    if (n === 'Body' || n.startsWith('Body') || n.includes('Body')) body = o;
  });
  return body;
}

function isHumanoidBone(name) {
  return !!name && (name === 'Root' || name.startsWith('J_Bip_') || name.startsWith('J_Sec_'));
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
  return 'J_Bip_C_Hips';
}

function gatherBones(gltf) {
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

function collectBindWorlds(gltf, bones) {
  const bindWorld = new Map();
  gltf.scene.traverse((mesh) => {
    if (!mesh.isSkinnedMesh || !mesh.skeleton) return;
    mesh.skeleton.bones.forEach((bone, i) => {
      if (!bone || bindWorld.has(bone) || !mesh.skeleton.boneInverses[i]) return;
      bindWorld.set(bone, mesh.skeleton.boneInverses[i].clone().invert());
    });
  });
  bones.forEach((bone) => {
    if (!bindWorld.has(bone)) {
      bone.updateMatrix();
      bindWorld.set(bone, bone.matrix.clone());
    }
  });
  return bindWorld;
}

function restoreDonorHierarchy(gltf) {
  const bones = gatherBones(gltf);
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
  });
  return bones;
}

function convertBodyMaterials(mesh) {
  const src = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  const next = src.map((mat) => {
    const map = mat && mat.map ? mat.map : null;
    if (map) {
      map.colorSpace = THREE.SRGBColorSpace;
      map.needsUpdate = true;
    }
    const converted = new THREE.MeshStandardMaterial({
      name: 'F00_001_01_Body_00_SKIN',
      map,
      color: 0xffe8dc,
      roughness: 0.52,
      metalness: 0,
      emissive: 0x3a2218,
      emissiveIntensity: 0.08,
      side: THREE.DoubleSide,
      transparent: false,
      alphaTest: 0.08
    });
    converted.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        if (diffuseColor.r + diffuseColor.g + diffuseColor.b < 0.22) {
          diffuseColor.rgb = vec3(0.96, 0.82, 0.74);
        }`
      );
    };
    converted.needsUpdate = true;
    return converted;
  });
  mesh.material = Array.isArray(mesh.material) ? next : next[0];
}

function bindBodyScene(gltf, vrm, vividBody) {
  restoreDonorHierarchy(gltf);
  const vividBones = collectBones(vrm.scene);
  const meshes = [];
  gltf.scene.updateMatrixWorld(true);
  vrm.scene.updateMatrixWorld(true);
  gltf.scene.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    convertBodyMaterials(o);
    const nextBones = o.skeleton.bones.map((bone) => {
      if (bone && vividBones[bone.name]) return vividBones[bone.name];
      return bone;
    });
    const skeleton = new THREE.Skeleton(nextBones, o.skeleton.boneInverses);
    o.bind(skeleton, o.bindMatrix);
    o.castShadow = true;
    o.frustumCulled = false;
    o.name = 'modularBody';
    o.renderOrder = 1;
    if (o.geometry.index) o.userData.fullIndex = o.geometry.index.clone();
    hideBodyHead(o);
    meshes.push(o);
  });
  const group = new THREE.Group();
  group.name = 'modularBodyRoot';
  meshes.forEach((mesh) => group.add(mesh));
  (vividBody && vividBody.parent ? vividBody.parent : vrm.scene).add(group);
  group.visible = false;
  return { group, meshes };
}

function boneIndexMap(skeleton) {
  const map = {};
  skeleton.bones.forEach((b, i) => {
    if (b && b.name && map[b.name] == null) map[b.name] = i;
  });
  return map;
}

function weightsFor(idx, pairs) {
  const w = [0, 0, 0, 1, 0, 0, 0];
  let sum = 0;
  const used = [];
  pairs.forEach(([name, wt]) => {
    if (idx[name] == null || wt <= 0) return;
    used.push([idx[name], wt]);
    sum += wt;
  });
  if (!used.length) {
    const fallback = idx.J_Bip_C_Hips ?? 0;
    return [fallback, 0, 0, 0, 1, 0, 0, 0];
  }
  used.sort((a, b) => b[1] - a[1]);
  const top = used.slice(0, 4);
  const s = top.reduce((n, p) => n + p[1], 0) || 1;
  const out = [0, 0, 0, 0, 0, 0, 0, 0];
  top.forEach((p, i) => {
    out[i] = p[0];
    out[i + 4] = p[1] / s;
  });
  return out;
}

function torsoWeights(idx, y, x) {
  if (y > 1.34) return weightsFor(idx, [['J_Bip_C_Neck', 0.35], ['J_Bip_C_UpperChest', 0.65]]);
  if (y > 1.22) return weightsFor(idx, [['J_Bip_C_UpperChest', 0.8], ['J_Bip_C_Chest', 0.2]]);
  if (y > 1.10) return weightsFor(idx, [['J_Bip_C_Chest', 0.7], ['J_Bip_C_Spine', 0.3]]);
  if (y > 0.98) return weightsFor(idx, [['J_Bip_C_Spine', 0.55], ['J_Bip_C_Hips', 0.45]]);
  return weightsFor(idx, [['J_Bip_C_Hips', 1]]);
}

function armWeights(idx, side, x) {
  const L = side < 0;
  const ax = Math.abs(x);
  if (ax > 0.50) return weightsFor(idx, [[L ? 'J_Bip_L_Hand' : 'J_Bip_R_Hand', 1]]);
  if (ax > 0.34) return weightsFor(idx, [[L ? 'J_Bip_L_LowerArm' : 'J_Bip_R_LowerArm', 0.75], [L ? 'J_Bip_L_Hand' : 'J_Bip_R_Hand', 0.25]]);
  if (ax > 0.18) return weightsFor(idx, [[L ? 'J_Bip_L_UpperArm' : 'J_Bip_R_UpperArm', 0.7], [L ? 'J_Bip_L_LowerArm' : 'J_Bip_R_LowerArm', 0.3]]);
  return weightsFor(idx, [[L ? 'J_Bip_L_Shoulder' : 'J_Bip_R_Shoulder', 0.45], ['J_Bip_C_UpperChest', 0.55]]);
}

function legWeights(idx, x, y) {
  const L = x < 0;
  if (y < 0.12) return weightsFor(idx, [[L ? 'J_Bip_L_Foot' : 'J_Bip_R_Foot', 0.7], [L ? 'J_Bip_L_ToeBase' : 'J_Bip_R_ToeBase', 0.3]]);
  if (y < 0.20) return weightsFor(idx, [[L ? 'J_Bip_L_Foot' : 'J_Bip_R_Foot', 1]]);
  if (y < 0.56) return weightsFor(idx, [[L ? 'J_Bip_L_LowerLeg' : 'J_Bip_R_LowerLeg', 0.8], [L ? 'J_Bip_L_Foot' : 'J_Bip_R_Foot', 0.2]]);
  if (y < 0.90) return weightsFor(idx, [[L ? 'J_Bip_L_UpperLeg' : 'J_Bip_R_UpperLeg', 0.75], [L ? 'J_Bip_L_LowerLeg' : 'J_Bip_R_LowerLeg', 0.25]]);
  return weightsFor(idx, [['J_Bip_C_Hips', 0.55], [L ? 'J_Bip_L_UpperLeg' : 'J_Bip_R_UpperLeg', 0.45]]);
}

function makeSkinned(geo, mat, bodyMesh) {
  const mesh = new THREE.SkinnedMesh(geo, mat);
  mesh.bind(bodyMesh.skeleton, bodyMesh.bindMatrix);
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  mesh.renderOrder = 3;
  return mesh;
}

function boneWeight(mesh, vi, test) {
  const si = mesh.geometry.attributes.skinIndex;
  const sw = mesh.geometry.attributes.skinWeight;
  let sum = 0;
  for (let k = 0; k < 4; k++) {
    const bone = mesh.skeleton.bones[si.getComponent(vi, k)];
    if (bone && test(bone.name || '')) sum += sw.getComponent(vi, k);
  }
  return sum;
}

function hideBodyHead(mesh) {
  const geo = mesh.geometry;
  const pos = geo.attributes.position;
  const idx = geo.index;
  if (!idx) return;
  const next = [];
  for (let i = 0; i < idx.count; i += 3) {
    const a = idx.getX(i), b = idx.getX(i + 1), c = idx.getX(i + 2);
    const y = (pos.getY(a) + pos.getY(b) + pos.getY(c)) / 3;
    const head = (boneWeight(mesh, a, (n) => n === 'J_Bip_C_Head')
      + boneWeight(mesh, b, (n) => n === 'J_Bip_C_Head')
      + boneWeight(mesh, c, (n) => n === 'J_Bip_C_Head')) / 3;
    if (y > 1.405 || head > 0.45) continue;
    next.push(a, b, c);
  }
  geo.setIndex(next);
}

function extractBodyGarment(meshes, keep, offset, morph) {
  const parts = [];
  meshes.forEach((mesh) => {
    const geo = mesh.geometry;
    const pos = geo.attributes.position;
    const nrm = geo.attributes.normal;
    const si = geo.attributes.skinIndex;
    const sw = geo.attributes.skinWeight;
    const idx = mesh.userData.fullIndex || geo.index;
    if (!idx) return;
    const positions = [];
    const uvs = [];
    const joints = [];
    const weights = [];
    const indices = [];
    const map = new Map();
    const add = (vi) => {
      if (map.has(vi)) return map.get(vi);
      const ni = positions.length / 3;
      map.set(vi, ni);
      let x = pos.getX(vi), y = pos.getY(vi), z = pos.getZ(vi);
      const nx = nrm ? nrm.getX(vi) : 0;
      const ny = nrm ? nrm.getY(vi) : 1;
      const nz = nrm ? nrm.getZ(vi) : 0;
      const off = typeof offset === 'function' ? offset(x, y, z, mesh, vi) : offset;
      x += nx * off;
      y += ny * off;
      z += nz * off;
      if (morph) {
        const m = morph(x, y, z);
        x = m.x; y = m.y; z = m.z;
      }
      positions.push(x, y, z);
      uvs.push(x * 2.4 + 0.5, y * 1.8);
      joints.push(si.getX(vi), si.getY(vi), si.getZ(vi), si.getW(vi));
      weights.push(sw.getX(vi), sw.getY(vi), sw.getZ(vi), sw.getW(vi));
      return ni;
    };
    for (let i = 0; i < idx.count; i += 3) {
      const a = idx.getX(i), b = idx.getX(i + 1), c = idx.getX(i + 2);
      if (keep(mesh, a) && keep(mesh, b) && keep(mesh, c)) {
        indices.push(add(a), add(b), add(c));
      }
    }
    if (!indices.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(joints, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(weights, 4));
    g.setIndex(indices);
    g.computeVertexNormals();
    parts.push({ geo: g, mesh });
  });
  return parts;
}

function garmentGroup(parts, mat, name) {
  const group = new THREE.Group();
  group.name = name;
  parts.forEach((part) => {
    const mesh = makeSkinned(part.geo, mat, part.mesh);
    mesh.name = name;
    group.add(mesh);
  });
  return group;
}

function rememberBodyIndices(meshes) {
  meshes.forEach((mesh) => {
    if (!mesh.userData.fullIndex && mesh.geometry.index) {
      mesh.userData.fullIndex = mesh.geometry.index.clone();
    }
  });
}

function torsoRadii(y, extra = 0.018) {
  let rx = 0.13;
  let rz = 0.10;
  if (y > 1.30) { rx = 0.07; rz = 0.065; }
  else if (y > 1.22) { rx = 0.145; rz = 0.105; }
  else if (y > 1.12) { rx = 0.125; rz = 0.10; }
  else if (y > 1.02) { rx = 0.115; rz = 0.095; }
  else { rx = 0.13; rz = 0.105; }
  return { rx: rx + extra, rz: rz + extra };
}

function torsoKeep(mesh, vi, spec) {
  const pos = mesh.geometry.attributes.position;
  const y = pos.getY(vi);
  const x = pos.getX(vi);
  if (y < spec.y0 || y > spec.y1) return false;
  if (boneWeight(mesh, vi, (n) => n === 'J_Bip_C_Head') > 0.35) return false;
  const torso = boneWeight(mesh, vi, (n) => /Hips|Spine|Chest|UpperChest|Neck|Shoulder|Bust/.test(n));
  const arm = boneWeight(mesh, vi, (n) => /UpperArm|LowerArm|Hand|Shoulder/.test(n));
  if (spec.sleeve <= 0) return torso > 0.28 && Math.abs(x) < 0.17;
  if (spec.sleeve < 0.3) {
    if (boneWeight(mesh, vi, (n) => /LowerArm|Hand|Index|Middle|Ring|Little|Thumb/.test(n)) > 0.35) return false;
  } else if (boneWeight(mesh, vi, (n) => /Hand|Index|Middle|Ring|Little|Thumb/.test(n)) > 0.4) return false;
  return torso > 0.22 || arm > 0.28;
}

function buildTop(id, meshes) {
  const spec = {
    'top-tee': { y0: 0.96, y1: 1.355, sleeve: 0.22, off: 0.009, tex: tex('tee', paintSolid('#f6efe4')) },
    'top-shirt': { y0: 0.98, y1: 1.368, sleeve: 0.50, off: 0.009, tex: tex('shirt', paintStripe('#f7f4ee', '#6f97c4', 14)) },
    'top-tank': { y0: 1.02, y1: 1.345, sleeve: 0, off: 0.008, tex: tex('tank', paintSolid('#7ec8bb')) },
    'top-hoodie': { y0: 0.94, y1: 1.372, sleeve: 0.50, off: 0.010, tex: tex('hoodie', paintKnit('#e39aaf')), hood: true },
    'top-offshoulder': { y0: 1.04, y1: 1.318, sleeve: 0.18, off: 0.009, tex: tex('off', paintFloral('#f4c6d4', '#e07a96')) },
    'top-turtleneck': { y0: 0.98, y1: 1.398, sleeve: 0.50, off: 0.009, tex: tex('turtle', paintKnit('#c4a57a')) },
    'top-crop': { y0: 1.08, y1: 1.358, sleeve: 0.48, off: 0.009, tex: tex('crop', paintDenim('#4d6d96')) },
    'top-puff': { y0: 1.00, y1: 1.355, sleeve: 0.28, off: 0.009, puff: true, tex: tex('puff', paintDots('#fff4ea', '#e08aa4', 6)) },
    'top-sport': { y0: 1.10, y1: 1.338, sleeve: 0, off: 0.008, tex: tex('sporttop', paintSolid('#2f3d55')) },
    'top-ruffle': { y0: 0.99, y1: 1.358, sleeve: 0.46, off: 0.009, tex: tex('ruffle', paintLace('#f3e4d6')) }
  }[id];
  const morph = spec.puff ? (x, y, z) => {
    const ax = Math.abs(x);
    if (ax > 0.16 && ax < 0.34) {
      const k = 1.12;
      return { x: x * k, y, z: z * 1.06 };
    }
    return { x, y, z };
  } : null;
  const parts = extractBodyGarment(meshes, (mesh, vi) => torsoKeep(mesh, vi, spec), spec.off, morph);
  return garmentGroup(parts, clothMat(spec.tex, { name: 'ModularTops' }), 'modular-top');
}

function pantsKeep(mesh, vi, spec) {
  const pos = mesh.geometry.attributes.position;
  const y = pos.getY(vi);
  if (y < spec.y0 || y > spec.y1) return false;
  const legs = boneWeight(mesh, vi, (n) => /Hips|UpperLeg|LowerLeg|Spine/.test(n));
  const feet = boneWeight(mesh, vi, (n) => /Foot|Toe/.test(n));
  return legs > 0.28 && feet < 0.55;
}

function buildPants(id, meshes) {
  const spec = {
    'pt-jeans': { y0: 0.20, y1: 1.05, off: 0.007, tex: tex('jeans', paintDenim('#3d5c86')) },
    'pt-shorts': { y0: 0.64, y1: 1.04, off: 0.007, tex: tex('shorts', paintSolid('#c2a06a')) },
    'pt-wide': { y0: 0.18, y1: 1.04, off: 0.008, wide: 0.045, tex: tex('wide', paintSolid('#d9c7a4')) },
    'pt-skinny': { y0: 0.18, y1: 1.04, off: 0.004, tex: tex('skinny', paintSolid('#2a2a30')) },
    'pt-cargo': { y0: 0.20, y1: 1.04, off: 0.008, tex: tex('cargo', paintSolid('#5d6a45')) },
    'pt-flare': { y0: 0.14, y1: 1.04, off: 0.007, flare: 0.05, tex: tex('flare', paintDenim('#2c3f66')) },
    'pt-capri': { y0: 0.40, y1: 1.04, off: 0.006, tex: tex('capri', paintSolid('#f2f0ea')) },
    'pt-jogger': { y0: 0.22, y1: 1.03, off: 0.007, tex: tex('jogger', paintKnit('#8b8f96')) },
    'pt-high': { y0: 0.20, y1: 1.08, off: 0.006, tex: tex('high', paintSolid('#6d5a4a')) },
    'pt-balloon': { y0: 0.24, y1: 1.04, off: 0.007, balloon: true, tex: tex('balloon', paintDots('#f0d7c4', '#d9a07a', 5)) }
  }[id];
  const morph = (x, y, z) => {
    const side = x < 0 ? -1 : 1;
    const cx = side * 0.073;
    let k = 1;
    if (spec.wide) k += spec.wide * 8;
    if (spec.flare) k += spec.flare * Math.max(0, (0.55 - y) / 0.4);
    if (spec.balloon) k += Math.sin(Math.max(0, Math.min(1, (0.9 - y) / 0.6)) * Math.PI) * 0.18;
    return { x: cx + (x - cx) * k, y, z: z * k };
  };
  const parts = extractBodyGarment(meshes, (mesh, vi) => pantsKeep(mesh, vi, spec), spec.off, (spec.wide || spec.flare || spec.balloon) ? morph : null);
  return garmentGroup(parts, clothMat(spec.tex, { name: 'ModularBottoms' }), 'modular-pants');
}

function waistContour(meshes, y = 1.00) {
  const bins = 36;
  const radii = new Array(bins).fill(0.12);
  const zs = new Array(bins).fill(0);
  meshes.forEach((mesh) => {
    const pos = mesh.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vy = pos.getY(i);
      if (Math.abs(vy - y) > 0.035) continue;
      if (boneWeight(mesh, i, (n) => /Hips|Spine|UpperLeg/.test(n)) < 0.25) continue;
      const x = pos.getX(i), z = pos.getZ(i);
      const a = Math.atan2(z, x);
      const b = Math.floor(((a + Math.PI) / (Math.PI * 2)) * bins) % bins;
      const r = Math.hypot(x, z);
      if (r > radii[b]) { radii[b] = r; zs[b] = z; }
    }
  });
  return radii.map((r, i) => Math.max(0.125, r + 0.012));
}

function buildSkirt(id, meshes) {
  const spec = {
    'sk-a': { y0: 0.62, y1: 1.04, flare: 0.10, pleat: 0.006, tex: tex('ska', paintSolid('#f0b7c4')) },
    'sk-pleat': { y0: 0.58, y1: 1.03, flare: 0.09, pleat: 0.016, tex: tex('pleat', paintPlaid('#2f3f6a', '#d9c27a', '#8aa0c8')) },
    'sk-mini': { y0: 0.74, y1: 1.03, flare: 0.06, pleat: 0.004, tex: tex('mini', paintDenim('#5b7ea6')) },
    'sk-long': { y0: 0.24, y1: 1.03, flare: 0.13, pleat: 0.008, tex: tex('longsk', paintSolid('#d8c4a4')) },
    'sk-ruffle': { y0: 0.52, y1: 1.03, flare: 0.12, pleat: 0.014, layers: 3, tex: tex('skr', paintSolid('#f4d0dc')) },
    'sk-pencil': { y0: 0.50, y1: 1.05, flare: 0.015, pleat: 0.002, tex: tex('pencil', paintSolid('#8a3040')) },
    'sk-tier': { y0: 0.40, y1: 1.03, flare: 0.12, pleat: 0.012, layers: 3, tex: tex('tier', paintFloral('#fff1e4', '#f0a0b0')) },
    'sk-denim': { y0: 0.60, y1: 1.03, flare: 0.07, pleat: 0.005, tex: tex('skd', paintDenim('#6a88b0')) },
    'sk-tulle': { y0: 0.48, y1: 1.03, flare: 0.15, pleat: 0.01, sheer: true, tex: tex('tulle', paintSolid('#f7e7f2')) },
    'sk-wrap': { y0: 0.46, y1: 1.04, flare: 0.10, pleat: 0.008, wrap: true, tex: tex('wrap', paintStripe('#c9846a', '#f0d2b8', 20)) }
  }[id];
  const waist = waistContour(meshes, 1.00);
  const host = meshes[0];
  const idxMap = boneIndexMap(host.skeleton);
  const geos = [];
  const layers = spec.layers || 1;
  for (let L = 0; L < layers; L++) {
    const rings = [];
    const n = 10;
    const y0 = spec.y0 + L * 0.035;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      rings.push({ t, y: spec.y1 - (spec.y1 - y0) * t });
    }
    const segs = 36;
    const positions = [], uvs = [], indices = [], joints = [], weights = [];
    rings.forEach((ring, ri) => {
      for (let s = 0; s <= segs; s++) {
        const u = s / segs;
        const a = u * Math.PI * 2 - Math.PI;
        const bin = Math.floor(u * segs) % segs;
        const base = waist[bin] || 0.14;
        let r = base + spec.flare * ring.t + (spec.wrap ? ring.t * 0.02 : 0);
        r += Math.sin(u * Math.PI * 2 * 12) * spec.pleat * (0.35 + ring.t);
        const x = Math.cos(a) * r + (spec.wrap ? ring.t * 0.012 : 0);
        const z = Math.sin(a) * r * 0.86;
        positions.push(x, ring.y, z);
        uvs.push(u, ri / n);
        const w = ring.y > 0.92
          ? weightsFor(idxMap, [['J_Bip_C_Hips', 0.82], ['J_Bip_C_Spine', 0.18]])
          : weightsFor(idxMap, [['J_Bip_C_Hips', 0.5], ['J_Bip_L_UpperLeg', 0.25], ['J_Bip_R_UpperLeg', 0.25]]);
        joints.push(w[0], w[1], w[2], w[3]);
        weights.push(w[4], w[5], w[6], w[7]);
      }
    });
    const stride = segs + 1;
    for (let r = 0; r < rings.length - 1; r++) {
      for (let s = 0; s < segs; s++) {
        const a = r * stride + s, b = a + 1, c = a + stride, d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }
    geos.push({ geo: geoFrom(positions, indices, uvs, joints, weights), mesh: host });
  }
  return garmentGroup(geos, clothMat(spec.tex, { name: 'ModularSkirt', transparent: !!spec.sheer, opacity: spec.sheer ? 0.72 : 1, offset: -2 }), 'modular-skirt');
}

function buildGloves(id, meshes) {
  const spec = {
    'gv-short': { yx: 0.46, tex: tex('gv1', paintSolid('#fffaf4')) },
    'gv-long': { yx: 0.30, tex: tex('gv2', paintSolid('#2b2b30')) },
    'gv-fingerless': { yx: 0.44, open: true, tex: tex('gv3', paintSolid('#6a4632')) },
    'gv-lace': { yx: 0.40, tex: tex('gv4', paintLace('#f7eef2')) },
    'gv-sport': { yx: 0.45, open: true, tex: tex('gv5', paintSolid('#2f4d3a')) },
    'gv-knit': { yx: 0.42, tex: tex('gv6', paintKnit('#c45b6a')) },
    'gv-opera': { yx: 0.22, tex: tex('gv7', paintSolid('#f3e6d4')) },
    'gv-half': { yx: 0.48, open: true, tex: tex('gv8', paintSolid('#3d3a44')) },
    'gv-leather': { yx: 0.43, tex: tex('gv9', paintSolid('#8a5a38')) },
    'gv-bow': { yx: 0.44, tex: tex('gv10', paintDots('#f7d7e0', '#e38aa0', 4)) }
  }[id];
  const keep = (mesh, vi) => {
    const x = Math.abs(mesh.geometry.attributes.position.getX(vi));
    if (x < spec.yx) return false;
    const hand = boneWeight(mesh, vi, (n) => /LowerArm|Hand|Index|Middle|Ring|Little|Thumb/.test(n));
    if (spec.open && boneWeight(mesh, vi, (n) => /Index3|Middle3|Ring3|Little3|Thumb3/.test(n)) > 0.4) return false;
    return hand > 0.3;
  };
  const parts = extractBodyGarment(meshes, keep, 0.006);
  return garmentGroup(parts, clothMat(spec.tex, { name: 'ModularGloves', offset: -2 }), 'modular-gloves');
}

function buildSocks(id, meshes) {
  const spec = {
    'so-ankle': { y1: 0.22, tex: tex('so1', paintSolid('#f4f1ea')) },
    'so-crew': { y1: 0.38, tex: tex('so2', paintStripe('#f4f1ea', '#7ea0c8', 16)) },
    'so-knee': { y1: 0.62, tex: tex('so3', paintSolid('#2a2a30')) },
    'so-stripe': { y1: 0.42, tex: tex('so4', paintStripe('#f7d36a', '#e07a8a', 12)) },
    'so-fishnet': { y1: 0.50, sheer: true, tex: tex('so5', paintLace('#2c2c32')) },
    'so-loose': { y1: 0.34, off: 0.007, tex: tex('so6', paintKnit('#f0d7c8')) },
    'so-sport': { y1: 0.46, tex: tex('so7', paintStripe('#f4f1ea', '#3d6aa0', 18)) },
    'so-lace': { y1: 0.36, tex: tex('so8', paintLace('#f7eef2')) },
    'so-boat': { y1: 0.15, tex: tex('so9', paintSolid('#efe6dc')) },
    'so-wool': { y1: 0.40, off: 0.007, tex: tex('so10', paintKnit('#b08968')) }
  }[id];
  const keep = (mesh, vi) => {
    const y = mesh.geometry.attributes.position.getY(vi);
    if (y > spec.y1 || y < 0.04) return false;
    return boneWeight(mesh, vi, (n) => /LowerLeg|Foot|Toe|UpperLeg/.test(n)) > 0.28;
  };
  const parts = extractBodyGarment(meshes, keep, spec.off || 0.004);
  return garmentGroup(parts, clothMat(spec.tex, { name: 'ModularSocks', transparent: !!spec.sheer, opacity: spec.sheer ? 0.7 : 1, offset: -2 }), 'modular-socks');
}

function buildShoes(id, meshes) {
  const spec = {
    'sh-sneaker': { h: 0.11, tex: tex('sh1', paintSolid('#f4f1ea')), sole: 0.016 },
    'sh-loafer': { h: 0.09, tex: tex('sh2', paintSolid('#8a5a38')), sole: 0.012 },
    'sh-heel': { h: 0.09, tex: tex('sh3', paintSolid('#8a3040')), heel: 0.055, sole: 0.01 },
    'sh-boot': { h: 0.30, tex: tex('sh4', paintSolid('#2a2a30')), sole: 0.018 },
    'sh-sandal': { h: 0.07, tex: tex('sh5', paintStraw()), sole: 0.014 },
    'sh-maryjane': { h: 0.085, tex: tex('sh6', paintSolid('#2b2430')), sole: 0.012 },
    'sh-platform': { h: 0.10, tex: tex('sh7', paintSolid('#f0d7e4')), sole: 0.038 },
    'sh-ankle': { h: 0.16, tex: tex('sh8', paintSolid('#6a4632')), sole: 0.016 },
    'sh-slipper': { h: 0.08, tex: tex('sh9', paintKnit('#d9b48a')), sole: 0.014 },
    'sh-ballet': { h: 0.07, tex: tex('sh10', paintSolid('#f0c0cc')), sole: 0.01 }
  }[id];
  const keep = (mesh, vi) => {
    const y = mesh.geometry.attributes.position.getY(vi);
    if (y > spec.h) return false;
    return boneWeight(mesh, vi, (n) => /Foot|Toe|LowerLeg/.test(n)) > 0.25;
  };
  const parts = extractBodyGarment(meshes, keep, 0.007, (x, y, z) => ({ x, y: Math.max(0.004, y - 0.002), z }));
  const group = garmentGroup(parts, clothMat(spec.tex, { name: 'ModularShoes', offset: -3 }), 'modular-shoes');
  const host = meshes[0];
  const idxMap = boneIndexMap(host.skeleton);
  [-1, 1].forEach((side) => {
    const rings = [];
    for (let i = 0; i <= 5; i++) {
      const t = i / 5;
      rings.push({ x: side * 0.076, y: spec.sole * 0.45, z: 0.05 - 0.16 * t, rx: 0.046, rz: 0.034 });
    }
    const geo = tubeRings(rings, 12, () => legWeights(idxMap, side, 0.05), 'z');
    const sole = makeSkinned(geo, clothMat(tex('sole', paintSolid('#3a2a24')), { name: 'ModularShoes', offset: -3 }), host);
    group.add(sole);
    if (spec.heel) {
      const heel = [];
      for (let i = 0; i <= 3; i++) heel.push({ x: side * 0.076, y: spec.heel * (1 - i / 3), z: 0.035, rx: 0.012, rz: 0.012 });
      group.add(makeSkinned(tubeRings(heel, 8, () => legWeights(idxMap, side, 0.05)), clothMat(spec.tex, { name: 'ModularShoes' }), host));
    }
  });
  return group;
}

function meshFromGeo(geo, mat) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.frustumCulled = false;
  return m;
}

function buildHat(id) {
  const g = new THREE.Group();
  g.name = 'modularHat';
  const add = (mesh, y = 0) => { mesh.position.y += y; g.add(mesh); };
  if (id === 'hat-beret') {
    add(meshFromGeo(new THREE.SphereGeometry(0.11, 16, 12), clothMat(tex('beret', paintSolid('#8a3040')))), 0.205);
    g.children[0].scale.set(1.12, 0.38, 1.02);
    add(meshFromGeo(new THREE.SphereGeometry(0.016, 8, 8), clothMat(tex('beret', paintSolid('#8a3040')))), 0.245);
  } else if (id === 'hat-straw') {
    add(meshFromGeo(new THREE.CylinderGeometry(0.09, 0.10, 0.08, 16), clothMat(tex('straw', paintStraw()))), 0.22);
    const brim = meshFromGeo(new THREE.CylinderGeometry(0.20, 0.20, 0.012, 20), clothMat(tex('straw', paintStraw())));
    add(brim, 0.175);
  } else if (id === 'hat-baseball') {
    add(meshFromGeo(new THREE.SphereGeometry(0.105, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), clothMat(tex('cap', paintSolid('#2f4d7a')))), 0.175);
    const visor = meshFromGeo(new THREE.CylinderGeometry(0.12, 0.13, 0.012, 16, 1, false, 0, Math.PI), clothMat(tex('cap', paintSolid('#2f4d7a'))));
    visor.rotation.x = Math.PI / 2;
    visor.position.set(0, 0.155, -0.08);
    g.add(visor);
  } else if (id === 'hat-beanie') {
    add(meshFromGeo(new THREE.SphereGeometry(0.108, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), clothMat(tex('beanie', paintKnit('#f0e0c8')))), 0.175);
    add(meshFromGeo(new THREE.TorusGeometry(0.10, 0.016, 8, 16), clothMat(tex('beanie', paintKnit('#f0e0c8')))), 0.155);
  } else if (id === 'hat-bucket') {
    add(meshFromGeo(new THREE.CylinderGeometry(0.10, 0.115, 0.09, 16), clothMat(tex('bucket', paintSolid('#c2a06a')))), 0.21);
    add(meshFromGeo(new THREE.CylinderGeometry(0.15, 0.16, 0.02, 16), clothMat(tex('bucket', paintSolid('#c2a06a')))), 0.165);
  } else if (id === 'hat-witch') {
    add(meshFromGeo(new THREE.ConeGeometry(0.10, 0.24, 16), clothMat(tex('witch', paintSolid('#2a2140')))), 0.32);
    add(meshFromGeo(new THREE.CylinderGeometry(0.145, 0.145, 0.012, 20), clothMat(tex('witch', paintSolid('#2a2140')))), 0.195);
    add(meshFromGeo(new THREE.TorusGeometry(0.105, 0.012, 8, 16), metalMat(0xd4b46a)), 0.185);
  } else if (id === 'hat-fedora') {
    add(meshFromGeo(new THREE.CylinderGeometry(0.09, 0.10, 0.09, 16), clothMat(tex('fedora', paintSolid('#8a5a38')))), 0.22);
    add(meshFromGeo(new THREE.CylinderGeometry(0.16, 0.17, 0.012, 20), clothMat(tex('fedora', paintSolid('#8a5a38')))), 0.17);
    add(meshFromGeo(new THREE.TorusGeometry(0.098, 0.01, 8, 16), clothMat(tex('fedoraBand', paintSolid('#3a2418')))), 0.185);
  } else if (id === 'hat-catear') {
    add(meshFromGeo(new THREE.SphereGeometry(0.108, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), clothMat(tex('catear', paintSolid('#f0b7c4')))), 0.175);
    [-1, 1].forEach((s) => {
      const ear = meshFromGeo(new THREE.ConeGeometry(0.035, 0.07, 8), clothMat(tex('catear', paintSolid('#f0b7c4'))));
      ear.position.set(s * 0.06, 0.25, 0.0);
      g.add(ear);
    });
  } else if (id === 'hat-visor') {
    add(meshFromGeo(new THREE.TorusGeometry(0.10, 0.012, 8, 16), clothMat(tex('visor', paintSolid('#8fd0c4')))), 0.16);
    const brim = meshFromGeo(new THREE.CylinderGeometry(0.13, 0.14, 0.01, 16, 1, false, 0, Math.PI), clothMat(tex('visor', paintSolid('#8fd0c4'))));
    brim.rotation.x = Math.PI / 2;
    brim.position.set(0, 0.15, -0.08);
    g.add(brim);
  } else {
    add(meshFromGeo(new THREE.TorusGeometry(0.105, 0.012, 8, 18), clothMat(tex('flowerBand', paintSolid('#6a8f4a')))), 0.175);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const fl = meshFromGeo(new THREE.SphereGeometry(0.022, 8, 8), clothMat(tex('flower', paintFloral('#f7d0dc', '#f08aa8'))));
      fl.position.set(Math.cos(a) * 0.105, 0.185, Math.sin(a) * 0.09);
      g.add(fl);
    }
  }
  g.position.set(0, 0, 0.01);
  return g;
}

function lensMat(color, opacity = 0.28) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.12,
    metalness: 0.05,
    transparent: true,
    opacity,
    side: THREE.DoubleSide
  });
}

function buildGlasses(id) {
  const g = new THREE.Group();
  g.name = 'modularGlasses';
  const frameColor = {
    'gl-round': 0xd4b46a, 'gl-square': 0x222226, 'gl-cateye': 0x8a3040, 'gl-aviator': 0xc0c4cc,
    'gl-half': 0x44444c, 'gl-heart': 0xe07a8a, 'gl-oval': 0xb0b4bc, 'gl-sport': 0x2f4d7a,
    'gl-tortoise': 0x8a5a38, 'gl-rimless': 0xdde2ea
  }[id];
  const lensColor = (id === 'gl-aviator' || id === 'gl-heart' || id === 'gl-sport') ? 0x2a3344 : 0xcfe4f2;
  const lensOp = (id === 'gl-aviator' || id === 'gl-heart' || id === 'gl-sport') ? 0.55 : 0.22;
  const frame = metalMat(frameColor, { roughness: id === 'gl-tortoise' ? 0.45 : 0.22, metalness: id === 'gl-tortoise' ? 0.2 : 0.55 });
  const makeLens = (shape) => {
    const lens = new THREE.Mesh(shape, lensMat(lensColor, lensOp));
    return lens;
  };
  [-1, 1].forEach((s) => {
    let rim;
    let lens;
    if (id === 'gl-round' || id === 'gl-rimless') {
      rim = new THREE.Mesh(new THREE.TorusGeometry(0.024, id === 'gl-rimless' ? 0.002 : 0.0032, 8, 20), frame);
      lens = makeLens(new THREE.CircleGeometry(0.021, 18));
    } else if (id === 'gl-square' || id === 'gl-tortoise' || id === 'gl-half') {
      rim = new THREE.Mesh(new THREE.TorusGeometry(0.03, id === 'gl-tortoise' ? 0.006 : 0.006, 6, 4), frame);
      rim.rotation.z = Math.PI / 4;
      lens = makeLens(new THREE.PlaneGeometry(0.05, 0.038));
    } else if (id === 'gl-cateye') {
      rim = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.0065, 8, 16), frame);
      rim.scale.set(1.15, 0.78, 1);
      rim.rotation.z = s * -0.25;
      lens = makeLens(new THREE.CircleGeometry(0.027, 16));
      lens.scale.set(1.15, 0.78, 1);
    } else if (id === 'gl-aviator') {
      rim = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0026, 8, 16), frame);
      rim.scale.set(1.02, 1.12, 1);
      lens = makeLens(new THREE.CircleGeometry(0.023, 16));
      lens.scale.set(1.02, 1.12, 1);
    } else if (id === 'gl-heart') {
      rim = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.006, 8, 16), frame);
      rim.scale.set(1.1, 0.95, 1);
      lens = makeLens(new THREE.CircleGeometry(0.024, 16));
    } else if (id === 'gl-oval') {
      rim = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.003, 8, 18), frame);
      rim.scale.set(1.2, 0.75, 1);
      lens = makeLens(new THREE.CircleGeometry(0.028, 16));
      lens.scale.set(1.2, 0.75, 1);
    } else {
      rim = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.005, 8, 16), frame);
      rim.scale.set(1.25, 0.7, 1);
      lens = makeLens(new THREE.CircleGeometry(0.03, 16));
      lens.scale.set(1.25, 0.7, 1);
    }
    rim.position.set(s * 0.038, 0.058, -0.090);
    lens.position.set(s * 0.038, 0.058, -0.089);
    g.add(rim, lens);
    const temple = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.006, 0.09), frame);
    temple.position.set(s * 0.064, 0.058, -0.042);
    g.add(temple);
  });
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.003, 0.003), frame);
  bridge.position.set(0, 0.058, -0.090);
  g.add(bridge);
  return g;
}

function buildEarrings(id) {
  const g = new THREE.Group();
  g.name = 'modularEarrings';
  const gold = metalMat(0xd4b46a);
  const silver = metalMat(0xd0d4dc);
  [-1, 1].forEach((s) => {
    const ear = new THREE.Group();
    ear.position.set(s * 0.086, 0.022, -0.012);
    ear.scale.setScalar(1.35);
    if (id === 'er-pearl') {
      ear.add(new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 10), new THREE.MeshStandardMaterial({ color: 0xf7f1e6, roughness: 0.25, metalness: 0.1 })));
    } else if (id === 'er-hoop') {
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.003, 8, 16), gold);
      hoop.rotation.y = Math.PI / 2;
      ear.add(hoop);
    } else if (id === 'er-tassel') {
      ear.add(new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 8), gold));
      for (let i = 0; i < 4; i++) {
        const strand = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.002, 0.05, 6), clothMat(tex('tassel', paintSolid('#e07a8a'))));
        strand.position.set((i - 1.5) * 0.005, -0.03, 0);
        ear.add(strand);
      }
    } else if (id === 'er-star') {
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.014), gold);
      star.position.y = -0.012;
      ear.add(star);
    } else if (id === 'er-heart') {
      const heart = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 10), metalMat(0xe07a8a, { metalness: 0.4 }));
      heart.scale.set(1.1, 0.9, 0.6);
      heart.position.y = -0.012;
      ear.add(heart);
    } else if (id === 'er-drop') {
      ear.add(new THREE.Mesh(new THREE.SphereGeometry(0.007, 8, 8), gold));
      const drop = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 10), new THREE.MeshStandardMaterial({ color: 0x6ec4e0, roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.85 }));
      drop.scale.set(0.8, 1.3, 0.8);
      drop.position.y = -0.024;
      ear.add(drop);
    } else if (id === 'er-feather') {
      const feather = new THREE.Mesh(new THREE.ConeGeometry(0.01, 0.05, 8), clothMat(tex('feather', paintSolid('#f4f1ea'))));
      feather.position.y = -0.028;
      ear.add(feather);
    } else if (id === 'er-bow') {
      const bow = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.006, 8, 12), clothMat(tex('bow', paintSolid('#f0a0b4'))));
      bow.position.y = -0.01;
      ear.add(bow);
    } else if (id === 'er-moon') {
      const moon = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.006, 8, 12, Math.PI * 1.3), silver);
      moon.position.y = -0.012;
      ear.add(moon);
    } else {
      ear.add(new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 8), silver));
      const cry = new THREE.Mesh(new THREE.OctahedronGeometry(0.012), new THREE.MeshStandardMaterial({ color: 0xdde8ff, roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.9 }));
      cry.position.y = -0.026;
      ear.add(cry);
    }
    g.add(ear);
  });
  return g;
}

function itemById(slot, id) {
  return (MODULAR_ITEMS[slot] || []).find((it) => it.id === id) || null;
}

export function createModularWardrobe(vrm, outfitSys) {
  const vividBody = findVividBody(vrm);
  const vividBones = collectBones(vrm.scene);
  const head = vividBones.J_Bip_C_Head;
  const loader = new GLTFLoader();
  const cache = new Map();
  const equipped = { hat: null, glasses: null, earrings: null, top: null, pants: null, skirt: null, gloves: null, socks: null, shoes: null };
  const nodes = {};
  let bodyBound = null;
  let bodyLoading = null;
  let modularBodyOn = false;
  let lastFullOutfit = 'default';

  const accessoryRoot = new THREE.Group();
  accessoryRoot.name = 'modularAccessories';
  if (head) head.add(accessoryRoot);

  function hideVividBody(hide) {
    (outfitSys.bodyMeshes || []).forEach((mesh) => {
      if (hide) mesh.visible = false;
    });
  }

  async function ensureBody() {
    if (bodyBound) return bodyBound;
    if (bodyLoading) return bodyLoading;
    bodyLoading = loader.loadAsync(BODY_URL).then((gltf) => {
      bodyBound = bindBodyScene(gltf, vrm, vividBody);
      bodyLoading = null;
      return bodyBound;
    }).catch((err) => {
      bodyLoading = null;
      throw err;
    });
    return bodyLoading;
  }

  function needsBody() {
    return BODY_SLOTS.some((slot) => equipped[slot]);
  }

  async function showModularBody(on) {
    modularBodyOn = !!on;
    if (bodyBound) {
      bodyBound.group.visible = modularBodyOn;
      bodyBound.meshes.forEach((m) => { m.visible = modularBodyOn; });
    }
    if (modularBodyOn) {
      if (outfitSys.current !== 'default') {
        lastFullOutfit = outfitSys.current || lastFullOutfit;
        await outfitSys.apply('default');
      }
      hideVividBody(true);
      if (bodyBound) {
        bodyBound.group.visible = true;
        bodyBound.meshes.forEach((m) => { m.visible = true; });
      }
    }
  }

  function clearSlotNode(slot) {
    const node = nodes[slot];
    if (!node) return;
    if (node.parent) node.parent.remove(node);
    node.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
    });
    nodes[slot] = null;
  }

  function buildSlot(slot, id) {
    if (slot === 'hat') return buildHat(id);
    if (slot === 'glasses') return buildGlasses(id);
    if (slot === 'earrings') return buildEarrings(id);
    const meshes = (bodyBound && bodyBound.meshes) || [];
    rememberBodyIndices(meshes);
    if (slot === 'top') return buildTop(id, meshes);
    if (slot === 'pants') return buildPants(id, meshes);
    if (slot === 'skirt') return buildSkirt(id, meshes);
    if (slot === 'gloves') return buildGloves(id, meshes);
    if (slot === 'socks') return buildSocks(id, meshes);
    return buildShoes(id, meshes);
  }

  async function equip(slot, id) {
    if (!ALL_SLOTS.includes(slot)) return equipped;
    if (slot === 'pants' && id) {
      equipped.skirt = null;
      clearSlotNode('skirt');
    }
    if (slot === 'skirt' && id) {
      equipped.pants = null;
      clearSlotNode('pants');
    }
    clearSlotNode(slot);
    equipped[slot] = id || null;
    if (!id) {
      if (!needsBody() && modularBodyOn) {
        await showModularBody(false);
        await outfitSys.apply(lastFullOutfit || 'default');
      }
      persist();
      return snapshot();
    }
    if (ACCESSORY_SLOTS.includes(slot)) {
      const node = buildSlot(slot, id);
      accessoryRoot.add(node);
      nodes[slot] = node;
      persist();
      return snapshot();
    }
    lastFullOutfit = outfitSys.current !== 'default' ? outfitSys.current : lastFullOutfit;
    await ensureBody();
    await showModularBody(true);
    hideVividBody(true);
    const node = buildSlot(slot, id);
    (vividBody.parent || vrm.scene).add(node);
    nodes[slot] = node;
    persist();
    return snapshot();
  }

  async function unequip(slot) {
    return equip(slot, null);
  }

  async function clearModular() {
    ALL_SLOTS.forEach((slot) => {
      equipped[slot] = null;
      clearSlotNode(slot);
    });
    await showModularBody(false);
    persist();
    return snapshot();
  }

  async function randomize() {
    const pick = (slot) => {
      const list = MODULAR_ITEMS[slot];
      return list[Math.floor(Math.random() * list.length)].id;
    };
    await equip('hat', pick('hat'));
    await equip('glasses', pick('glasses'));
    await equip('earrings', pick('earrings'));
    await equip('top', pick('top'));
    if (Math.random() < 0.5) await equip('pants', pick('pants'));
    else await equip('skirt', pick('skirt'));
    await equip('gloves', pick('gloves'));
    await equip('socks', pick('socks'));
    await equip('shoes', pick('shoes'));
    return snapshot();
  }

  async function onFullOutfit(id) {
    lastFullOutfit = id || 'default';
    if (needsBody()) {
      BODY_SLOTS.forEach((slot) => {
        equipped[slot] = null;
        clearSlotNode(slot);
      });
      await showModularBody(false);
    } else if (bodyBound) {
      bodyBound.group.visible = false;
    }
    persist();
  }

  function persist() {
    try { localStorage.setItem('vivid-modular', JSON.stringify(equipped)); } catch (_) {}
  }

  function snapshot() {
    return { ...equipped, modularBodyOn, lastFullOutfit };
  }

  async function restore() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem('vivid-modular') || 'null'); } catch (_) {}
    if (!saved) return snapshot();
    for (const slot of ALL_SLOTS) {
      if (saved[slot]) await equip(slot, saved[slot]);
    }
    return snapshot();
  }

  function update() {
    if (modularBodyOn) hideVividBody(true);
  }

  return {
    categories: WARDROBE_CATEGORIES,
    items: MODULAR_ITEMS,
    equip,
    unequip,
    clearModular,
    randomize,
    onFullOutfit,
    restore,
    update,
    snapshot,
    get equipped() { return { ...equipped }; },
    get modularBodyOn() { return modularBodyOn; }
  };
}
