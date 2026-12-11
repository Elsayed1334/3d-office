/* مكتب ٣D — الواقع المعزز: WebXR لو مدعوم، وكاميرا تقديرية لو مش مدعوم */
(function () {
  'use strict';
  var T = window.THREE, O = window.OFFICE;
  var $ = function (s) { return document.querySelector(s); };

  var arScene = null, arCam = null, arRoot = null, reticle = null;
  var mode = null;          // 'xr' | 'camera'
  var productId = null;
  var hitSource = null, session = null, videoStream = null;
  var spin = { y: 0, drag: null };
  var xrOK = false;
  if (navigator.xr && navigator.xr.isSessionSupported) {
    navigator.xr.isSessionSupported('immersive-ar').then(function (v) { xrOK = !!v; }, function () { xrOK = false; });
  }
  var renderer = function () { return window.__3d && window.__3d.renderer; };
  var mainScene = function () { return window.__3d && window.__3d.scene; };

  function buildAR(id) {
    var R = renderer();
    if (!arScene) {
      arScene = new T.Scene();
      arCam = new T.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.01, 80);
      arScene.add(new T.HemisphereLight(0xffffff, 0x555555, 1.15));
      var d = new T.DirectionalLight(0xffffff, 1.1); d.position.set(2, 5, 3); arScene.add(d);
      reticle = new T.Mesh(new T.RingGeometry(0.09, 0.115, 40),
        new T.MeshBasicMaterial({ color: 0xffd76a, transparent: true, opacity: 0.9, side: T.DoubleSide }));
      reticle.rotation.x = -Math.PI / 2;
      reticle.matrixAutoUpdate = false;
      reticle.visible = false;
    }
    if (arRoot) { arScene.remove(arRoot); arRoot = null; }
    productId = id || null;
    if (id) {
      arRoot = O.make(id);
      arRoot.scale.setScalar(1);
    } else {
      arRoot = O.refs.root.clone(true);
      arRoot.scale.setScalar(0.062);
      arRoot.traverse(function (o) {
        if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; }
        if (o.name === 'ground' || o.name === 'plinth') o.visible = false;
      });
    }
    arRoot.position.set(0, 0, 0);
    arRoot.rotation.set(0, 0, 0);
    arScene.add(arRoot);
    arScene.add(reticle);
    return arRoot;
  }

  function showARUI(tip, withScale) {
    $('#arui').classList.add('on');
    document.body.classList.add('arin');
    $('#arTip').textContent = tip;
    $('#arScale').classList.toggle('on', !!withScale);
    document.body.style.overflow = 'hidden';
  }
  function hideARUI() {
    $('#arui').classList.remove('on');
    document.body.classList.remove('arin');
    $('#arScale').classList.remove('on');
    $('#cam').style.display = 'none';
    if (reticle) reticle.visible = false;
  }

  function restore() {
    var R = renderer();
    mode = null;
    hideARUI();
    if (videoStream) { videoStream.getTracks().forEach(function (t) { t.stop(); }); videoStream = null; }
    var v = $('#cam'); v.srcObject = null; v.pause();
    if (R) { R.setClearColor(0x04140f, 1); R.xr.enabled = false; }
    var s = mainScene(); if (s) { s.background = new T.Color(0x0d3a2c); }
  }

  function xrSupported() { return !!(xrOK && navigator.xr && navigator.xr.requestSession); }

  /* ---------------- فتح ---------------- */
  function open(id) {
    var sub = $('#arSub'), hint = $('#arHint');
    var xrOK = xrSupported();
    sub.textContent = xrOK
      ? 'جهازك بيدعم الواقع المعزز. هتفتح الكاميرا، وحرّك الموبايل لحد ما تلاقي الأرض، وبعدين دوس عشان تحط ' + (id ? 'القطعة' : 'المكتب') + ' في مكانك بالحجم الحقيقي.'
      : 'المتصفح ده مش بيدعم الواقع المعزز الحقيقي (WebXR). الواقع المعزز بيشتغل على أندرويد بـChrome مع ARCore. تقدر تجرّب عرض تقديري على الكاميرا، أو تفتح اللينك على موبايل أندرويد.';
    hint.textContent = xrOK
      ? 'المكتب بيتحط على الأرض بالحجم الحقيقي (مصغّر ١٦ مرة عشان يدخل في الغرفة).'
      : 'العرض التقديري بيحط الشكل على صورة الكاميرا بس من غير تثبيت على الأرض — للتوضيح بس.';
    $('#arStart').textContent = xrOK ? '📱 ابدأ AR' : '📷 جرّب على الكاميرا (تقديري)';
    $('#arStart').onclick = function () {
      if (xrOK) startXR(id); else startCamera(id);
    };
    window.__ui.openSheet('sheetAR');
  }

  /* ---------------- WebXR ---------------- */
  async function startXR(id) {
    var R = renderer();
    try {
      window.__ui.closeSheet();
      session = await navigator.xr.requestSession('immersive-ar', {
        requiredFeatures: ['hit-test'],
        optionalFeatures: ['dom-overlay', 'local-floor'],
        domOverlay: { root: document.body }
      });
      buildAR(id);
      var s = mainScene(); if (s) s.background = null;
      R.xr.enabled = true;
      R.xr.setReferenceSpaceType('local');
      R.setClearColor(0x000000, 0);
      await R.xr.setSession(session);

      var viewer = await session.requestReferenceSpace('viewer');
      hitSource = await session.requestHitTestSource({ space: viewer });
      session.addEventListener('select', placeModel);
      session.addEventListener('end', function () {
        hitSource = null; session = null; restore();
      });
      mode = 'xr';
      showARUI('حرّك الموبايل لحد ما تظهر الدايرة على الأرض، وبعدين دوس عشان تحط ' + (id ? 'القطعة' : 'المكتب') + '.', false);
    } catch (e) {
      session = null;
      restore();
      window.__ui.toast('الـAR مشتغلش على الجهاز ده — جرّب الكاميرا التقديرية');
      var sheet = $('#sheetAR');
      $('#arSub').textContent = 'المتصفح رفض تشغيل الواقع المعزز (' + (e && e.name ? e.name : 'خطأ') + '). جرّب العرض التقديري على الكاميرا.';
      $('#arStart').textContent = '📷 جرّب على الكاميرا (تقديري)';
      $('#arStart').onclick = function () { startCamera(id); };
      window.__ui.openSheet('sheetAR');
    }
  }

  function placeModel() {
    if (!reticle || !reticle.visible || !arRoot) return;
    var p = new T.Vector3().setFromMatrixPosition(reticle.matrix);
    arRoot.position.copy(p);
    var e = new T.Euler().setFromRotationMatrix(reticle.matrix, 'YXZ');
    arRoot.rotation.set(0, e.y, 0);
    window.__ui.toast('اتحط في مكانه ✓');
  }

  /* ---------------- كاميرا تقديرية ---------------- */
  async function startCamera(id) {
    try {
      window.__ui.closeSheet();
      var v = $('#cam');
      videoStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } }, audio: false
      });
      v.srcObject = videoStream;
      v.style.display = 'block';
      await v.play();
      buildAR(id);
      var R = renderer();
      var s = mainScene(); if (s) s.background = null;
      R.setClearColor(0x000000, 0);
      mode = 'camera';
      arCam.aspect = window.innerWidth / window.innerHeight;
      arCam.updateProjectionMatrix();
      var base = id ? 0.9 : 0.062;
      arRoot.scale.setScalar(base);
      $('#arRange').value = 7;
      showARUI('اسحب بإيدك عشان تلف ' + (id ? 'القطعة' : 'المكتب') + ' · حرّك الشريط عشان تكبّر وتصغّر', true);
    } catch (e) {
      restore();
      window.__ui.toast('مش قادر أفتح الكاميرا — لازم تسمح للموقع بالكاميرا');
    }
  }

  $('#arRange').addEventListener('input', function (e) {
    if (!arRoot) return;
    var base = productId ? 0.9 : 0.062;
    arRoot.scale.setScalar(base * (Number(e.target.value) / 7));
  });
  $('#arExit').addEventListener('click', function () {
    if (mode === 'xr' && session) { session.end(); return; }
    restore();
  });

  // لف الموديل بالإيد في وضع الكاميرا
  var cv = $('#c');
  cv.addEventListener('pointerdown', function (e) { if (mode === 'camera') spin.drag = e.clientX; });
  cv.addEventListener('pointermove', function (e) {
    if (mode !== 'camera' || spin.drag == null || !arRoot) return;
    arRoot.rotation.y += (e.clientX - spin.drag) * 0.01;
    spin.drag = e.clientX;
  });
  cv.addEventListener('pointerup', function () { spin.drag = null; });
  cv.addEventListener('pointercancel', function () { spin.drag = null; });

  /* ---------------- الحلقة ---------------- */
  window.AR_TICK = function (dt) {
    var R = renderer();
    if (mode === 'xr') {
      var frame = R.xr.getFrame();
      var ref = R.xr.getReferenceSpace();
      if (frame && hitSource) {
        var res = frame.getHitTestResults(hitSource);
        if (res.length) {
          var pose = res[0].getPose(ref);
          if (pose) { reticle.visible = true; reticle.matrix.fromArray(pose.transform.matrix); }
        } else reticle.visible = false;
      }
      R.render(arScene, arCam);
    } else if (mode === 'camera') {
      if (arCam.aspect !== window.innerWidth / window.innerHeight) {
        arCam.aspect = window.innerWidth / window.innerHeight;
        arCam.updateProjectionMatrix();
      }
      var d = productId ? 1.6 : 2.9;
      arCam.position.set(0, productId ? 0.9 : 1.5, d);
      arCam.lookAt(0, productId ? 0.5 : 0.35, 0);
      R.render(arScene, arCam);
    }
  };

  window.AR = { open: open, restore: restore, isOpen: function () { return !!mode; } };
})();
