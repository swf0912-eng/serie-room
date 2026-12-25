import * as THREE from 'three';

const STYLE_ID = 'vivid-action-bar-style';
const TAP_MOVE_PX = 6;

function ensureStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
#actionBar{
  position:fixed;z-index:24;left:50%;bottom:calc(64px + env(safe-area-inset-bottom));
  display:flex;align-items:center;gap:6px;
  width:min(920px,calc(100vw - 16px));
  padding:8px 8px 8px 10px;
  background:rgba(22,14,18,.62);
  border:1px solid rgba(220,190,120,.38);
  border-radius:999px;
  box-shadow:0 10px 28px rgba(0,0,0,.38);
  backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);
  opacity:0;transform:translate(-50%,10px) scale(.98);
  pointer-events:none;visibility:hidden;
  transition:opacity .22s ease,transform .22s ease,visibility 0s linear .22s;
}
#actionBar.open{
  opacity:1;transform:translate(-50%,0) scale(1);
  pointer-events:auto;visibility:visible;
  transition:opacity .22s ease,transform .22s ease,visibility 0s linear 0s;
}
body.action-bar-open #hint{opacity:0}
body.wardrobe-open #actionBar{opacity:0;pointer-events:none;visibility:hidden}
body.menu-open #actionBar{bottom:calc(min(52dvh,540px) + 18px + env(safe-area-inset-bottom))}
#actionBarTrack{
  display:flex;align-items:center;gap:7px;
  flex:1;min-width:0;overflow-x:auto;overflow-y:hidden;
  scroll-behavior:smooth;-webkit-overflow-scrolling:touch;
  scrollbar-width:none;touch-action:pan-x;
  mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 14px),transparent);
  -webkit-mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 14px),transparent);
}
#actionBarTrack::-webkit-scrollbar{display:none}
#actionBarTrack button{
  flex:0 0 auto;min-height:40px;padding:8px 14px;
  background:rgba(58,42,82,.55);
  border:1px solid rgba(220,190,120,.42);
  color:#f3ead8;white-space:nowrap;
  backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);
}
#actionBarTrack button.on,#actionBarTrack button:active{
  background:rgba(201,164,92,.92);color:#241a10;font-weight:700;
}
#actionBar .actionBarNav,#actionBar .actionBarClose{
  flex:0 0 auto;width:36px;height:36px;padding:0;
  display:flex;align-items:center;justify-content:center;
  background:rgba(28,18,14,.55);border:1px solid rgba(220,190,120,.35);
  font-size:18px;line-height:1;
}
#actionBar .actionBarNav[disabled]{opacity:.28;pointer-events:none}
#actionBar .actionBarClose{font-size:20px}
@media (max-width:640px){
  #actionBar{width:calc(100vw - 12px);padding:7px 6px;gap:4px;border-radius:22px}
  #actionBarTrack button{min-height:38px;padding:7px 12px;font-size:13.5px}
  #actionBar .actionBarNav{display:none}
  body.menu-open #actionBar{bottom:calc(min(55dvh,560px) + 16px + env(safe-area-inset-bottom))}
}
`;
  document.head.appendChild(style);
}

function isChainVisible(obj) {
  let node = obj;
  while (node) {
    if (!node.visible) return false;
    node = node.parent;
  }
  return true;
}

export function collectCharacterMeshes(root) {
  const meshes = [];
  if (!root) return meshes;
  root.updateMatrixWorld(true);
  root.traverse((obj) => {
    if (!obj.isMesh) return;
    if (!isChainVisible(obj)) return;
    if (obj.isSkinnedMesh && obj.skeleton) obj.skeleton.update();
    meshes.push(obj);
  });
  return meshes;
}

export function hitTestCharacter(raycaster, root, maxDistance = 14) {
  const meshes = collectCharacterMeshes(root);
  if (!meshes.length) return null;
  const hits = raycaster.intersectObjects(meshes, false);
  if (!hits.length || hits[0].distance > maxDistance) return null;
  return hits[0];
}

export function hitTestCharacterBounds(camera, pointer, root, padNdc = 0.035) {
  if (!root || !camera) return false;
  const box = new THREE.Box3().setFromObject(root);
  if (box.isEmpty()) return false;
  box.expandByScalar(0.03);
  const corners = [
    [box.min.x, box.min.y, box.min.z],
    [box.min.x, box.min.y, box.max.z],
    [box.min.x, box.max.y, box.min.z],
    [box.min.x, box.max.y, box.max.z],
    [box.max.x, box.min.y, box.min.z],
    [box.max.x, box.min.y, box.max.z],
    [box.max.x, box.max.y, box.min.z],
    [box.max.x, box.max.y, box.max.z]
  ];
  let minX = 1, maxX = -1, minY = 1, maxY = -1, any = false;
  const v = new THREE.Vector3();
  for (const c of corners) {
    v.set(c[0], c[1], c[2]).project(camera);
    if (v.z < -1 || v.z > 1) continue;
    any = true;
    minX = Math.min(minX, v.x);
    maxX = Math.max(maxX, v.x);
    minY = Math.min(minY, v.y);
    maxY = Math.max(maxY, v.y);
  }
  if (!any) return false;
  return pointer.x >= minX - padNdc && pointer.x <= maxX + padNdc
    && pointer.y >= minY - padNdc && pointer.y <= maxY + padNdc;
}

export function createActionBar(options) {
  ensureStyles();
  const actions = options.actions || [];
  const onSelect = options.onSelect || (() => {});
  const getAnchor = options.getAnchor || (() => null);

  const root = document.createElement('div');
  root.id = 'actionBar';
  root.setAttribute('role', 'toolbar');
  root.setAttribute('aria-label', '角色動作');
  root.hidden = false;

  const prev = document.createElement('button');
  prev.type = 'button';
  prev.className = 'actionBarNav';
  prev.setAttribute('aria-label', '向左捲動');
  prev.textContent = '‹';

  const track = document.createElement('div');
  track.id = 'actionBarTrack';

  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'actionBarNav';
  next.setAttribute('aria-label', '向右捲動');
  next.textContent = '›';

  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'actionBarClose';
  close.setAttribute('aria-label', '關閉動作列');
  close.textContent = '×';

  const buttons = [];
  actions.forEach((action, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = action.label;
    btn.dataset.action = action.id || String(index);
    btn.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      highlight(btn);
      onSelect(action, index);
    });
    track.appendChild(btn);
    buttons.push(btn);
  });

  root.append(prev, track, next, close);
  document.body.appendChild(root);

  let open = false;
  let highlightTimer = 0;
  let drag = null;

  function highlight(btn) {
    buttons.forEach((b) => b.classList.toggle('on', b === btn));
    clearTimeout(highlightTimer);
    highlightTimer = setTimeout(() => btn.classList.remove('on'), 700);
  }

  function updateNav() {
    const max = Math.max(0, track.scrollWidth - track.clientWidth - 2);
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max;
  }

  function scrollByDir(dir) {
    track.scrollBy({ left: dir * Math.max(140, track.clientWidth * 0.55), behavior: 'smooth' });
  }

  function place() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pad = 8;
    const menu = document.getElementById('menuToggle');
    const zoom = document.getElementById('zoomPad');
    const menuTop = menu ? menu.getBoundingClientRect().top : vh - 56;
    const zoomTop = zoom ? zoom.getBoundingClientRect().top : menuTop;
    const floorTop = Math.min(menuTop, zoomTop);
    const barW = root.offsetWidth || Math.min(920, vw - 16);
    const barH = root.offsetHeight || 56;
    const anchor = getAnchor();
    let left = (vw - barW) / 2;
    if (anchor && Number.isFinite(anchor.x)) left = anchor.x - barW / 2;
    left = Math.max(pad, Math.min(vw - barW - pad, left));

    let top = floorTop - barH - 10;
    if (anchor && Number.isFinite(anchor.feetY)) {
      const belowFeet = anchor.feetY + 10;
      if (belowFeet + barH <= floorTop - 8) top = belowFeet;
    }
    if (anchor && Number.isFinite(anchor.faceBottom)) {
      const minTop = anchor.faceBottom + 14;
      if (top < minTop) top = Math.min(minTop, floorTop - barH - 8);
    }
    top = Math.max(pad, Math.min(floorTop - barH - 8, top));
    const nextLeft = `${Math.round(left + barW / 2)}px`;
    const nextTop = `${Math.round(top)}px`;
    if (root.style.left !== nextLeft) root.style.left = nextLeft;
    if (root.style.top !== nextTop) root.style.top = nextTop;
    if (root.style.bottom !== 'auto') root.style.bottom = 'auto';
    updateNav();
  }

  function show() {
    open = true;
    root.classList.add('open');
    document.body.classList.add('action-bar-open');
    place();
    requestAnimationFrame(place);
  }

  function hide() {
    open = false;
    root.classList.remove('open');
    document.body.classList.remove('action-bar-open');
  }

  function toggle() {
    if (open) hide();
    else show();
  }

  prev.addEventListener('click', (e) => { e.stopPropagation(); scrollByDir(-1); });
  next.addEventListener('click', (e) => { e.stopPropagation(); scrollByDir(1); });
  close.addEventListener('click', (e) => { e.stopPropagation(); hide(); });
  track.addEventListener('scroll', updateNav, { passive: true });
  track.addEventListener('wheel', (e) => {
    e.preventDefault();
    e.stopPropagation();
    track.scrollLeft += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY);
    updateNav();
  }, { passive: false });

  track.addEventListener('pointerdown', (e) => {
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, left: track.scrollLeft, moved: 0, scrolling: false };
  });
  track.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    drag.moved = Math.max(drag.moved, Math.hypot(dx, dy));
    if (!drag.scrolling && drag.moved > TAP_MOVE_PX && Math.abs(dx) >= Math.abs(dy)) {
      drag.scrolling = true;
      track.setPointerCapture(e.pointerId);
    }
    if (drag.scrolling) track.scrollLeft = drag.left - dx;
  });
  function endDrag(e) {
    if (!drag || drag.id !== e.pointerId) return;
    const blocked = drag.scrolling;
    drag = null;
    if (blocked) {
      const stopClick = (ev) => { ev.preventDefault(); ev.stopPropagation(); track.removeEventListener('click', stopClick, true); };
      track.addEventListener('click', stopClick, true);
    }
  }
  track.addEventListener('pointerup', endDrag);
  track.addEventListener('pointercancel', endDrag);

  ['pointerdown', 'pointerup', 'pointermove', 'click', 'wheel', 'touchstart', 'touchmove'].forEach((ev) => {
    root.addEventListener(ev, (e) => e.stopPropagation(), { passive: ev === 'touchstart' || ev === 'touchmove' || ev === 'wheel' ? false : true });
  });

  window.addEventListener('resize', () => { if (open) place(); });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) hide();
  });

  return {
    root,
    show,
    hide,
    toggle,
    place,
    isOpen: () => open,
    labels: () => actions.map((a) => a.label)
  };
}
