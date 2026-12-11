/* مكتب ٣D — التشغيل: كاميرا، تمشّي، تخصيص، منتجات، لينك العميل */
(function () {
  'use strict';
  var T = window.THREE, O = window.OFFICE;
  var $ = function (s) { return document.querySelector(s); };
  var WEAK = (navigator.deviceMemory && navigator.deviceMemory <= 2) ||
             (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
  var EYE = 1.62;
  var KEY = 'office3d_state_v1', CKEY = 'office3d_clients_v1';

  /* ---------------- الحالة ---------------- */
  var DEF = { name: 'مكتب الأناقة', wall: '#e4e7dc', floor: '#8a6a44', floorType: 'wood',
              wood: '#8a5a35', metal: '#3b3f42', light: 'day', logo: null };
  var state = {}, fromLink = false;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function loadLocal() {
    try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && typeof s === 'object') return Object.assign(clone(DEF), s); } catch (e) {}
    return clone(DEF);
  }
  function saveLocal() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  function b64enc(str) { return btoa(unescape(encodeURIComponent(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function b64dec(str) {
    var b = String(str).replace(/-/g, '+').replace(/_/g, '/');
    while (b.length % 4) b += '=';
    return decodeURIComponent(escape(atob(b)));
  }
  function readHash() {
    var m = /[#&]d=([^&]+)/.exec(location.hash || '');
    if (!m) return null;
    try { var s = JSON.parse(b64dec(m[1])); return (s && typeof s === 'object') ? Object.assign(clone(DEF), s) : null; } catch (e) { return null; }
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
    var t = new T.CanvasTexture(cv);
    if ('colorSpace' in t && T.SRGBColorSpace) t.colorSpace = T.SRGBColorSpace;
    t.minFilter = T.LinearFilter; t.generateMipmaps = false;
    return t;
  }
  var BG_DAY = bgTexture('#eef4f1', '#c3d7ce', '#2c5c4b');
  var BG_NIGHT = bgTexture('#040b12', '#0a1f2b', '#123240');

  var scene = new T.Scene();
  scene.background = BG_DAY;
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

  /* ---------------- إضاءة نهار/ليل ---------------- */
  function applyLight() {
    var night = state.light === 'night';
    scene.background = night ? BG_NIGHT : BG_DAY;
    scene.fog.color.set(night ? 0x0a1f2b : 0xc3d7ce);
    hemi.intensity = night ? 0.42 : 0.85;
    hemi.color.set(night ? 0x7fa6c9 : 0xffffff);
    sun.intensity = night ? 0.28 : 1.25;
    sun.color.set(night ? 0x9fc4e8 : 0xfff2d6);
    fill.intensity = night ? 0.5 : 0.35;
    if (O.refs.groundMat) O.refs.groundMat.color.set(night ? 0x2b3f3a : 0xa8c0b5);
  }

  /* ---------------- تطبيق الحالة ---------------- */
  function applyState(rebuildLogo) {
    O.apply(state);
    if (rebuildLogo !== false) O.setLogo(state.logo, function () { O.drawSign(state); });
    applyLight();
    $('#shopName').textContent = state.name || DEF.name;
    document.title = (state.name || DEF.name) + ' — مكتب ٣D';
    syncInputs();
  }

  /* ---------------- كاميرا: عرض من برّه + تمشّي جوه ---------------- */
  var mode = 'orbit';
  var orbit = { theta: -0.62, phi: 0.92, dist: 20.5, target: new T.Vector3(0, 1.2, 0) };
  var walk = { pos: new T.Vector3(0, EYE, 4.8), yaw: Math.PI, pitch: -0.05, vel: new T.Vector3() };
  var keys = {}, joy = { x: 0, y: 0, on: false };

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

  function setMode(m) {
    mode = m;
    if (O.refs.ceiling) O.refs.ceiling.visible = (m === 'walk');
    if (O.refs.ceilLights) O.refs.ceilLights.forEach(function (l) { l.visible = (m === 'walk'); });
    var b = $('#modeBtn');
    if (m === 'walk') {
      walk.pos.set(0, EYE, 4.8); walk.yaw = Math.PI; walk.pitch = -0.05; walk.vel.set(0, 0, 0);
      b.innerHTML = '<span class="icon">🌐</span><span class="lbl">شوفه من برّه</span>';
      $('#joy').classList.add('on');
      hint('اسحب بإيدك عشان تبص حوالين · العصاية عشان تمشي' + (WEAK ? '' : ' · أو WASD'));
      walkCam();
    } else {
      b.innerHTML = '<span class="icon">🚶</span><span class="lbl">ادخل جوه</span>';
      $('#joy').classList.remove('on');
      hint('');
      orbitCam();
    }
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
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', function (e) {
    if (ptr.id !== e.pointerId) return;
    var dx = e.clientX - ptr.x, dy = e.clientY - ptr.y;
    ptr.x = e.clientX; ptr.y = e.clientY;
    ptr.moved += Math.abs(dx) + Math.abs(dy);
    if (mode === 'walk') {
      walk.yaw -= dx * 0.0034;
      walk.pitch -= dy * 0.0028;
      walkCam();
    } else {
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
  canvas.addEventListener('pointercancel', function (e) { ptr.id = null; });

  canvas.addEventListener('touchmove', function (e) {
    if (mode === 'orbit' && e.touches.length === 2) {
      var d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      if (ptr.pinch) { orbit.dist -= (d - ptr.pinch) * 0.035; orbitCam(); }
      ptr.pinch = d; ptr.id = null;
    }
  }, { passive: true });
  canvas.addEventListener('touchend', function () { ptr.pinch = null; });
  canvas.addEventListener('wheel', function (e) {
    if (mode === 'orbit') { orbit.dist += e.deltaY * 0.012; orbitCam(); e.preventDefault(); }
  }, { passive: false });

  window.addEventListener('keydown', function (e) {
    keys[e.key.toLowerCase()] = true;
    if (mode === 'walk' && ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].indexOf(e.key.toLowerCase()) >= 0) e.preventDefault();
  });
  window.addEventListener('keyup', function (e) { keys[e.key.toLowerCase()] = false; });

  // عصاية الموبايل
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

  /* ---------------- اختيار منتج ---------------- */
  var ray = new T.Raycaster(), ndc = new T.Vector2();
  var selHelper = null;

  function pick(cx, cy) {
    if (mode === 'walk' && ptr.moved >= 9) return;
    ndc.x = (cx / window.innerWidth) * 2 - 1;
    ndc.y = -(cy / window.innerHeight) * 2 + 1;
    ray.setFromCamera(ndc, camera);
    var hits = ray.intersectObjects(O.refs.pickables, true);
    if (!hits.length) return;
    var id = null, o = hits[0].object;
    while (o && !id) { if (o.userData && o.userData.prod) id = o.userData.prod; o = o.parent; }
    if (id) openProduct(id);
  }

  function highlight(id) {
    if (selHelper) { scene.remove(selHelper); selHelper.geometry.dispose(); selHelper = null; }
    if (!id) return;
    var g = O.refs.pickables.filter(function (x) { return x.userData.prod === id; })[0];
    if (!g) return;
    var b = new T.Box3().setFromObject(g);
    selHelper = new T.Box3Helper(b, 0xffd76a);
    scene.add(selHelper);
  }

  /* ---------------- صور المنتجات (رندر سريع) ---------------- */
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
  function openSheet(id) {
    closeSheet();
    var el = document.getElementById(id);
    if (!el) return;
    el.classList.add('on'); $('#scrim').classList.add('on');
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
      b.className = 'sw' + (c.toLowerCase() === String(cur).toLowerCase() ? ' on' : '');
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
    swatches($('#wallSw'), WALLS, state.wall, function (c) { state.wall = c; applyState(false); saveLocal(); });
    swatches($('#floorSw'), FLOORS, state.floor, function (c) { state.floor = c; applyState(false); saveLocal(); });
    swatches($('#woodSw'), WOODS, state.wood, function (c) { state.wood = c; applyState(false); saveLocal(); });
    swatches($('#metalSw'), METALS, state.metal, function (c) { state.metal = c; applyState(false); saveLocal(); });
    Array.prototype.forEach.call(document.querySelectorAll('#floorSeg button'), function (b) {
      b.classList.toggle('on', b.dataset.ft === state.floorType);
      b.onclick = function () { state.floorType = b.dataset.ft; applyState(false); saveLocal(); };
    });
    Array.prototype.forEach.call(document.querySelectorAll('#lightSeg button'), function (b) {
      b.classList.toggle('on', b.dataset.lt === state.light);
      b.onclick = function () { state.light = b.dataset.lt; applyLight(); saveLocal(); syncInputs(); };
    });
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
    if (!/^image\//.test(f.type)) { toast('اختار صورة بس'); return; }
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
        applyState(true); saveLocal(); syncInputs();
        toast('اللوجو اتحط على الحيطة');
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(f);
  });
  $('#logoDel').addEventListener('click', function () {
    state.logo = null; applyState(true); saveLocal(); syncInputs(); toast('اللوجو اتشال');
  });
  $('#resetBtn').addEventListener('click', function () {
    state = clone(DEF); applyState(true); saveLocal(); toast('رجعنا الشكل الافتراضي');
  });

  /* ---------------- منتجات ---------------- */
  function money(n) { return n.toLocaleString('en-US'); }

  function openProduct(id) {
    var p = O.P[id]; if (!p) return;
    $('#pName').textContent = p.name;
    $('#pCat').textContent = p.cat;
    $('#pPrice').textContent = money(p.price);
    $('#pSize').textContent = p.size;
    $('#pMat').textContent = p.mat;
    $('#pDesc').textContent = p.desc;
    var img = $('#pImg');
    try { img.src = thumbFor(id); } catch (e) { img.removeAttribute('src'); }
    $('#pAr').onclick = function () { closeSheet(); window.AR.open(id); };
    openSheet('sheetProd');
    if (mode === 'walk') highlight(id);
  }

  var cardsBuilt = false;
  function buildCards() {
    if (cardsBuilt) return;
    var wrap = $('#cards'); wrap.innerHTML = '';
    O.PRODUCTS.forEach(function (p) {
      var b = document.createElement('button');
      b.className = 'card'; b.dataset.id = p.id;
      var src = '';
      try { src = thumbFor(p.id); } catch (e) {}
      b.innerHTML = (src ? '<img src="' + src + '" alt="">' : '') +
        '<b>' + p.name + '</b><span>' + money(p.price) + ' ريال</span><small>' + p.cat + '</small>';
      b.addEventListener('click', function () { openProduct(p.id); });
      wrap.appendChild(b);
    });
    cardsBuilt = true;
  }

  /* ---------------- لينك العميل ---------------- */
  function buildLink() {
    var payload = { n: state.name, w: state.wall, f: state.floor, ft: state.floorType,
                    wd: state.wood, mt: state.metal, lt: state.light, lg: state.logo || null };
    var short = { n: payload.n, w: payload.w, f: payload.f, ft: payload.ft, wd: payload.wd, mt: payload.mt, lt: payload.lt };
    var base = location.origin + location.pathname;
    var full = base + '#d=' + b64enc(JSON.stringify(payload));
    droppedLogo = false;
    if (full.length > 16000) { full = base + '#d=' + b64enc(JSON.stringify(short)); droppedLogo = !!payload.lg; }
    return full;
  }
  function decodeLinkState(link) {
    var m = /[#&]d=([^&]+)/.exec(link || '');
    if (!m) return null;
    try { return Object.assign(clone(DEF), JSON.parse(b64dec(m[1]))); } catch (e) { return null; }
  }

  var droppedLogo = false;
  function refreshShare() {
    var l = buildLink();
    $('#shareLink').value = l;
    var sub = document.querySelector('#sheetShare .sub');
    if (sub) {
      sub.textContent = droppedLogo
        ? 'اللينك بيفتح نفس الاسم والألوان، بس اللوجو حجمه كبير على اللينك فمش جواه — لو محتاج اللوجو مع العميل، ابعته له كصورة مع اللينك.'
        : 'اللينك بيفتح نفس الشكل اللي ظبطته: الاسم، الألوان، والأرضية — واللوجو كمان. من غير سيرفر ومن غير حساب.';
    }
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
    if (!list.length) { wrap.innerHTML = '<div class="empty">مفيش نسخ محفوظة لسه</div>'; return; }
    list.forEach(function (c, i) {
      var d = document.createElement('div');
      d.className = 'item';
      var dt = new Date(c.at);
      d.innerHTML = '<div class="n"><b>' + (c.name || 'عميل') + '</b><small>' +
        (isNaN(dt) ? '' : dt.toLocaleDateString('ar-EG')) + '</small></div>';
      var open = document.createElement('button'); open.textContent = '↗'; open.title = 'افتح';
      open.onclick = function () { var s = decodeLinkState(c.link); if (s) { state = s; applyState(true); closeSheet(); toast('فتحنا نسخة ' + (c.name || 'العميل')); } };
      var cp = document.createElement('button'); cp.textContent = '📋'; cp.title = 'انسخ';
      cp.onclick = function () { copy(c.link); };
      var del = document.createElement('button'); del.textContent = '🗑'; del.title = 'امسح';
      del.onclick = function () { var a = getClients(); a.splice(i, 1); setClients(a); renderClients(); };
      d.appendChild(open); d.appendChild(cp); d.appendChild(del);
      wrap.appendChild(d);
    });
  }

  function copy(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { toast('اللينك اتنسخ'); }, fallback);
    } else fallback();
    function fallback() {
      var ta = $('#shareLink'); ta.value = txt; ta.removeAttribute('readonly'); ta.select();
      try { document.execCommand('copy'); toast('اللينك اتنسخ'); } catch (e) { toast('انسخ اللينك بإيدك من الصندوق'); }
      ta.setAttribute('readonly', 'readonly');
    }
  }

  $('#copyBtn').addEventListener('click', function () { copy(refreshShare()); });
  $('#waBtn').addEventListener('click', function () {
    var l = refreshShare();
    var txt = 'شوف مكتبك بتصميم ٣D: ' + l;
    if (navigator.share) { navigator.share({ title: state.name || DEF.name, text: txt }).catch(function () {}); return; }
    window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank');
  });
  $('#saveClient').addEventListener('click', function () {
    var nm = ($('#inClient').value || '').trim() || (state.name || 'عميل');
    var list = getClients();
    list.unshift({ name: nm, link: refreshShare(), at: Date.now() });
    setClients(list); renderClients(); $('#inClient').value = '';
    toast('اتحفظت نسخة ' + nm);
  });

  /* ---------------- توست ---------------- */
  var toastT = null;
  function toast(msg) {
    var el = $('#toast'); el.textContent = msg; el.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { el.classList.remove('on'); }, 2400);
  }

  /* ---------------- أزرار ---------------- */
  $('#modeBtn').addEventListener('click', function () { setMode(mode === 'walk' ? 'orbit' : 'walk'); });
  $('#custBtn').addEventListener('click', function () { syncInputs(); openSheet('sheetCust'); });
  $('#prodBtn').addEventListener('click', function () { buildCards(); openSheet('sheetList'); });
  $('#arBtn').addEventListener('click', function () { window.AR.open(null); });
  $('#shareBtn').addEventListener('click', function () { refreshShare(); openSheet('sheetShare'); });

  /* ---------------- الحلقة ---------------- */
  var clock = new T.Clock();
  function tick() {
    var dt = Math.min(clock.getDelta(), 0.06);
    if (renderer.xr && renderer.xr.isPresenting) { if (window.AR_TICK) window.AR_TICK(dt); return; }

    if (mode === 'walk') {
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

    O.refs.people.forEach(function (p) {
      p.t += dt;
      var t = p.t * 0.35;
      p.mesh.position.x = p.home.x + Math.sin(t) * 0.6;
      p.mesh.position.z = p.home.z + Math.cos(t * 0.8) * 0.45;
      p.mesh.rotation.y = Math.atan2(Math.cos(t) * 0.9, -Math.sin(t * 0.8) * 0.7);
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

  /* ---------------- تشغيل ---------------- */
  applyState(true);
  if (fromLink) hint('دي نسخة مخصصة ليك — تقدر تدوس «تخصيص» وتغيّر أي حاجة');
  if (WEAK) {
    $('#warn').classList.add('on');
    setTimeout(function () { $('#warn').classList.remove('on'); }, 6000);
  }

  window.__3d = { renderer: renderer, scene: scene, camera: camera };
  window.__ui = {
    openSheet: openSheet, closeSheet: closeSheet, openProduct: openProduct,
    setMode: setMode, setState: function (patch) { Object.assign(state, patch); applyState(true); },
    getState: function () { return clone(state); }, refreshShare: refreshShare, toast: toast
  };
})();
