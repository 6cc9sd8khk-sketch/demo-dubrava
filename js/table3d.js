/* ДУБРАВА — 3D-стол в конструкторе (three.js). Слушает событие dub:cfg из app.js. */
import * as THREE from './three.module.min.js';
import {RGBELoader} from './RGBELoader.js';

const box = document.querySelector('.cf-v'), cv = document.getElementById('t3');
const small = matchMedia('(max-width:980px)').matches, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let R;
try { R = new THREE.WebGLRenderer({canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance'}); }
catch (e) { console.warn('WebGL off', e); }
if (R) init();

function init() {
  R.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75));
  R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.0;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
  const S = new THREE.Scene(), C = new THREE.PerspectiveCamera(28, 1, .1, 50);
  const pm = new THREE.PMREMGenerator(R);
  new RGBELoader().load('hdr/studio_1k.hdr', t => { S.environment = pm.fromEquirectangular(t).texture; S.environmentRotation.y = 2.2; t.dispose(); need(); });
  S.add(new THREE.HemisphereLight(0xfff6ea, 0x9b8a74, .35));
  const sun = new THREE.DirectionalLight(0xfff1df, 1.6); sun.position.set(-2.2, 4.2, 2.4); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 9; sun.shadow.blurSamples = 16; sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
  Object.assign(sun.shadow.camera, {left: -2, right: 2, top: 2, bottom: -2, near: .5, far: 10}); S.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({opacity: .13}));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; S.add(floor);
  // мягкая «контактная» тень под столом
  const cs = document.createElement('canvas'); cs.width = cs.height = 128; const g = cs.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(36,32,27,.35)'); gr.addColorStop(1, 'rgba(36,32,27,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const ao = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: new THREE.CanvasTexture(cs), transparent: true, depthWrite: false}));
  ao.rotation.x = -Math.PI / 2; ao.position.y = .001; S.add(ao);

  const TL = new THREE.TextureLoader(), TX = {};
  const VROT = {oak: 1, smk: 1, wal: 1};
  function tex(k) {
    if (TX[k]) return TX[k];
    const t = TL.load(`img/wood/${k}.webp`, need); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = R.capabilities.getMaxAnisotropy(); t.center.set(.5, .5); t.rotation = VROT[k] ? Math.PI / 2 : 0;
    return TX[k] = t;
  }
  const wood = new THREE.MeshPhysicalMaterial({roughness: .5, clearcoat: .22, clearcoatRoughness: .38, envMapIntensity: .75});
  const steel = new THREE.MeshPhysicalMaterial({color: 0x1d1c1a, roughness: .42, metalness: .75, envMapIntensity: .9});
  const G = new THREE.Group(); S.add(G);

  const m = v => v / 100; // см → м
  function topGeo(L, W, T) {
    const r = m(1.6), l = m(L) / 2, w = m(W) / 2, s = new THREE.Shape();
    s.moveTo(-l + r, -w); s.lineTo(l - r, -w); s.quadraticCurveTo(l, -w, l, -w + r); s.lineTo(l, w - r); s.quadraticCurveTo(l, w, l - r, w);
    s.lineTo(-l + r, w); s.quadraticCurveTo(-l, w, -l, w - r); s.lineTo(-l, -w + r); s.quadraticCurveTo(-l, -w, -l + r, -w);
    const geo = new THREE.ExtrudeGeometry(s, {depth: m(T) - .008, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 4, curveSegments: 10});
    geo.rotateX(-Math.PI / 2); geo.translate(0, .004, 0);
    // UV верхней грани = координаты XZ, 1 повтор текстуры ≈ 0.9 м
    const p = geo.attributes.position, uv = geo.attributes.uv, n = geo.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      const side = Math.abs(n.getY(i)) < .5, endg = side && Math.abs(n.getX(i)) > Math.abs(n.getZ(i));
      uv.setXY(i, (endg ? p.getZ(i) : p.getX(i)) / .9 + .5, (side ? p.getY(i) * 3 : p.getZ(i)) / .9 + .5);
    }
    return geo;
  }
  function bx(w, h, d, taper = 1, mat = wood, grainY = false) {
    const geo = new THREE.BoxGeometry(w, h, d, 1, 1, 1);
    const p = geo.attributes.position, uv = geo.attributes.uv, n = geo.attributes.normal;
    const ga = grainY ? 1 : (w >= d ? 0 : 2), off = Math.random();
    for (let i = 0; i < p.count; i++) {
      if (taper !== 1 && p.getY(i) < 0) { p.setX(i, p.getX(i) * taper); p.setZ(i, p.getZ(i) * taper); }
      const N = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))], na = N.indexOf(Math.max(...N));
      const P = [p.getX(i), p.getY(i), p.getZ(i)], ax = [0, 1, 2].filter(k => k !== na);
      let u, v;
      if (ax.includes(ga)) { u = P[ga]; v = P[ax[0] === ga ? ax[1] : ax[0]]; } else { u = P[ax[0]]; v = P[ax[1]]; }
      uv.setXY(i, u / .9 + off, v / .9 + off);
    }
    geo.computeVertexNormals();
    const o = new THREE.Mesh(geo, mat); o.castShadow = o.receiveShadow = true; return o;
  }
  let cur = null, dims = {L: 200, W: 90};
  function build(c) {
    G.clear(); const {L, W, lg} = c, H = 75, T = 4, l = m(L) / 2, w = m(W) / 2, h = m(H - T);
    const t = tex(c.k); wood.map = t; wood.needsUpdate = true;
    const top = new THREE.Mesh(topGeo(L, W, T), wood); top.position.y = h; top.castShadow = top.receiveShadow = true; G.add(top);
    if (lg === 'Прямые') {
      const ix = l - m(9), iz = w - m(8);
      for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const o = bx(m(6.4), h, m(6.4), .7, wood, true); o.position.set(sx * ix, h / 2, sz * iz); G.add(o); }
      const ap = m(8.5), a1 = bx(2 * ix - m(4), ap, m(2.4)), a2 = a1.clone(); a1.position.set(0, h - ap / 2, iz); a2.position.set(0, h - ap / 2, -iz);
      const a3 = bx(m(2.4), ap, 2 * iz - m(4)), a4 = a3.clone(); a3.position.set(ix, h - ap / 2, 0); a4.position.set(-ix, h - ap / 2, 0);
      G.add(a1, a2, a3, a4);
    } else if (lg === 'Трапеция') {
      const tb = m(4), x = l - m(18);
      for (const sx of [1, -1]) {
        const f = new THREE.Group(), topw = 2 * w - m(22), botw = 2 * w - m(6);
        const t1 = bx(tb, tb, topw, 1, steel); t1.position.y = h - tb / 2;
        const b1 = bx(tb, tb, botw, 1, steel); b1.position.y = tb / 2;
        const dz = (botw - topw) / 2, len = Math.hypot(h, dz);
        for (const s of [1, -1]) {
          const p = bx(tb, len, tb, 1, steel); p.position.set(0, h / 2, s * (topw / 2 + dz / 2 - tb / 2)); p.rotation.x = s * Math.atan2(dz, h); f.add(p);
        }
        f.add(t1, b1); f.position.x = sx * x; G.add(f);
      }
      const be = bx(2 * x, m(4), m(4), 1, steel); be.position.y = h - m(2); G.add(be);
    } else {
      const x = l - m(18);
      for (const sx of [1, -1]) { const o = bx(m(4.5), h, 2 * w - m(14), 1, wood, true); o.position.set(sx * x, h / 2, 0); G.add(o); }
      const st = bx(2 * x, m(9), m(3)); st.position.set(0, h - m(4.5), 0); G.add(st);
    }
    ao.scale.set(m(L) * 1.25, 1, m(W) * 1.45);
    dims = {L, W}; fitTo = Math.max(m(L), m(W) * 1.6);
    need();
  }
  // камера: орбита
  let az = -.62, el = .36, vaz = 0, dist = 3.2, fitTo = 2, drag = null, t0 = performance.now(), idle = 0;
  const tgt = new THREE.Vector3(0, .38, 0);
  function place(dt) {
    const asp = cv.clientWidth / Math.max(1, cv.clientHeight);
    const want = (fitTo * .62) / Math.tan(THREE.MathUtils.degToRad(C.fov / 2)) / Math.min(1.25, Math.max(.75, asp)) + .25;
    dist += (want - dist) * Math.min(1, dt * 5);
    C.position.set(tgt.x + Math.sin(az) * Math.cos(el) * dist, tgt.y + Math.sin(el) * dist, tgt.z + Math.cos(az) * Math.cos(el) * dist);
    C.lookAt(tgt);
    return Math.abs(want - dist) > .002;
  }
  cv.addEventListener('pointerdown', e => { drag = {x: e.clientX, y: e.clientY, az, el}; cv.setPointerCapture(e.pointerId); box.classList.add('grab'); need(); });
  cv.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    const naz = drag.az - dx * .008; vaz = naz - az; az = naz; el = Math.min(.95, Math.max(.08, drag.el + dy * .004)); idle = 0; need(); });
  const up = () => { drag = null; box.classList.remove('grab'); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.style.touchAction = 'pan-y';

  // подписи размеров
  const lab = n => { const s = document.createElement('span'); s.className = 'd3l d3l-' + n; box.append(s); return s; };
  const LL = lab('l'), LW = lab('w'), LH = lab('h');
  const v = new THREE.Vector3();
  function put(el, x, y, z, txt) {
    v.set(x, y, z).project(C); const W = cv.clientWidth, H = cv.clientHeight;
    el.style.transform = `translate(${(v.x * .5 + .5) * W}px,${(-v.y * .5 + .5) * H}px) translate(-50%,-50%)`; if (el.textContent !== txt) el.textContent = txt;
  }
  function labels() {
    const l = m(dims.L) / 2, w = m(dims.W) / 2, sz = Math.cos(az) >= 0 ? 1 : -1, sx = Math.sin(az) >= 0 ? 1 : -1;
    put(LL, 0, .02, sz * (w + .16), dims.L + ' см'); put(LW, sx * (l + .16), .02, 0, dims.W + ' см'); put(LH, -sx * (l + .1), .38, sz * (w + .02), '75 см');
  }
  // цикл: рисуем только когда видно и что-то меняется
  let vis = false, raf = 0, dirty = true, last = performance.now();
  function need() { dirty = true; if (vis && !raf) raf = requestAnimationFrame(loop); }
  function size() { const w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * R.getPixelRatio()) || cv.height !== Math.round(h * R.getPixelRatio())) { R.setSize(w, h, false); C.aspect = w / h; C.updateProjectionMatrix(); } }
  function loop(now) {
    raf = 0; const dt = Math.min(.05, (now - last) / 1000); last = now; idle += dt;
    if (!drag && Math.abs(vaz) > .0003) { az += vaz; vaz *= .92; dirty = true; }
    if (!drag && !reduce && idle > 2.5) { az += dt * .06; dirty = true; }
    size(); if (place(dt)) dirty = true;
    if (dirty) { R.render(S, C); labels(); dirty = false; if (!box.classList.contains('on3')) box.classList.add('on3'); }
    if (vis && (dirty || !reduce)) raf = requestAnimationFrame(loop);
  }
  new IntersectionObserver(en => { vis = en[0].isIntersecting; if (vis) { last = performance.now(); need(); } else { cancelAnimationFrame(raf); raf = 0; } }, {rootMargin: '100px'}).observe(box);
  addEventListener('resize', need);
  addEventListener('dub:cfg', e => build(e.detail));
  if (window.DUBcfg) build(window.DUBcfg);
  window.DUBsnap = () => { size(); R.render(S, C); return cv.toDataURL('image/webp', .82); };
}
