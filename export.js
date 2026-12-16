/* مكتب ٣D — التصدير: GLB، PDF، بانوراما ٣٦٠، QR، تصوير الزوايا */
(function (global) {
  'use strict';
  var T = global.THREE;

  function download(blob, name) {
    var a = document.createElement('a');
    var url = (blob instanceof Blob) ? URL.createObjectURL(blob) : blob;
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { document.body.removeChild(a); if (blob instanceof Blob) URL.revokeObjectURL(url); }, 1500);
  }

  function dataURLToBytes(durl) {
    var b64 = String(durl).split(',')[1] || '';
    var bin = atob(b64), n = bin.length, u8 = new Uint8Array(n);
    for (var i = 0; i < n; i++) u8[i] = bin.charCodeAt(i);
    return u8;
  }

  /* ==================== GLB ==================== */
  function avgColor(mat) {
    var c = new T.Color(0xffffff);
    if (mat && mat.color) c.copy(mat.color);
    var map = mat && mat.map;
    if (map && map.image) {
      try {
        var cv = document.createElement('canvas'); cv.width = cv.height = 1;
        var x = cv.getContext('2d');
        x.drawImage(map.image, 0, 0, 1, 1);
        var d = x.getImageData(0, 0, 1, 1).data;
        c.setRGB(d[0] / 255, d[1] / 255, d[2] / 255);
      } catch (e) {}
    }
    return c;
  }

  function exportGLB(root) {
    var byMat = {}, order = [];
    var v = new T.Vector3(), nm = new T.Matrix3();
    root.updateMatrixWorld(true);

    root.traverse(function (o) {
      if (!o.isMesh || !o.visible || o.isSprite) return;
      var g = o.geometry;
      if (!g || !g.attributes || !g.attributes.position) return;
      var mat = Array.isArray(o.material) ? o.material[0] : o.material;
      if (!mat) return;
      var key = mat.uuid;
      if (!byMat[key]) { byMat[key] = { mat: mat, pos: [], nrm: [], idx: [], count: 0, min: [1e9, 1e9, 1e9], max: [-1e9, -1e9, -1e9] }; order.push(key); }
      var b = byMat[key];
      var p = g.attributes.position, nAttr = g.attributes.normal;
      nm.getNormalMatrix(o.matrixWorld);
      var base = b.count;
      for (var i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
        b.pos.push(v.x, v.y, v.z);
        b.min[0] = Math.min(b.min[0], v.x); b.min[1] = Math.min(b.min[1], v.y); b.min[2] = Math.min(b.min[2], v.z);
        b.max[0] = Math.max(b.max[0], v.x); b.max[1] = Math.max(b.max[1], v.y); b.max[2] = Math.max(b.max[2], v.z);
        if (nAttr) { v.fromBufferAttribute(nAttr, i).applyMatrix3(nm).normalize(); b.nrm.push(v.x, v.y, v.z); }
        else b.nrm.push(0, 1, 0);
      }
      var idx = g.index;
      if (idx) { for (var k = 0; k < idx.count; k++) b.idx.push(base + idx.getX(k)); }
      else { for (var j = 0; j < p.count; j++) b.idx.push(base + j); }
      b.count += p.count;
    });

    var gltf = {
      asset: { version: '2.0', generator: 'office3d' },
      scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, name: 'Office' }],
      meshes: [{ primitives: [] }], materials: [], accessors: [], bufferViews: [], buffers: []
    };
    var bin = [], binLen = 0;
    function pushView(u8, target) {
      while (binLen % 4) { bin.push(0); binLen++; }
      var off = binLen;
      for (var i = 0; i < u8.length; i++) bin.push(u8[i]);
      binLen += u8.length;
      gltf.bufferViews.push({ buffer: 0, byteOffset: off, byteLength: u8.length, target: target });
      return gltf.bufferViews.length - 1;
    }

    order.forEach(function (key) {
      var b = byMat[key], m = b.mat;
      var posArr = new Float32Array(b.pos), nrmArr = new Float32Array(b.nrm);
      var idxArr = (b.count > 65535) ? new Uint32Array(b.idx) : new Uint16Array(b.idx);
      var vPos = pushView(new Uint8Array(posArr.buffer), 34962);
      var vNrm = pushView(new Uint8Array(nrmArr.buffer), 34962);
      var vIdx = pushView(new Uint8Array(idxArr.buffer), 34963);
      gltf.accessors.push({ bufferView: vPos, componentType: 5126, count: b.count, type: 'VEC3', min: b.min, max: b.max });
      var aPos = gltf.accessors.length - 1;
      gltf.accessors.push({ bufferView: vNrm, componentType: 5126, count: b.count, type: 'VEC3' });
      var aNrm = gltf.accessors.length - 1;
      gltf.accessors.push({ bufferView: vIdx, componentType: (idxArr instanceof Uint32Array) ? 5125 : 5123, count: b.idx.length, type: 'SCALAR' });
      var aIdx = gltf.accessors.length - 1;

      var col = avgColor(m).clone().convertSRGBToLinear();
      var material = {
        name: (m.name || 'mat'),
        pbrMetallicRoughness: {
          baseColorFactor: [+col.r.toFixed(4), +col.g.toFixed(4), +col.b.toFixed(4), m.transparent ? +m.opacity : 1],
          metallicFactor: 0.05, roughnessFactor: 0.82
        },
        doubleSided: true
      };
      if (m.transparent && m.opacity < 1) { material.alphaMode = 'BLEND'; }
      gltf.materials.push(material);
      gltf.meshes[0].primitives.push({
        attributes: { POSITION: aPos, NORMAL: aNrm },
        indices: aIdx, material: gltf.materials.length - 1, mode: 4
      });
    });

    gltf.buffers.push({ byteLength: binLen });

    var jsonStr = JSON.stringify(gltf);
    while (jsonStr.length % 4) jsonStr += ' ';
    var enc = new TextEncoder();
    var jsonBytes = enc.encode(jsonStr);
    var total = 12 + 8 + jsonBytes.length + 8 + binLen;
    var out = new Uint8Array(total);
    var dv = new DataView(out.buffer);
    dv.setUint32(0, 0x46546C67, true); // glTF
    dv.setUint32(4, 2, true);
    dv.setUint32(8, total, true);
    dv.setUint32(12, jsonBytes.length, true);
    dv.setUint32(16, 0x4E4F534A, true); // JSON
    out.set(jsonBytes, 20);
    var p2 = 20 + jsonBytes.length;
    dv.setUint32(p2, binLen, true);
    dv.setUint32(p2 + 4, 0x004E4942, true); // BIN
    out.set(new Uint8Array(bin), p2 + 8);
    return out;
  }

  /* ==================== PDF ==================== */
  function buildPdf(jpegBytes, pw, ph) {
    var enc = new TextEncoder();
    var chunks = [], size = 0, offsets = {};
    function add(u8) { chunks.push(u8); size += u8.length; }
    function addS(s) { add(enc.encode(s)); }
    function objStart(n) { offsets[n] = size; addS(n + ' 0 obj\n'); }
    function objEnd() { addS('endobj\n'); }

    addS('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

    objStart(1); addS('<< /Type /Catalog /Pages 2 0 R >>\n'); objEnd();
    objStart(2); addS('<< /Type /Pages /Kids [3 0 R] /Count 1 >>\n'); objEnd();
    objStart(3);
    addS('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pw + ' ' + ph + '] ' +
      '/Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\n');
    objEnd();
    objStart(4);
    addS('<< /Type /XObject /Subtype /Image /Width ' + pw + ' /Height ' + ph +
      ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpegBytes.length + ' >>\nstream\n');
    add(jpegBytes);
    addS('\nendstream\n'); objEnd();
    var content = 'q ' + pw + ' 0 0 ' + ph + ' 0 0 cm /Im0 Do Q';
    objStart(5);
    addS('<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream\n');
    objEnd();

    var xrefAt = size;
    var x = 'xref\n0 6\n0000000000 65535 f \n';
    for (var i = 1; i <= 5; i++) {
      var o = String(offsets[i]);
      while (o.length < 10) o = '0' + o;
      x += o + ' 00000 n \n';
    }
    x += 'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xrefAt + '\n%%EOF\n';
    addS(x);

    var out = new Uint8Array(size), at = 0;
    for (var c = 0; c < chunks.length; c++) { out.set(chunks[c], at); at += chunks[c].length; }
    return out;
  }

  function canvasToPdfBytes(canvas) {
    var w = canvas.width, h = canvas.height;
    var jpeg = dataURLToBytes(canvas.toDataURL('image/jpeg', 0.86));
    // A4 portrait in points, image drawn to fill the page
    return buildPdf(jpeg, w, h);
  }

  /* ==================== بانوراما ٣٦٠ (شرايط رأسية متجاورة) ==================== */
  function panorama(renderer, scene, cam, pos, opt) {
    opt = opt || {};
    var N = opt.views || 10, H = opt.h || 480, vfov = 90;
    var hfov = 360 / N;
    var W = Math.round(H * Math.tan(hfov / 2 * Math.PI / 180) / Math.tan(vfov / 2 * Math.PI / 180));
    W = Math.max(48, W);
    var oldW = renderer.domElement.width, oldH = renderer.domElement.height;
    var oldFov = cam.fov, oldAsp = cam.aspect;
    var oldPos = cam.position.clone(), oldQ = cam.quaternion.clone();
    var strip = document.createElement('canvas');
    strip.width = W * N; strip.height = H;
    var sx = strip.getContext('2d');
    renderer.setSize(W, H, false);
    cam.fov = vfov; cam.aspect = W / H; cam.updateProjectionMatrix();
    for (var i = 0; i < N; i++) {
      var yaw = (i * hfov) * Math.PI / 180;
      cam.position.copy(pos);
      cam.lookAt(pos.x + Math.sin(yaw), pos.y, pos.z + Math.cos(yaw));
      renderer.render(scene, cam);
      try { sx.drawImage(renderer.domElement, i * W, 0); } catch (e) {}
    }
    cam.fov = oldFov; cam.aspect = oldAsp; cam.updateProjectionMatrix();
    cam.position.copy(oldPos); cam.quaternion.copy(oldQ);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.render(scene, cam);
    return strip;
  }

  /* ==================== QR ==================== */
  function makeQR(text, canvas, px) {
    if (typeof global.qrcode !== 'function') return false;
    var qr;
    try { qr = global.qrcode(0, 'M'); qr.addData(text); qr.make(); }
    catch (e) { return false; }
    var n = qr.getModuleCount();
    var quiet = 4;
    var total = n + quiet * 2;
    var size = px || 640;
    canvas.width = size; canvas.height = size;
    var x = canvas.getContext('2d');
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, size, size);
    x.fillStyle = '#04140f';
    var cell = size / total;
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (qr.isDark(r, c)) {
          x.fillRect(Math.round((c + quiet) * cell), Math.round((r + quiet) * cell),
            Math.ceil(cell), Math.ceil(cell));
        }
      }
    }
    return true;
  }

  /* ==================== تصوير ==================== */
  function shot(renderer, scene, camera, w, h, type, q) {
    var W = renderer.domElement.width, H = renderer.domElement.height;
    var setSize = false;
    if (w && h && (w !== W || h !== H)) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      setSize = true;
    }
    renderer.render(scene, camera);
    var url = renderer.domElement.toDataURL(type || 'image/jpeg', q == null ? 0.82 : q);
    if (setSize) {
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    }
    return url;
  }

  global.EXPORT = {
    download: download, exportGLB: exportGLB, canvasToPdfBytes: canvasToPdfBytes, buildPdf: buildPdf,
    panorama: panorama, makeQR: makeQR, shot: shot, dataURLToBytes: dataURLToBytes
  };
})(window);
