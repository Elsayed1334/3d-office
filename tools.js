/* مكتب ٣D — أدوات العرض: جولة، صور، قياس، قبل/بعد، مقاس، ٣٦٠، نماذج، عرض سعر، QR، PDF، GLB */
(function () {
  'use strict';
  var T = window.THREE, O = window.OFFICE, I18N = window.I18N, EX = window.EXPORT;
  var $ = function (s) { return document.querySelector(s); };
  function t(k, f) { return I18N.t(k, f); }
  function UI() { return window.__ui; }
  function L() { return I18N.lang; }
  function fmt(n) { return Number(n || 0).toLocaleString('en-US'); }
  function today() {
    var d = new Date();
    return d.toLocaleDateString(L() === 'en' ? 'en-GB' : 'ar-EG');
  }
  var tool = null, savedMode = 'orbit';

  function setInside(on) { if (UI().ceiling) UI().ceiling(!!on); }

  /* ==================== الجولة ==================== */
  var TOUR = [
    { p: [2.2, 1.62, 5.3], look: [-4.2, 1.0, 1.8], k: '1' },
    { p: [0.4, 1.62, 2.2], look: [-5.2, 1.0, -3.4], k: '2' },
    { p: [0.4, 1.62, 3.2], look: [5.4, 0.8, 2.2], k: '3' },
    { p: [0.0, 1.62, -0.2], look: [0, 1.1, -3.6], k: '4' },
    { p: [0.0, 1.62, 5.2], look: [0, 1.0, -1.5], k: '5' }
  ];
  var tour = { i: 0, phase: 'move', tt: 0, from: null, to: null, paused: false };

  function camLookPoint() {
    var cam = UI().camera, d = new T.Vector3();
    cam.getWorldDirection(d);
    return cam.position.clone().addScaledVector(d, 6);
  }
  function tourCaption() {
    var k = TOUR[tour.i].k;
    $('#tourTitle').textContent = t('tour.' + k + '.title');
    $('#tourText').textContent = t('tour.' + k + '.text');
  }
  function tourGo(i, instant) {
    tour.i = Math.max(0, Math.min(TOUR.length - 1, i));
    var cam = UI().camera;
    tour.from = { p: cam.position.clone(), l: camLookPoint() };
    tour.to = {
      p: new T.Vector3(TOUR[tour.i].p[0], TOUR[tour.i].p[1], TOUR[tour.i].p[2]),
      l: new T.Vector3(TOUR[tour.i].look[0], TOUR[tour.i].look[1], TOUR[tour.i].look[2])
    };
    tour.tt = instant ? 1 : 0;
    tour.phase = 'move';
    tourCaption();
  }
  function tourStart() {
    UI().closeSheet();
    savedMode = UI().getMode() === 'walk' ? 'walk' : 'orbit';
    tool = 'tour';
    UI().setModeRaw('tour');
    UI().lockCamera(true);
    setInside(true);
    tour.fov = UI().camera.fov;
    UI().camera.fov = 72; UI().camera.updateProjectionMatrix();
    document.body.classList.add('touring');
    $('#joy').classList.remove('on');
    $('#tour').classList.add('on');
    tour.paused = false;
    $('#tourPause').textContent = t('tour.pause');
    tourGo(0, false);
  }
  function tourExit() {
    $('#tour').classList.remove('on');
    document.body.classList.remove('touring');
    tool = null;
    UI().lockCamera(false);
    UI().setModeRaw(savedMode);
    if (tour.fov) { UI().camera.fov = tour.fov; UI().camera.updateProjectionMatrix(); }
    if (savedMode === 'walk') { setInside(true); }
    else { setInside(false); UI().orbitCam(); }
  }

  /* ==================== القياس ==================== */
  var msr = { pts: [], group: null, list: [] };
  function badge(txt) {
    var el = $('#msrBadge');
    if (!el) {
      el = document.createElement('div');
      el.id = 'msrBadge'; el.className = 'measurebadge';
      document.body.appendChild(el);
    }
    if (!txt) { el.classList.remove('on'); return; }
    el.textContent = txt; el.classList.add('on');
  }
  function msrReset() {
    if (msr.group) {
      UI().scene.remove(msr.group);
      msr.group.traverse(function (o) { if (o.geometry) o.geometry.dispose(); });
    }
    msr.group = new T.Group();
    UI().scene.add(msr.group);
    msr.pts = []; msr.list = [];
    renderMsr();
  }
  function msrMarker(p) {
    var m = new T.Mesh(new T.SphereGeometry(0.09, 12, 10), new T.MeshBasicMaterial({ color: 0xffd76a }));
    m.position.copy(p); m.position.y = 0.06;
    msr.group.add(m);
  }
  function labelSprite(text) {
    var cv = document.createElement('canvas'); cv.width = 256; cv.height = 96;
    var x = cv.getContext('2d');
    x.fillStyle = 'rgba(9,42,33,.94)'; x.fillRect(0, 0, 256, 96);
    x.strokeStyle = '#e3c766'; x.lineWidth = 6; x.strokeRect(3, 3, 250, 90);
    x.fillStyle = '#ffd76a'; x.font = '700 48px system-ui,Arial';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(text, 128, 52);
    var tex = new T.CanvasTexture(cv);
    if ('colorSpace' in tex && T.SRGBColorSpace) tex.colorSpace = T.SRGBColorSpace;
    var sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sp.scale.set(0.9, 0.34, 1);
    return sp;
  }
  function msrLine(a, b) {
    var g = new T.BufferGeometry().setFromPoints([
      new T.Vector3(a.x, 0.05, a.z), new T.Vector3(b.x, 0.05, b.z)
    ]);
    msr.group.add(new T.Line(g, new T.LineBasicMaterial({ color: 0xffd76a })));
    var mid = new T.Vector3().addVectors(a, b).multiplyScalar(0.5);
    var d = a.distanceTo(b);
    var sp = labelSprite(d.toFixed(2) + ' ' + t('common.meters'));
    sp.position.set(mid.x, 0.55, mid.z);
    msr.group.add(sp);
  }
  function msrPick(cx, cy) {
    var p = UI().floorPoint(cx, cy);
    if (!p) return true;
    msr.pts.push(p.clone());
    msrMarker(p);
    if (msr.pts.length === 2) {
      var a = msr.pts[0], b = msr.pts[1];
      msrLine(a, b);
      var d = a.distanceTo(b);
      msr.list.push({ d: d, a: a, b: b });
      msr.pts = [];
      renderMsr();
      badge(t('msr.result') + ': ' + d.toFixed(2) + ' ' + t('common.meters'));
    } else {
      badge(t('msr.second'));
    }
    return true;
  }
  function renderMsr() {
    var wrap = $('#msrList');
    if (!wrap) return;
    wrap.innerHTML = '';
    if (!msr.list.length) { wrap.innerHTML = '<div class="empty">' + t('msr.empty') + '</div>'; return; }
    msr.list.forEach(function (m, i) {
      var d = document.createElement('div');
      d.className = 'item';
      d.innerHTML = '<div class="n"><b>' + t('msr.result') + ' ' + (i + 1) + '</b><small>' +
        m.d.toFixed(2) + ' ' + t('common.meters') + '</small></div>';
      wrap.appendChild(d);
    });
  }
  function msrStart() {
    UI().closeSheet();
    setInside(false);
    tool = 'measure';
    msrReset();
    badge(t('msr.start'));
    UI().openSheet('sheetMeasure', true);
  }
  function msrDone() {
    tool = null; badge(null); UI().closeSheet();
  }

  /* ==================== قبل / بعد ==================== */
  var cmpPct = 50;
  function setCmp(pct) {
    cmpPct = Math.max(2, Math.min(98, pct));
    $('#cmpImg').style.clipPath = 'inset(0 0 0 ' + cmpPct + '%)';
    $('#cmpBar').style.insetInlineStart = cmpPct + '%';
  }
  function openCompare() {
    UI().closeSheet();
    badge(null);
    setInside(false);
    var cur = UI().getState();
    var def = {
      name: cur.name, wall: '#e4e7dc', floor: '#8a6a44', floorType: 'wood',
      wood: '#8a5a35', metal: '#3b3f42', light: 'day', lightI: 1, logo: null, layout: O.LAYOUT_DEF
    };
    O.setLogo(null, function () {
      O.apply(def); O.setLayout(def.layout); O.drawSign(def); UI().applyLight();
      var url = EX.shot(UI().renderer, UI().scene, UI().camera, 1024, 576, 'image/jpeg', 0.85);
      O.apply(cur); O.setLayout(cur.layout);
      O.setLogo(cur.logo, function () { O.drawSign(cur); });
      UI().applyLight(); UI().syncInputs(); UI().renderPlaced();
      $('#cmpImg').src = url;
      $('#cmp').classList.add('on');
      UI().lockCamera(true);
      setCmp(50);
    });
  }
  function closeCompare() {
    $('#cmp').classList.remove('on');
    UI().lockCamera(false);
  }

  /* ==================== جرّب المقاس ==================== */
  var humanOn = false, humanCm = 175;
  function showHuman() {
    humanOn = true;
    O.showHuman(true, humanCm, 1.9, 1.6);
    $('#sizeVal').textContent = humanCm + ' ' + t('common.cm');
  }
  function hideHuman() { humanOn = false; O.showHuman(false); }

  /* ==================== ٣٦٠ ==================== */
  var pano = { cv: null, yaw: 180, pitch: 0, drag: null, raf: null, last: 0 };
  function panoDraw() {
    var cv = $('#panoCanvas');
    var W = Math.max(320, window.innerWidth), H = Math.max(320, window.innerHeight);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    var x = cv.getContext('2d');
    if (!pano.cv) return;
    var PW = pano.cv.width, PH = pano.cv.height;
    var hDeg = 74, vDeg = 62;
    var sw = Math.max(8, PW * hDeg / 360);
    var sh = Math.max(8, PH * vDeg / 90);
    var sy = (PH - sh) / 2 - (pano.pitch || 0) / 90 * PH;
    sy = Math.max(0, Math.min(PH - sh, sy));
    var sx = ((pano.yaw % 360) + 360) % 360 / 360 * PW;
    x.clearRect(0, 0, W, H);
    if (sx + sw <= PW) {
      x.drawImage(pano.cv, sx, sy, sw, sh, 0, 0, W, H);
    } else {
      var w1 = PW - sx, r1 = w1 / sw;
      x.drawImage(pano.cv, sx, sy, w1, sh, 0, 0, W * r1, H);
      x.drawImage(pano.cv, 0, sy, sw - w1, sh, W * r1, 0, W * (1 - r1), H);
    }
  }
  function panoLoop(ts) {
    if (!$('#pano').classList.contains('on')) { pano.raf = null; return; }
    var dt = pano.last ? Math.min(0.05, (ts - pano.last) / 1000) : 0;
    pano.last = ts;
    if (pano.drag == null) pano.yaw += dt * 9;
    panoDraw();
    pano.raf = requestAnimationFrame(panoLoop);
  }
  function openPano() {
    UI().closeSheet();
    badge(null);
    setInside(false);
    UI().toast(t('pano.building'));
    setTimeout(function () {
      var cv = null, vis = [];
      try {
        if (O.refs.wallGroups) {
          O.refs.wallGroups.forEach(function (g) {
            g.meshes.forEach(function (m) { vis.push([m, m.visible]); m.visible = true; });
          });
        }
        cv = EX.panorama(UI().renderer, UI().scene, UI().camera, new T.Vector3(0, 1.62, 0.9), { views: 10, h: 512 });
      } catch (e) { cv = null; }
      vis.forEach(function (p) { p[0].visible = p[1]; });
      if (!cv) { UI().toast(t('pano.fail')); return; }
      pano.cv = cv; pano.yaw = 180; pano.pitch = 0; pano.drag = null;
      $('#pano').classList.add('on');
      tool = 'pano';
      UI().lockCamera(true);
      panoDraw();
      pano.last = 0;
      if (!pano.raf) pano.raf = requestAnimationFrame(panoLoop);
      UI().toast(t('pano.ready'));
    }, 50);
  }
  function closePano() {
    $('#pano').classList.remove('on');
    tool = null;
    UI().lockCamera(false);
    if (pano.raf) { cancelAnimationFrame(pano.raf); pano.raf = null; }
  }

  /* ==================== النماذج ==================== */
  function buildTemplates() {
    var wrap = $('#tplCards');
    if (!wrap) return;
    wrap.innerHTML = '';
    Object.keys(O.TEMPLATES).forEach(function (key) {
      var tpl = O.TEMPLATES[key];
      var b = document.createElement('button');
      b.className = 'card';
      var n = tpl.layout.length;
      b.innerHTML = '<b>' + t('tpl.' + key + '.name') + '</b><span>' + t('tpl.apply') +
        '</span><small>' + t('tpl.' + key + '.desc') + '</small>';
      b.onclick = function () { applyTemplate(key); };
      wrap.appendChild(b);
    });
  }
  function applyTemplate(key) {
    var tpl = O.TEMPLATES[key];
    if (!tpl) return;
    var st = UI().getState();
    st.layout = JSON.parse(JSON.stringify(tpl.layout));
    Object.keys(tpl.pal).forEach(function (k) { st[k] = tpl.pal[k]; });
    UI().setState(st, true);
    UI().closeSheet();
    UI().toast(t('tpl.applied') + ': ' + t('tpl.' + key + '.name'));
  }

  /* ==================== عرض السعر ==================== */
  function quoteData() {
    var st = UI().getState(), counts = {}, rows = [], sub = 0;
    st.layout.forEach(function (it) { counts[it.id] = (counts[it.id] || 0) + 1; });
    Object.keys(counts).forEach(function (id) {
      var p = O.P[id];
      if (!p) return;
      var q = counts[id], line = p.price * q;
      sub += line;
      rows.push({ name: UI().pname(p), q: q, price: p.price, line: line });
    });
    var withVat = $('#qVat') && $('#qVat').checked;
    var vat = withVat ? Math.round(sub * 0.15) : 0;
    return { rows: rows, sub: sub, vat: vat, total: sub + vat, withVat: withVat };
  }
  function renderQuote() {
    var q = quoteData(), box = $('#quoteBox');
    if (!box) return;
    if (!q.rows.length) { box.innerHTML = '<div class="empty">' + t('quote.empty') + '</div>'; return; }
    var html = '';
    q.rows.forEach(function (r) {
      html += '<div class="qrow"><span>' + r.name + ' × ' + r.q + '</span><b>' + fmt(r.line) + '</b></div>';
    });
    html += '<div class="qrow qtot"><span>' + t('quote.subtotal') + '</span><b>' + fmt(q.sub) + '</b></div>';
    if (q.withVat) html += '<div class="qrow"><span>' + t('quote.vatLine') + '</span><b>' + fmt(q.vat) + '</b></div>';
    html += '<div class="qrow qtot"><span>' + t('quote.total') + '</span><b>' + fmt(q.total) + ' ' + t('common.sar') + '</b></div>';
    box.innerHTML = html;
  }
  function quoteText() {
    var q = quoteData(), st = UI().getState();
    var nm = ($('#qClient') && $('#qClient').value || '').trim();
    var lines = [];
    lines.push(t('quote.head') + ' — ' + (st.name || ''));
    lines.push(t('quote.date') + ': ' + today());
    if (nm) lines.push(t('quote.client') + ': ' + nm);
    lines.push('');
    lines.push(t('quote.items') + ':');
    q.rows.forEach(function (r) {
      lines.push('• ' + r.name + ' × ' + r.q + ' = ' + fmt(r.line) + ' ' + t('common.sar'));
    });
    lines.push('');
    lines.push(t('quote.subtotal') + ': ' + fmt(q.sub) + ' ' + t('common.sar'));
    if (q.withVat) lines.push(t('quote.vatLine') + ': ' + fmt(q.vat) + ' ' + t('common.sar'));
    lines.push(t('quote.total') + ': ' + fmt(q.total) + ' ' + t('common.sar'));
    lines.push('');
    lines.push(t('quote.design') + ': ' + UI().buildLink(true));
    lines.push(t('quote.note'));
    return lines.join('\n');
  }

  /* ==================== QR ==================== */
  var qrLink = '';
  function openQr() {
    var link = UI().buildQRLink();
    var ok = EX.makeQR(link, $('#qrCanvas'), 640);
    if (!ok) { UI().toast(t('qr.tooLong')); return false; }
    qrLink = link;
    UI().openSheet('sheetQr');
    return true;
  }

  /* ==================== PDF ==================== */
  function pdfSnapshot() {
    setInside(false);
    var cam = UI().camera;
    cam.position.set(9.5, 6.2, 11.5);
    cam.lookAt(0, 1.2, 0);
    if (UI().updateWalls) UI().updateWalls();
    var url = EX.shot(UI().renderer, UI().scene, cam, 1280, 720, 'image/jpeg', 0.9);
    UI().orbitCam();
    return url;
  }
  function exportPdf() {
    UI().closeSheet();
    badge(null);
    var snap = pdfSnapshot();
    var img = new Image();
    img.onload = function () {
      try {
        var W = 1240, H = 1754;
        var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
        var x = cv.getContext('2d');
        var st = UI().getState(), q = quoteData();
        x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H);
        x.fillStyle = '#0b3d2e'; x.fillRect(0, 0, W, 200);
        x.fillStyle = '#e3c766'; x.fillRect(0, 200, W, 8);
        x.direction = 'rtl'; x.textAlign = 'right'; x.textBaseline = 'middle';
        x.fillStyle = '#ffd76a'; x.font = '800 60px system-ui,Arial';
        x.fillText(st.name || 'Office', W - 70, 82);
        x.fillStyle = '#cfe3d8'; x.font = '500 30px system-ui,Arial';
        x.fillText(t('quote.head') + ' · ' + today(), W - 70, 144);
        var clientName = ($('#qClient') && $('#qClient').value || '').trim();
        if (clientName) {
          x.textAlign = 'left'; x.fillStyle = '#cfe3d8'; x.font = '500 26px system-ui,Arial';
          x.fillText(clientName.slice(0, 34), 70, 144);
          x.textAlign = 'right';
        }
        var imgY = 250, imgH = 470;
        x.drawImage(img, 70, imgY, W - 140, imgH);
        var y = imgY + imgH + 56;
        x.fillStyle = '#0b3d2e'; x.font = '700 30px system-ui,Arial'; x.textAlign = 'right';
        x.fillText(t('cust.title'), W - 70, y);
        var sw = [st.wall, st.floor, st.wood, st.metal];
        sw.forEach(function (c, i) {
          x.fillStyle = c; x.fillRect(W - 110 - i * 88, y + 24, 68, 68);
          x.strokeStyle = '#cfd6cf'; x.lineWidth = 2; x.strokeRect(W - 110 - i * 88, y + 24, 68, 68);
        });
        x.fillStyle = '#43564c'; x.font = '500 22px system-ui,Arial';
        var ftLabel = { wood: 'cust.floorWood', tile: 'cust.floorTile', carpet: 'cust.floorCarpet' }[st.floorType] || 'cust.floorWood';
        var ltLabel = { day: 'cust.lightDay', warm: 'cust.lightWarm', evening: 'cust.lightEvening', night: 'cust.lightNight' }[st.light] || 'cust.lightDay';
        x.fillText(t(ftLabel) + ' · ' + t(ltLabel), W - 470, y + 58);
        y += 130;
        x.fillStyle = '#0b3d2e'; x.font = '700 32px system-ui,Arial';
        x.fillText(t('quote.items'), W - 70, y);
        y += 46;
        var rowH = q.rows.length > 8 ? 40 : 46;
        q.rows.forEach(function (r) {
          x.fillStyle = '#f3f6f1'; x.fillRect(70, y - rowH / 2 - 2, W - 140, rowH - 4);
          x.fillStyle = '#14231d'; x.font = '600 26px system-ui,Arial'; x.textAlign = 'right';
          x.fillText(r.name + ' × ' + r.q, W - 90, y);
          x.textAlign = 'left';
          x.fillText(fmt(r.line) + ' ' + t('common.sar'), 90, y);
          y += rowH;
        });
        x.textAlign = 'right';
        y += 26;
        x.fillStyle = '#14231d'; x.font = '600 26px system-ui,Arial';
        x.fillText(t('quote.subtotal') + ': ' + fmt(q.sub) + ' ' + t('common.sar'), W - 90, y); y += 40;
        if (q.withVat) { x.fillText(t('quote.vatLine') + ': ' + fmt(q.vat) + ' ' + t('common.sar'), W - 90, y); y += 40; }
        x.fillStyle = '#0b3d2e'; x.font = '800 36px system-ui,Arial';
        x.fillText(t('quote.total') + ': ' + fmt(q.total) + ' ' + t('common.sar'), W - 90, y + 8);
        var footY = Math.max(y + 70, H - 300);
        var qc = document.createElement('canvas');
        if (EX.makeQR(UI().buildQRLink(), qc, 420)) { x.drawImage(qc, 80, footY, 210, 210); }
        x.textAlign = 'right';
        x.fillStyle = '#0b3d2e'; x.font = '700 24px system-ui,Arial';
        x.fillText(t('quote.design'), W - 90, footY + 24);
        x.fillStyle = '#43564c'; x.font = '400 17px system-ui,Arial';
        var link = UI().buildQRLink();
        x.fillText(link.slice(0, 84), W - 90, footY + 62);
        x.fillText(link.slice(84, 168), W - 90, footY + 88);
        x.fillStyle = '#6b7a72'; x.font = '400 18px system-ui,Arial';
        x.fillText(t('quote.note'), W - 90, footY + 140);
        var bytes = EX.canvasToPdfBytes(cv);
        EX.download(new Blob([bytes], { type: 'application/pdf' }), 'office3d-quote.pdf');
        UI().toast(t('toast.pdfDone'));
      } catch (e) {
        UI().toast(t('toast.pdfFail'));
      }
    };
    img.onerror = function () { UI().toast(t('toast.pdfFail')); };
    img.src = snap;
  }

  /* ==================== GLB ==================== */
  function exportGlb() {
    UI().closeSheet();
    try {
      var people = (O.refs.people || []).map(function (p) { return p.mesh; });
      people.forEach(function (m) { if (m.parent) m.parent.remove(m); });
      var bytes = EX.exportGLB(O.refs.root);
      people.forEach(function (m) { O.refs.root.add(m); });
      EX.download(new Blob([bytes], { type: 'model/gltf-binary' }), 'office3d.glb');
      UI().toast(t('toast.glbDone'));
      return true;
    } catch (e) {
      UI().toast(t('toast.glbFail'));
      return false;
    }
  }

  /* ==================== المعرض ==================== */
  var GKEY = 'office3d_gallery_v1';
  var gallery = [];
  try { gallery = JSON.parse(localStorage.getItem(GKEY) || '[]') || []; } catch (e) { gallery = []; }
  function saveGallery() {
    try { localStorage.setItem(GKEY, JSON.stringify(gallery.slice(0, 8))); } catch (e) {}
  }
  function captureAt(pos, look) {
    setInside(false);
    var cam = UI().camera;
    cam.position.set(pos[0], pos[1], pos[2]);
    cam.lookAt(look[0], look[1], look[2]);
    var url = EX.shot(UI().renderer, UI().scene, cam, 1024, 576, 'image/jpeg', 0.78);
    UI().orbitCam();
    return url;
  }
  var VIEWS = [
    { p: [9.5, 6.2, 11.5], l: [0, 1.2, 0] },
    { p: [-9.5, 5.6, 11.0], l: [0, 1.1, 0] },
    { p: [0, 1.7, 4.6], l: [0, 1.3, -4] },
    { p: [0, 13.5, 6.5], l: [0, 0.4, -0.5] }
  ];
  function shootAll() {
    VIEWS.forEach(function (v) {
      try { gallery.unshift({ src: captureAt(v.p, v.l), at: Date.now() }); } catch (e) {}
    });
    gallery = gallery.slice(0, 8);
    saveGallery(); renderGallery();
    UI().toast(t('gal.shotDone'));
  }
  function shootCurrent() {
    var cam = UI().camera;
    try { gallery.unshift({ src: EX.shot(UI().renderer, UI().scene, cam, 1024, 576, 'image/jpeg', 0.78), at: Date.now() }); } catch (e) {}
    gallery = gallery.slice(0, 8);
    saveGallery(); renderGallery();
    UI().toast(t('gal.took'));
  }
  function renderGallery() {
    var wrap = $('#gallery');
    if (!wrap) return;
    wrap.innerHTML = '';
    if (!gallery.length) { wrap.innerHTML = '<div class="empty">' + t('gal.empty') + '</div>'; return; }
    gallery.forEach(function (g, i) {
      var d = document.createElement('div');
      d.className = 'shot';
      var im = document.createElement('img');
      im.src = g.src; im.alt = '';
      im.onclick = function () { openLb(g.src); };
      var del = document.createElement('button');
      del.className = 'del'; del.textContent = '✕';
      del.onclick = function (e) { e.stopPropagation(); gallery.splice(i, 1); saveGallery(); renderGallery(); };
      d.appendChild(im); d.appendChild(del);
      wrap.appendChild(d);
    });
  }
  function openLb(src) {
    $('#lbImg').src = src;
    var a = $('#lbDl');
    a.href = src;
    a.setAttribute('download', 'office3d-' + Date.now() + '.jpg');
    $('#lb').classList.add('on');
  }

  /* ==================== ربط الأزرار ==================== */
  function wire() {
    $('#tTour').onclick = tourStart;
    $('#tourExit').onclick = tourExit;
    $('#tourNext').onclick = function () { tourGo(tour.i + 1, false); };
    $('#tourPrev').onclick = function () { tourGo(tour.i - 1, false); };
    $('#tourPause').onclick = function () {
      tour.paused = !tour.paused;
      $('#tourPause').textContent = tour.paused ? t('tour.play') : t('tour.pause');
    };

    $('#tGallery').onclick = function () {
      UI().closeSheet();
      if (!gallery.length) { try { shootAll(); } catch (e) {} }
      renderGallery();
      UI().openSheet('sheetGallery');
    };
    $('#galShot').onclick = shootCurrent;
    $('#lbExit').onclick = function () { $('#lb').classList.remove('on'); };

    $('#tMeasure').onclick = msrStart;
    $('#msrClear').onclick = function () { msrReset(); badge(t('msr.start')); };
    $('#msrDone').onclick = msrDone;

    $('#tCompare').onclick = openCompare;
    $('#cmpExit').onclick = closeCompare;
    (function () {
      var el = $('#cmp'), dragging = false;
      function pos(e) {
        var r = el.getBoundingClientRect();
        var pct = ((e.clientX - r.left) / r.width) * 100;
        setCmp(pct);
      }
      el.addEventListener('pointerdown', function (e) { dragging = true; pos(e); });
      el.addEventListener('pointermove', function (e) { if (dragging) pos(e); });
      el.addEventListener('pointerup', function () { dragging = false; });
      el.addEventListener('pointercancel', function () { dragging = false; });
    })();

    $('#tSize').onclick = function () {
      UI().closeSheet();
      badge(null);
      setInside(false);
      $('#sizeRange').value = humanCm;
      $('#sizeVal').textContent = humanCm + ' ' + t('common.cm');
      UI().openSheet('sheetSize');
    };
    $('#sizeRange').oninput = function (e) {
      humanCm = Number(e.target.value);
      $('#sizeVal').textContent = humanCm + ' ' + t('common.cm');
      if (humanOn) showHuman();
    };
    $('#sizeShow').onclick = function () { showHuman(); UI().closeSheet(); UI().toast(t('size.shown')); };
    $('#sizeHide').onclick = function () { hideHuman(); UI().closeSheet(); };

    $('#tPano').onclick = openPano;
    $('#panoExit').onclick = closePano;
    $('#panoDl').onclick = function () {
      if (!pano.cv) return;
      EX.download(pano.cv.toDataURL('image/jpeg', 0.88), 'office3d-360.jpg');
    };
    $('#panoLink').onclick = function () {
      var l = UI().buildLink(true) + '&v=360';
      UI().copy(l);
      UI().toast(t('pano.linkCopied'));
    };
    (function () {
      var cv = $('#panoCanvas');
      var dragY = null;
      cv.addEventListener('pointerdown', function (e) { pano.drag = e.clientX; dragY = e.clientY; try { cv.setPointerCapture(e.pointerId); } catch (err) {} });
      cv.addEventListener('pointermove', function (e) {
        if (pano.drag == null) return;
        pano.yaw -= (e.clientX - pano.drag) * 0.28;
        if (dragY != null) { pano.pitch = Math.max(-18, Math.min(18, (pano.pitch || 0) + (e.clientY - dragY) * 0.12)); dragY = e.clientY; }
        pano.drag = e.clientX;
        panoDraw();
      });
      cv.addEventListener('pointerup', function () { pano.drag = null; });
      cv.addEventListener('pointercancel', function () { pano.drag = null; });
    })();

    $('#tTemplates').onclick = function () { UI().closeSheet(); buildTemplates(); UI().openSheet('sheetTpl'); };

    $('#tQuote').onclick = function () { UI().closeSheet(); renderQuote(); UI().openSheet('sheetQuote'); };
    $('#qVat').onchange = renderQuote;
    $('#qCopy').onclick = function () { UI().copy(quoteText()); UI().toast(t('quote.copied')); };
    $('#qWa').onclick = function () {
      var txt = quoteText();
      if (navigator.share) { navigator.share({ title: 'Quote', text: txt }).catch(function () {}); return; }
      window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank');
    };

    $('#tQr').onclick = function () { UI().closeSheet(); openQr(); };
    $('#qrFromShare').onclick = function () { UI().closeSheet(); openQr(); };
    $('#qrDl').onclick = function () {
      EX.download($('#qrCanvas').toDataURL('image/png'), 'office3d-qr.png');
    };
    $('#qrCopy').onclick = function () { UI().copy(qrLink || UI().buildQRLink()); };

    $('#tPdf').onclick = exportPdf;
    $('#tGlb').onclick = exportGlb;
    $('#tProducts').onclick = function () { UI().closeSheet(); UI().buildCards(); UI().openSheet('sheetList'); };
    $('#arGlb').onclick = exportGlb;

    var cv2 = $('#c');
    cv2.addEventListener('click', function () { /* noop */ });
  }

  /* ==================== hooks ==================== */
  window.__EXT = {
    tick: function (dt) {
      if (tool !== 'tour') return false;
      var cam = UI().camera;
      if (tour.phase === 'move') {
        tour.tt += dt / 1.7;
        var k = tour.tt >= 1 ? 1 : (tour.tt < 0.5 ? 2 * tour.tt * tour.tt : 1 - Math.pow(-2 * tour.tt + 2, 2) / 2);
        var p = tour.from.p.clone().lerp(tour.to.p, k);
        var l = tour.from.l.clone().lerp(tour.to.l, k);
        cam.position.copy(p);
        cam.lookAt(l);
        if (tour.tt >= 1) { tour.phase = 'hold'; tour.tt = 0; }
      } else {
        if (!tour.paused) tour.tt += dt;
        if (tour.tt > 4.6) {
          if (tour.i < TOUR.length - 1) tourGo(tour.i + 1, false);
          else { tourGo(0, false); }
        }
      }
      if (UI().updateWalls) UI().updateWalls();
      return true;
    },
    pick: function (cx, cy) {
      if (tool === 'measure') return msrPick(cx, cy);
      if (UI().getMode() === 'place') {
        var p = UI().floorPoint(cx, cy);
        if (p) {
          var uid = UI().placeUid;
          var st = UI().getState();
          st.layout.forEach(function (it) {
            if (it.uid === uid) {
              it.x = Math.max(-7.4, Math.min(7.4, p.x));
              it.z = Math.max(-5.4, Math.min(5.4, p.z));
            }
          });
          UI().clearPlace();
          UI().setState({ layout: st.layout }, true);
          UI().setModeRaw('orbit');
          UI().toast(t('prod.moved'));
        }
        return true;
      }
      return false;
    }
  };

  window.__TOOLS = {
    onLang: function () {
      renderGallery(); renderMsr(); renderQuote(); buildTemplates();
      if ($('#tour').classList.contains('on')) tourCaption();
      if (tool === 'measure') badge(t('msr.result'));
    },
    openPano: openPano, openQr: openQr, exportGlb: exportGlb, exportPdf: exportPdf,
    shootAll: shootAll
  };

  function init() {
    wire();
    renderGallery();
    renderMsr();
    if (/[#&]v=360/.test(location.hash || '')) setTimeout(openPano, 1400);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
