/* مكتب ٣D — التشغيل: كاميرا، تمشّي، تخصيص، منتجات، لينك العميل */
(function () {
  'use strict';
  var T = window.THREE, O = window.OFFICE, I18N = window.I18N;
  var $ = function (s) { return document.querySelector(s); };
  var WEAK = (navigator.deviceMemory && navigator.deviceMemory <= 2) ||
             (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
  var EYE = 1.62;
  var KEY = 'office3d_state_v2', CKEY = 'office3d_clients_v1';

  function t(k, f) { return I18N.t(k, f); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function pname(p) { return I18N.lang === 'en' ? (p.name_en || p.name) : p.name; }
  function pcat(p) { return I18N.lang === 'en' ? (p.cat_en || p.cat) : p.cat; }

  /* ---------------- الحالة ---------------- */
  var DEF = {
    name: 'مكتب الأناقة', wall: '#e4e7dc', floor: '#8a6a44', floorType: 'wood',
    wood: '#8a5a35', metal: '#3b3f42', light: 'day', lightI: 1, lang: 'ar', logo: null,
    layout: null
  };
  DEF.layout = clone(O.LAYOUT_DEF);

  var state = {}, fromLink = false;

  function fixState(s) {
    s = Object.assign(clone(DEF), s || {});
    if (!Array.isArray(s.layout) || !s.layout.length) s.layout = clone(O.LAYOUT_DEF);
    s.layout = s.layout.filter(function (it) { return it && O.P[it.id]; }).map(function (it) {
      return { id: it.id, x: Number(it.x) || 0, z: Number(it.z) || 0, r: Number(it.r) || 0, uid: it.uid };
    });
    if (['day', 'warm', 'evening', 'night'].indexOf(s.light) < 0) s.light = 'day';
    s.lightI = Math.max(0.3, Math.min(1.8, Number(s.lightI) || 1));
    return s;
  }

  function loadLocal() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s && typeof s === 'object') return fixState(s);
    } catch (e) {}
    return fixState(null);
  }
  function saveLocal() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  /* ---------------- تشفير اللينك (مضغوط) ---------------- */
  var IDLIST = ['desk', 'chair', 'meet', 'cab', 'sofa', 'recep', 'lamp', 'plant'];
  var FT = { wood: 0, tile: 1, carpet: 2 }, FT2 = ['wood', 'tile', 'carpet'];
  var LT = { day: 0, warm: 1, evening: 2, night: 3 }, LT2 = ['day', 'warm', 'evening', 'night'];

  function utf8Bytes(s) {
    if (window.TextEncoder) return new TextEncoder().encode(s);
    var e = unescape(encodeURIComponent(s)), a = new Uint8Array(e.length);
    for (var i = 0; i < e.length; i++) a[i] = e.charCodeAt(i);
    return a;
  }
  function utf8Str(b) {
    if (window.TextDecoder) return new TextDecoder().decode(b);
    var s = '';
    for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return decodeURIComponent(escape(s));
  }
  function b64u(u8) {
    var s = '';
    for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function unb64u(str) {
    var b = String(str).replace(/-/g, '+').replace(/_/g, '/');
    while (b.length % 4) b += '=';
    var bin = atob(b), u8 = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return u8;
  }
  function hexBytes(hex) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0];
  }
  function bytesHex(a) {
    var s = '#';
    for (var i = 0; i < 3; i++) { var v = (a[i] | 0) & 255; s += (v < 16 ? '0' : '') + v.toString(16); }
    return s;
  }

  function encodeState(st) {
    var b = [], i;
    b.push(1);
    b.push((FT[st.floorType] || 0) | ((LT[st.light] || 0) << 2) | ((st.lang === 'en' ? 1 : 0) << 4) | ((st.logo ? 1 : 0) << 5));
    b = b.concat(hexBytes(st.wall), hexBytes(st.floor), hexBytes(st.wood), hexBytes(st.metal));
    b.push(Math.max(0, Math.min(255, Math.round((st.lightI - 0.3) / 1.5 * 255))));
    var nm = utf8Bytes(String(st.name || '').slice(0, 40));
    if (nm.length > 48) nm = nm.slice(0, 48);
    b.push(nm.length);
    for (i = 0; i < nm.length; i++) b.push(nm[i]);
    var lay = (st.layout || []).filter(function (it) { return IDLIST.indexOf(it.id) >= 0; }).slice(0, 40);
    b.push(lay.length);
    for (i = 0; i < lay.length; i++) {
      var it = lay[i];
      var rot = Math.round((((it.r || 0) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2) * 16) & 15;
      b.push(((IDLIST.indexOf(it.id) & 15) << 4) | rot);
      b.push((Math.round((it.x || 0) * 8) & 255));
      b.push((Math.round((it.z || 0) * 8) & 255));
    }
    return b64u(new Uint8Array(b));
  }

  function decodeState(str) {
    var bytes;
    try { bytes = unb64u(str); } catch (e) { return null; }
    if (!bytes.length) return null;
    if (bytes[0] !== 1) {                       // صيغة قديمة: JSON مشفّر
      try {
        var old = JSON.parse(utf8Str(bytes));
        return fixState({
          name: old.n || old.name, wall: old.w || old.wall, floor: old.f || old.floor,
          floorType: old.ft || old.floorType, wood: old.wd || old.wood, metal: old.mt || old.metal,
          light: old.lt || old.light, logo: old.lg || old.logo
        });
      } catch (e2) { return null; }
    }
    var p = 1, flags = bytes[p++];
    var st = {
      floorType: FT2[flags & 3] || 'wood',
      light: LT2[(flags >> 2) & 3] || 'day',
      lang: ((flags >> 4) & 1) ? 'en' : 'ar',
      wall: bytesHex([bytes[p], bytes[p + 1], bytes[p + 2]]), p: 0
    };
    p += 3;
    st.floor = bytesHex([bytes[p], bytes[p + 1], bytes[p + 2]]); p += 3;
    st.wood = bytesHex([bytes[p], bytes[p + 1], bytes[p + 2]]); p += 3;
    st.metal = bytesHex([bytes[p], bytes[p + 1], bytes[p + 2]]); p += 3;
    st.lightI = 0.3 + (bytes[p++] / 255) * 1.5;
    var nl = bytes[p++], nameBytes = bytes.slice(p, p + nl);
    p += nl;
    st.name = utf8Str(nameBytes);
    var n = bytes[p++], lay = [];
    for (var i = 0; i < n; i++) {
      var idb = bytes[p++], xb = bytes[p++], zb = bytes[p++];
      var id = IDLIST[(idb >> 4) & 15];
      if (!id) continue;
      lay.push({
        id: id,
        r: ((idb & 15) / 16) * Math.PI * 2,
        x: ((xb > 127 ? xb - 256 : xb) / 8),
        z: ((zb > 127 ? zb - 256 : zb) / 8)
      });
    }
    if (lay.length) st.layout = lay;
    return fixState(st);
  }

  function readHash() {
    var h = location.hash || '';
    var m = /[#&]d=([^&]+)/.exec(h);
    if (!m) return null;
    var st = decodeState(m[1]);
    if (!st) return null;
    var lm = /[#&]lg=([^&]+)/.exec(h);
    if (lm) { try { st.logo = decodeURIComponent(lm[1]); } catch (e) {} }
    return st;
  }

  var fromHash = readHash();
  if (fromHash) { state = fromHash; fromLink = true; } else { state = loadLocal(); }

  /* ---------------- رسوم ---------------- */
  var canvas = $('#c');
  var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: !WEAK, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, WEAK ? 1 : 1.6));
  renderer.setSize(window.innerWidth, window.innerHeight);
  if ('outputColorSpace' in renderer && T.SRGBColorSpace) renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.shadowMap.enabled = !WEAK;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.setClearColor(0x04140f, 1);

  function bgTexture(top, mid, bottom) {
    var cv = document.createElement('canvas');
    cv.width = 4; cv.height = 256;
    var x = cv.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(1, bottom);
    x.fillStyle = g; x.fillRect(0, 0, 4, 256);
    var tex = new T.CanvasTexture(cv);
    if ('colorSpace' in tex && T.SRGBColorSpace) tex.colorSpace = T.SRGBColorSpace;
    tex.minFilter = T.LinearFilter; tex.generateMipmaps = false;
    return tex;
  }
  var BG = {
    day: bgTexture('#eef4f1', '#c3d7ce', '#2c5c4b'),
    warm: bgTexture('#fff3e0', '#e6d3b8', '#5a4632'),
    evening: bgTexture('#f7c88a', '#c9795a', '#2b1b28'),
    night: bgTexture('#040b12', '#0a1f2b', '#123240')
  };

  var scene = new T.Scene();
  scene.background = BG.day;
  scene.fog = new T.Fog(0xc3d7ce, 14, 38);

  var camera = new T.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.05, 200);

  var hemi = new T.HemisphereLight(0xffffff, 0x2a3f34, 0.85); scene.add(hemi);
  var sun = new T.DirectionalLight(0xfff2d6, 1.25);
  sun.position.set(11, 15, 8);
  if (!WEAK) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -14; sun.shadow.camera.right = 14;
    sun.shadow.camera.top = 14; sun.shadow.camera.bottom = -14;
    sun.shadow.bias = -0.0009;
  }
  scene.add(sun);
  var fill = new T.DirectionalLight(0xbfd9ff, 0.35); fill.position.set(-9, 6, -7); scene.add(fill);

  O.build(scene, WEAK);

  /* ---------------- مشاهد الإضاءة ---------------- */
  var LIGHTS = {
    day: { hemi: 0.85, hemiCol: 0xffffff, sun: 1.25, sunCol: 0xfff2d6, fill: 0.35, fillCol: 0xbfd9ff, bg: 'day', fog: 0xc3d7ce, ground: 0xa8c0b5 },
    warm: { hemi: 0.80, hemiCol: 0xfff0d8, sun: 1.10, sunCol: 0xffd9a8, fill: 0.30, fillCol: 0xffe0b8, bg: 'warm', fog: 0xd8c7ad, ground: 0xb0bfa5 },
    evening: { hemi: 0.55, hemiCol: 0xffd0a0, sun: 0.75, sunCol: 0xff9d5c, fill: 0.35, fillCol: 0xffc9a0, bg: 'evening', fog: 0x8a5a44, ground: 0x9a8b74 },
    night: { hemi: 0.42, hemiCol: 0x7fa6c9, sun: 0.28, sunCol: 0x9fc4e8, fill: 0.50, fillCol: 0x9fc4e8, bg: 'night', fog: 0x0a1f2b, ground: 0x2b3f3a }
  };
  function applyLight() {
    var L = LIGHTS[state.light] || LIGHTS.day, k = state.lightI || 1;
    scene.background = BG[L.bg];
    scene.fog.color.set(L.fog);
    hemi.intensity = L.hemi * k;
    hemi.color.set(L.hemiCol);
    sun.intensity = L.sun * k;
    sun.color.set(L.sunCol);
    fill.intensity = L.fill * k;
    fill.color.set(L.fillCol);
    if (O.refs.groundMat) O.refs.groundMat.color.set(L.ground);
  }

  /* ---------------- تطبيق الحالة ---------------- */
  function applyColors() {
    O.apply(state);
    applyLight();
  }
  function applyState(withLayout) {
    O.apply(state);
    if (withLayout !== false) O.setLayout(state.layout);
    O.setLogo(state.logo, function () { O.drawSign(state); });
    applyLight();
    $('#shopName').textContent = state.name || DEF.name;
    document.title = (state.name || DEF.name) + ' — مكتب ٣D';
    syncInputs();
    renderPlaced();
  }

  /* ---------------- كاميرا ---------------- */
  var mode = 'orbit';
  var orbit = { theta: -0.62, phi: 0.92, dist: 20.5, target: new T.Vector3(0, 1.2, 0) };
  var walk = { pos: new T.Vector3(0, EYE, 5.2), yaw: Math.PI, pitch: -0.05, vel: new T.Vector3() };
  var keys = {}, joy = { x: 0, y: 0, on: false };
  var cameraLocked = false;

  var _wv = new T.Vector3();
  function updateWalls() {
    if (!O.refs.wallGroups) return;
    O.refs.wallGroups.forEach(function (g) {
      var d = _wv.copy(camera.position).sub(g.c).dot(g.n);
      var vis = d <= 0.05;
      g.meshes.forEach(function (m) { m.visible = vis; });
    });
  }

  function orbitCam() {
    orbit.phi = Math.max(0.30, Math.min(1.30, orbit.phi));
    orbit.dist = Math.max(8, Math.min(40, orbit.dist));
    camera.position.set(
      orbit.target.x + orbit.dist * Math.sin(orbit.phi) * Math.sin(orbit.theta),
      orbit.target.y + orbit.dist * Math.cos(orbit.phi),
      orbit.target.z + orbit.dist * Math.sin(orbit.phi) * Math.cos(orbit.theta)
    );
    camera.lookAt(orbit.target);
    updateWalls();
  }
  function walkCam() {
    walk.pitch = Math.max(-1.1, Math.min(1.05, walk.pitch));
    var cp = Math.cos(walk.pitch);
    var dir = new T.Vector3(Math.sin(walk.yaw) * cp, Math.sin(walk.pitch), Math.cos(walk.yaw) * cp);
    camera.position.copy(walk.pos);
    camera.lookAt(walk.pos.x + dir.x, walk.pos.y + dir.y, walk.pos.z + dir.z);
    updateWalls();
  }

  function collide(p) {
    var hw = O.ROOM.w / 2 - 0.45, hd = O.ROOM.d / 2 - 0.45;
    p.x = Math.max(-hw, Math.min(hw, p.x));
    p.z = Math.max(-hd, Math.min(hd, p.z));
    O.refs.obstacles.forEach(function (o) {
      var dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz), min = o.r + 0.34;
      if (d < min && d > 0.0001) { p.x = o.x + dx / d * min; p.z = o.z + dz / d * min; }
    });
    return p;
  }

  function ceiling(on) {
    if (O.refs.ceiling) O.refs.ceiling.visible = !!on;
    if (O.refs.ceilLights) O.refs.ceilLights.forEach(function (l) { l.visible = !!on; });
  }

  function setMode(m) {
    mode = m;
    var inside = (m === 'walk');
    if (O.refs.ceiling) O.refs.ceiling.visible = inside;
    if (O.refs.ceilLights) O.refs.ceilLights.forEach(function (l) { l.visible = inside; });
    var b = $('#modeBtn');
    var lbl = b.querySelector('.lbl');
    if (m === 'walk') {
      walk.pos.set(0, EYE, 5.2); walk.yaw = Math.PI; walk.pitch = -0.05; walk.vel.set(0, 0, 0);
      lbl.setAttribute('data-i18n', 'nav.outside'); lbl.textContent = t('nav.outside');
      $('#joy').classList.add('on');
      hint(t('walkHint'));
      walkCam();
    } else {
      lbl.setAttribute('data-i18n', 'nav.walk'); lbl.textContent = t('nav.walk');
      $('#joy').classList.remove('on');
      hint('');
      orbitCam();
    }
    document.body.classList.toggle('walking', inside);
  }

  var hintT = null;
  function hint(txt) {
    var el = $('#hint');
    if (!txt) { el.classList.remove('on'); return; }
    el.textContent = txt; el.classList.add('on');
    clearTimeout(hintT);
    hintT = setTimeout(function () { el.classList.remove('on'); }, 6500);
  }

  orbitCam();

  /* ---------------- إدخال ---------------- */
  var ptr = { id: null, x: 0, y: 0, moved: 0, pinch: null };

  canvas.addEventListener('pointerdown', function (e) {
    ptr.id = e.pointerId; ptr.x = e.clientX; ptr.y = e.clientY; ptr.moved = 0;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
  });
  canvas.addEventListener('pointermove', function (e) {
    if (ptr.id !== e.pointerId) return;
    var dx = e.clientX - ptr.x, dy = e.clientY - ptr.y;
    ptr.x = e.clientX; ptr.y = e.clientY;
    ptr.moved += Math.abs(dx) + Math.abs(dy);
    if (cameraLocked) return;
    if (mode === 'walk') {
      walk.yaw -= dx * 0.0034;
      walk.pitch -= dy * 0.0028;
      walkCam();
    } else if (mode === 'orbit') {
      orbit.theta -= dx * 0.006;
      orbit.phi -= dy * 0.004;
      orbitCam();
    }
  });
  function endPtr(e) {
    if (ptr.id !== e.pointerId) return;
    if (ptr.moved < 9) pick(e.clientX, e.clientY);
    ptr.id = null;
  }
  canvas.addEventListener('pointerup', endPtr);
  canvas.addEventListener('pointercancel', function () { ptr.id = null; });

  canvas.addEventListener('touchmove', function (e) {
    if (mode === 'orbit' && e.touches.length === 2) {
      var d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      if (ptr.pinch) { orbit.dist -= (d - ptr.pinch) * 0.035; orbitCam(); }
      ptr.pinch = d; ptr.id = null;
    }
  }, { passive: true });
  canvas.addEventListener('touchend', function () { ptr.pinch = null; });
  canvas.addEventListener('wheel', function (e) {
    if (mode === 'orbit' && !cameraLocked) { orbit.dist += e.deltaY * 0.012; orbitCam(); e.preventDefault(); }
  }, { passive: false });

  window.addEventListener('keydown', function (e) {
    keys[e.key.toLowerCase()] = true;
    if (mode === 'walk' && ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].indexOf(e.key.toLowerCase()) >= 0) e.preventDefault();
  });
  window.addEventListener('keyup', function (e) { keys[e.key.toLowerCase()] = false; });

  var joyEl = $('#joy'), knob = $('#knob');
  function joyMove(e) {
    var r = joyEl.getBoundingClientRect();
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    var dx = e.clientX - cx, dy = e.clientY - cy;
    var max = r.width / 2 - 14, d = Math.hypot(dx, dy);
    if (d > max) { dx = dx / d * max; dy = dy / d * max; }
    knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    joy.x = dx / max; joy.y = dy / max; joy.on = true;
  }
  joyEl.addEventListener('pointerdown', function (e) { joyEl.setPointerCapture(e.pointerId); joyMove(e); e.preventDefault(); });
  joyEl.addEventListener('pointermove', function (e) { if (joy.on) { joyMove(e); e.preventDefault(); } });
  function joyEnd() { joy.on = false; joy.x = joy.y = 0; knob.style.transform = 'translate(0,0)'; }
  joyEl.addEventListener('pointerup', joyEnd);
  joyEl.addEventListener('pointercancel', joyEnd);

  /* ---------------- اختيار قطعة ---------------- */
  var ray = new T.Raycaster(), ndc = new T.Vector2();
  var selHelper = null;
  var selectedUid = null;

  function pick(cx, cy) {
    if (window.__EXT && window.__EXT.pick && window.__EXT.pick(cx, cy)) return;
    ndc.x = (cx / window.innerWidth) * 2 - 1;
    ndc.y = -(cy / window.innerHeight) * 2 + 1;
    ray.setFromCamera(ndc, camera);
    var hits = ray.intersectObjects(O.refs.pickables, true);
    if (!hits.length) { highlight(null); return; }
    var uid = null, o = hits[0].object;
    while (o && !uid) { if (o.userData && o.userData.uid) uid = o.userData.uid; o = o.parent; }
    if (uid) openProduct(uid);
  }

  function highlight(uid) {
    if (selHelper) { scene.remove(selHelper); selHelper.geometry.dispose(); selHelper = null; }
    selectedUid = uid;
    if (!uid) return;
    var g = O.refs.pickables.filter(function (x) { return x.userData.uid === uid; })[0];
    if (!g) return;
    var b = new T.Box3().setFromObject(g);
    selHelper = new T.Box3Helper(b, 0xffd76a);
    scene.add(selHelper);
  }

  function floorPoint(cx, cy) {
    ndc.x = (cx / window.innerWidth) * 2 - 1;
    ndc.y = -(cy / window.innerHeight) * 2 + 1;
    ray.setFromCamera(ndc, camera);
    var hits = ray.intersectObject(O.refs.floor, false);
    return hits.length ? hits[0].point : null;
  }

  /* ---------------- صور المنتجات ---------------- */
  var thumbR = null, thumbScene = null, thumbCam = null;
  function initThumb() {
    if (thumbR) return;
    var cv = document.createElement('canvas'); cv.width = cv.height = 240;
    thumbR = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true });
    thumbR.setSize(240, 240, false);
    if ('outputColorSpace' in thumbR && T.SRGBColorSpace) thumbR.outputColorSpace = T.SRGBColorSpace;
    thumbR.setClearColor(0x0d2b23, 1);
    thumbScene = new T.Scene();
    thumbScene.add(new T.HemisphereLight(0xffffff, 0x334, 1.0));
    var d = new T.DirectionalLight(0xffffff, 1.1); d.position.set(3, 6, 4); thumbScene.add(d);
    thumbCam = new T.PerspectiveCamera(38, 1, 0.05, 60);
  }
  function thumbFor(id) {
    initThumb();
    while (thumbScene.children.length > 2) thumbScene.remove(thumbScene.children[2]);
    var g = O.make(id);
    thumbScene.add(g);
    var b = new T.Box3().setFromObject(g);
    var c = b.getCenter(new T.Vector3());
    var rad = b.getBoundingSphere(new T.Sphere()).radius || 1;
    var dist = rad / Math.sin((thumbCam.fov * Math.PI / 180) / 2) * 1.12;
    thumbCam.position.set(c.x + dist * 0.62, c.y + dist * 0.42, c.z + dist * 0.62);
    thumbCam.lookAt(c);
    thumbR.render(thumbScene, thumbCam);
    return thumbR.domElement.toDataURL('image/jpeg', 0.82);
  }

  /* ---------------- لوحات ---------------- */
  var openSheetEl = null;
  function openSheet(id, noScrim) {
    closeSheet();
    var el = document.getElementById(id);
    if (!el) return;
    el.classList.add('on');
    el.classList.toggle('nomin', !!noScrim);
    if (!noScrim) $('#scrim').classList.add('on');
    openSheetEl = el;
  }
  function closeSheet() {
    if (openSheetEl) openSheetEl.classList.remove('on');
    openSheetEl = null;
    $('#scrim').classList.remove('on');
    highlight(null);
  }
  $('#scrim').addEventListener('click', closeSheet);
  Array.prototype.forEach.call(document.querySelectorAll('[data-close]'), function (b) {
    b.addEventListener('click', closeSheet);
  });

  /* ---------------- تخصيص ---------------- */
  var WALLS = ['#e4e7dc', '#dcd3c3', '#c9d6d2', '#2f4f45', '#3a4a5c', '#e8d7c8'];
  var FLOORS = ['#8a6a44', '#6b4b2f', '#b9b2a5', '#3d4a52', '#7d6b58'];
  var WOODS = ['#8a5a35', '#c19a6b', '#4b3a2c', '#2f3a3f', '#9c6b4a'];
  var METALS = ['#3b3f42', '#9aa3a8', '#c9a227', '#1f2b26', '#b87333'];

  function swatches(el, list, cur, cb) {
    el.innerHTML = '';
    list.forEach(function (c) {
      var b = document.createElement('button');
      b.className = 'sw' + (String(c).toLowerCase() === String(cur).toLowerCase() ? ' on' : '');
      b.style.background = c;
      b.setAttribute('aria-label', c);
      b.addEventListener('click', function () { cb(c); });
      var inp = document.createElement('input');
      inp.type = 'color'; inp.value = c;
      inp.addEventListener('input', function () { cb(inp.value); });
      b.appendChild(inp);
      el.appendChild(b);
    });
  }

  function syncInputs() {
    $('#inName').value = state.name || '';
    swatches($('#wallSw'), WALLS, state.wall, function (c) { state.wall = c; applyColors(); saveLocal(); });
    swatches($('#floorSw'), FLOORS, state.floor, function (c) { state.floor = c; applyColors(); saveLocal(); });
    swatches($('#woodSw'), WOODS, state.wood, function (c) { state.wood = c; applyColors(); saveLocal(); });
    swatches($('#metalSw'), METALS, state.metal, function (c) { state.metal = c; applyColors(); saveLocal(); });
    Array.prototype.forEach.call(document.querySelectorAll('#floorSeg button'), function (b) {
      b.classList.toggle('on', b.dataset.ft === state.floorType);
      b.onclick = function () { state.floorType = b.dataset.ft; applyColors(); saveLocal(); syncInputs(); };
    });
    Array.prototype.forEach.call(document.querySelectorAll('#lightSeg button'), function (b) {
      b.classList.toggle('on', b.dataset.lt === state.light);
      b.onclick = function () { state.light = b.dataset.lt; applyLight(); saveLocal(); syncInputs(); };
    });
    var lr = $('#lightRange');
    if (lr) {
      lr.value = Math.round(state.lightI * 100);
      $('#lightVal').textContent = lr.value + '%';
      lr.oninput = function () {
        state.lightI = Number(lr.value) / 100;
        $('#lightVal').textContent = lr.value + '%';
        applyLight(); saveLocal();
      };
    }
    var prev = $('#logoPrev');
    if (state.logo) { prev.src = state.logo; prev.style.display = 'block'; $('#logoDel').style.display = 'inline-flex'; }
    else { prev.style.display = 'none'; $('#logoDel').style.display = 'none'; }
  }

  var nameT = null;
  $('#inName').addEventListener('input', function (e) {
    state.name = e.target.value.slice(0, 28);
    $('#shopName').textContent = state.name || DEF.name;
    clearTimeout(nameT);
    nameT = setTimeout(function () { O.drawSign(state); saveLocal(); }, 220);
  });

  $('#inLogo').addEventListener('change', function (e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    if (!/^image\//.test(f.type)) { toast(I18N.lang === 'en' ? 'Pick an image only' : 'اختار صورة بس'); return; }
    var fr = new FileReader();
    fr.onload = function () {
      var img = new Image();
      img.onload = function () {
        var max = 128, s = Math.min(1, max / Math.max(img.width, img.height));
        var cv = document.createElement('canvas');
        cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
        var x = cv.getContext('2d');
        x.drawImage(img, 0, 0, cv.width, cv.height);
        var opaque = true;
        try {
          var d = x.getImageData(0, 0, cv.width, cv.height).data;
          for (var i = 3; i < d.length; i += 4) { if (d[i] < 250) { opaque = false; break; } }
        } catch (err) { opaque = false; }
        state.logo = opaque ? cv.toDataURL('image/jpeg', 0.74) : cv.toDataURL('image/png');
        O.setLogo(state.logo, function () { O.drawSign(state); });
        saveLocal(); syncInputs();
        toast(I18N.lang === 'en' ? 'Logo placed on the wall' : 'اللوجو اتحط على الحيطة');
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(f);
  });
  $('#logoDel').addEventListener('click', function () {
    state.logo = null; O.setLogo(null, function () { O.drawSign(state); });
    saveLocal(); syncInputs();
    toast(I18N.lang === 'en' ? 'Logo removed' : 'اللوجو اتشال');
  });
  $('#resetBtn').addEventListener('click', function () {
    state = fixState(null);
    applyState(true); saveLocal();
    toast(t('cust.resetDone'));
  });

  /* ---------------- قطع المكتب ---------------- */
  function renderPlaced() {
    var wrap = $('#placedList');
    if (!wrap) return;
    wrap.innerHTML = '';
    if (!state.layout.length) { wrap.innerHTML = '<div class="empty">' + t('cust.empty') + '</div>'; return; }
    state.layout.forEach(function (it) {
      var p = O.P[it.id];
      if (!p) return;
      var d = document.createElement('div');
      d.className = 'item';
      var n = document.createElement('div');
      n.className = 'n';
      n.innerHTML = '<b>' + pname(p) + '</b><small>' + money(p.price) + ' ' + t('common.sar') + '</small>';
      var loc = document.createElement('button'); loc.textContent = '◎'; loc.title = 'locate';
      loc.onclick = function () {
        var g = O.refs.pickables.filter(function (x) { return x.userData.uid === it.uid; })[0];
        if (g) { orbit.target.set(g.position.x, 0.9, g.position.z); orbit.dist = 11; orbitCam(); }
        highlight(it.uid);
      };
      var del = document.createElement('button'); del.textContent = '🗑';
      del.onclick = function () { removeItem(it.uid); };
      d.appendChild(n); d.appendChild(loc); d.appendChild(del);
      wrap.appendChild(d);
    });
  }

  function freeSpot(id) {
    var best = { x: 0, z: 1.5 }, bestD = -1;
    for (var i = 0; i < 60; i++) {
      var x = (Math.random() - 0.5) * 13, z = (Math.random() - 0.5) * 9;
      var dmin = 99;
      state.layout.forEach(function (it) {
        dmin = Math.min(dmin, Math.hypot(it.x - x, it.z - z));
      });
      if (dmin > bestD) { bestD = dmin; best = { x: x, z: z }; }
    }
    return best;
  }

  function addItem(id) {
    var spot = freeSpot(id);
    var it = { id: id, x: +spot.x.toFixed(2), z: +spot.z.toFixed(2), r: 0 };
    state.layout.push(it);
    applyState(true); saveLocal();
    highlight(it.uid);
    toast(t('prod.added'));
    return it;
  }
  function removeItem(uid) {
    state.layout = state.layout.filter(function (it) { return it.uid !== uid; });
    applyState(true); saveLocal();
    toast(t('prod.removed'));
  }
  function rotateItem(uid) {
    state.layout.forEach(function (it) { if (it.uid === uid) it.r = (it.r || 0) + Math.PI / 4; });
    applyState(true); saveLocal();
    toast(t('prod.rotated'));
  }
  var placeUid = null;
  function moveItem(uid) {
    placeUid = uid;
    setMode('orbit');
    mode = 'place';
    hint(t('prod.moved'));
    closeSheet();
  }

  /* ---------------- منتجات ---------------- */
  function money(n) { return Number(n || 0).toLocaleString('en-US'); }

  var currentUid = null;
  function openProduct(uid) {
    var it = state.layout.filter(function (x) { return x.uid === uid; })[0];
    if (!it) return;
    var p = O.P[it.id];
    if (!p) return;
    currentUid = uid;
    $('#pName').textContent = pname(p);
    $('#pCat').textContent = pcat(p);
    $('#pPrice').textContent = money(p.price);
    $('#pSize').textContent = I18N.lang === 'en' ? (p.size_en || p.size) : p.size;
    $('#pMat').textContent = I18N.lang === 'en' ? (p.mat_en || p.mat) : p.mat;
    $('#pDesc').textContent = I18N.lang === 'en' ? (p.desc_en || p.desc) : p.desc;
    var img = $('#pImg');
    try { img.src = thumbFor(it.id); } catch (e) { img.removeAttribute('src'); }
    $('#pAdd').onclick = function () { addItem(it.id); closeSheet(); };
    $('#pMove').onclick = function () { moveItem(uid); };
    $('#pRotate').onclick = function () { rotateItem(uid); openProduct(uid); };
    $('#pRemove').onclick = function () { removeItem(uid); closeSheet(); };
    $('#pAr').onclick = function () { closeSheet(); window.AR.open(it.id); };
    openSheet('sheetProd');
    if (mode === 'walk') highlight(uid);
  }

  var cardsBuilt = false;
  function buildCards() {
    var wrap = $('#cards'); wrap.innerHTML = '';
    O.PRODUCTS.forEach(function (p) {
      var b = document.createElement('button');
      b.className = 'card'; b.dataset.id = p.id;
      var src = '';
      try { src = thumbFor(p.id); } catch (e) {}
      b.innerHTML = (src ? '<img src="' + src + '" alt="">' : '') +
        '<b>' + pname(p) + '</b><span>' + money(p.price) + ' ' + t('common.sar') + '</span><small>' + pcat(p) + '</small>';
      b.addEventListener('click', function () {
        var it = { id: p.id, x: 0, z: 0, r: 0 };
        addItem(p.id);
      });
      wrap.appendChild(b);
    });
    cardsBuilt = true;
  }

  /* ---------------- لينك العميل ---------------- */
  function baseUrl() { return location.origin + location.pathname; }

  function buildLink(withLogo) {
    var l = baseUrl() + '#d=' + encodeState(state);
    if (withLogo !== false && state.logo) l += '&lg=' + encodeURIComponent(state.logo);
    return l;
  }
  function buildQRLink() { return baseUrl() + '#d=' + encodeState(state); }

  function refreshShare() {
    var l = buildLink(true);
    $('#shareLink').value = l;
    var sub = $('#shareSub');
    if (sub) sub.textContent = state.logo ? t('share.sub') : t('share.subNoLogo');
    renderClients();
    return l;
  }

  function getClients() {
    try { return JSON.parse(localStorage.getItem(CKEY) || '[]'); } catch (e) { return []; }
  }
  function setClients(a) { try { localStorage.setItem(CKEY, JSON.stringify(a.slice(0, 40))); } catch (e) {} }

  function renderClients() {
    var wrap = $('#clientsList'), list = getClients();
    wrap.innerHTML = '';
    if (!list.length) { wrap.innerHTML = '<div class="empty">' + t('share.empty') + '</div>'; return; }
    list.forEach(function (c, i) {
      var d = document.createElement('div');
      d.className = 'item';
      var dt = new Date(c.at);
      d.innerHTML = '<div class="n"><b>' + (c.name || '—') + '</b><small>' +
        (isNaN(dt) ? '' : dt.toLocaleDateString(I18N.lang === 'en' ? 'en-GB' : 'ar-EG')) + '</small></div>';
      var open = document.createElement('button'); open.textContent = '↗'; open.title = 'open';
      open.onclick = function () {
        var m = /[#&]d=([^&]+)/.exec(c.link || '');
        var s = m ? decodeState(m[1]) : null;
        if (s) { state = s; applyState(true); closeSheet(); toast(t('share.openToast') + ' ' + (c.name || '')); }
      };
      var cp = document.createElement('button'); cp.textContent = '📋'; cp.title = 'copy';
      cp.onclick = function () { copy(c.link); };
      var del = document.createElement('button'); del.textContent = '🗑'; del.title = 'delete';
      del.onclick = function () { var a = getClients(); a.splice(i, 1); setClients(a); renderClients(); };
      d.appendChild(open); d.appendChild(cp); d.appendChild(del);
      wrap.appendChild(d);
    });
  }

  function copy(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { toast(t('share.copied')); }, fallback);
    } else fallback();
    function fallback() {
      var ta = $('#shareLink'); ta.value = txt; ta.removeAttribute('readonly'); ta.select();
      try { document.execCommand('copy'); toast(t('share.copied')); } catch (e) { toast(t('share.copyManual')); }
      ta.setAttribute('readonly', 'readonly');
    }
  }

  $('#copyBtn').addEventListener('click', function () { copy(refreshShare()); });
  $('#waBtn').addEventListener('click', function () {
    var l = refreshShare();
    var txt = t('share.waText') + l;
    if (navigator.share) { navigator.share({ title: state.name || DEF.name, text: txt }).catch(function () {}); return; }
    window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank');
  });
  $('#saveClient').addEventListener('click', function () {
    var nm = ($('#inClient').value || '').trim() || (state.name || '—');
    var list = getClients();
    list.unshift({ name: nm, link: refreshShare(), at: Date.now() });
    setClients(list); renderClients(); $('#inClient').value = '';
    toast(t('share.savedToast') + ' ' + nm);
  });

  /* ---------------- توست ---------------- */
  var toastT = null;
  function toast(msg) {
    var el = $('#toast'); el.textContent = msg; el.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { el.classList.remove('on'); }, 2600);
  }

  /* ---------------- أزرار ---------------- */
  $('#modeBtn').addEventListener('click', function () { setMode(mode === 'walk' ? 'orbit' : 'walk'); });
  $('#custBtn').addEventListener('click', function () { syncInputs(); renderPlaced(); openSheet('sheetCust'); });
  $('#toolsBtn').addEventListener('click', function () { openSheet('sheetTools'); });
  $('#arBtn').addEventListener('click', function () { window.AR.open(null); });
  $('#shareBtn').addEventListener('click', function () { refreshShare(); openSheet('sheetShare'); });

  /* ---------------- الحلقة ---------------- */
  var clock = new T.Clock();
  function tick() {
    var dt = Math.min(clock.getDelta(), 0.06);
    if (renderer.xr && renderer.xr.isPresenting) { if (window.AR_TICK) window.AR_TICK(dt); return; }

    var handled = false;
    if (window.__EXT && window.__EXT.tick) handled = window.__EXT.tick(dt) === true;

    if (!handled && mode === 'walk') {
      var f = 0, s = 0;
      if (keys['w'] || keys['arrowup']) f += 1;
      if (keys['s'] || keys['arrowdown']) f -= 1;
      if (keys['a'] || keys['arrowleft']) s -= 1;
      if (keys['d'] || keys['arrowright']) s += 1;
      if (joy.on) { f += -joy.y; s += joy.x; }
      var sp = (keys['shift'] ? 4.4 : 2.6);
      var fwd = new T.Vector3(Math.sin(walk.yaw), 0, Math.cos(walk.yaw));
      var right = new T.Vector3(Math.cos(walk.yaw), 0, -Math.sin(walk.yaw));
      var want = new T.Vector3().addScaledVector(fwd, f).addScaledVector(right, s);
      if (want.lengthSq() > 1) want.normalize();
      want.multiplyScalar(sp);
      walk.vel.lerp(want, Math.min(1, dt * 10));
      walk.pos.addScaledVector(walk.vel, dt);
      collide(walk.pos);
      walk.pos.y = EYE;
      walkCam();
    }

    if (O.refs.people) O.refs.people.forEach(function (p) {
      p.t += dt;
      var tt = p.t * 0.35;
      p.mesh.position.x = p.home.x + Math.sin(tt) * 0.6;
      p.mesh.position.z = p.home.z + Math.cos(tt * 0.8) * 0.45;
      p.mesh.rotation.y = Math.atan2(Math.cos(tt) * 0.9, -Math.sin(tt * 0.8) * 0.7);
      p.mesh.position.y = Math.abs(Math.sin(p.t * 6 + p.bob)) * 0.02;
    });

    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(tick);

  window.addEventListener('resize', function () {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  /* ---------------- اللغة ---------------- */
  function applyLang(l) {
    state.lang = l;
    I18N.setLang(l);
    saveLocal();
    var b = $('#modeBtn .lbl');
    if (b) b.textContent = mode === 'walk' ? t('nav.outside') : t('nav.walk');
    O.drawSign(state);
    $('#shopName').textContent = state.name || DEF.name;
    syncInputs(); renderPlaced(); buildCards();
    if (window.__TOOLS && window.__TOOLS.onLang) window.__TOOLS.onLang();
  }
  Array.prototype.forEach.call(document.querySelectorAll('#langPill button'), function (b) {
    b.addEventListener('click', function () {
      var l = b.getAttribute('data-lang');
      if (l === I18N.lang) return;
      applyLang(l);
    });
  });

  /* ---------------- تشغيل ---------------- */
  I18N.paintIcons();
  I18N.setLang(state.lang || 'ar', true);
  Array.prototype.forEach.call(document.querySelectorAll('#langPill button'), function (b) {
    b.classList.toggle('on', b.getAttribute('data-lang') === (state.lang || 'ar'));
  });
  applyState(true);
  if (fromLink) hint(t('share.fromLink'));
  if (WEAK) {
    $('#warn').classList.add('on');
    setTimeout(function () { $('#warn').classList.remove('on'); }, 6000);
  }

  window.__3d = { renderer: renderer, scene: scene, camera: camera };
  window.__ui = {
    openSheet: openSheet, closeSheet: closeSheet, openProduct: openProduct, toast: toast, hint: hint,
    setMode: setMode, setModeRaw: function (m) { mode = m; },
    getMode: function () { return mode; },
    getState: function () { return clone(state); },
    setState: function (patch, full) { Object.assign(state, patch); applyState(full !== false); saveLocal(); },
    applyState: applyState, applyColors: applyColors, saveLocal: saveLocal,
    addItem: addItem, removeItem: removeItem, rotateItem: rotateItem, moveItem: moveItem,
    floorPoint: floorPoint, highlight: highlight,
    buildLink: buildLink, buildQRLink: buildQRLink, copy: copy, refreshShare: refreshShare,
    camera: camera, renderer: renderer, scene: scene, orbit: orbit, orbitCam: orbitCam, walkCam: walkCam,
    lockCamera: function (v) { cameraLocked = !!v; },
    syncInputs: syncInputs, renderPlaced: renderPlaced, applyLang: applyLang,
    money: money, pname: pname, pcat: pcat, buildCards: buildCards,
    updateWalls: updateWalls, applyLight: applyLight, ceiling: ceiling,
    get placeUid() { return placeUid; },
    clearPlace: function () { placeUid = null; }
  };
})();
