/* مكتب ٣D — بناء المشهد والمنتجات. يعتمد على three.min.js */
(function (global) {
  'use strict';
  var T = global.THREE;

  /* ---------------- بيانات المنتجات (أسعار ومقاسات توضيحية) ---------------- */
  var PRODUCTS = [
    { id: 'desk', name: 'مكتب تنفيذي', cat: 'مكاتب', price: 2450, size: '١٨٠ × ٩٠ × ٧٥ سم', mat: 'خشب MDF + قشرة',
      name_en: 'Executive desk', cat_en: 'Desks', size_en: '180 × 90 × 75 cm', mat_en: 'MDF + veneer',
      desc: 'مكتب بستة أرجل معدنية، فيه فتحة كابلات وسطح مقاوم للخدش. مناسب لغرفة إدارية أو محطة عمل.',
      desc_en: 'Six metal legs, a cable port and a scratch-resistant top. Fits an executive room or a workstation.' },
    { id: 'chair', name: 'كرسي مكتب شبكي', cat: 'كراسي', price: 890, size: '٦٤ × ٦٤ × ١١٥ سم', mat: 'شبك + بلاستيك',
      name_en: 'Mesh office chair', cat_en: 'Chairs', size_en: '64 × 64 × 115 cm', mat_en: 'Mesh + plastic',
      desc: 'ظهر شبكي، مسند رأس، وارتفاع قابل للتعديل. متحمّل لجلوس طويل.',
      desc_en: 'Mesh back, headrest and adjustable height. Built for long sitting.' },
    { id: 'meet', name: 'طاولة اجتماعات', cat: 'اجتماعات', price: 3900, size: '٢٤٠ × ١١٠ × ٧٥ سم', mat: 'خشب + حديد',
      name_en: 'Meeting table', cat_en: 'Meeting', size_en: '240 × 110 × 75 cm', mat_en: 'Wood + steel',
      desc: 'تسع ٨ كراسي، بقاعدة حديد ثابتة وفتحة كابلات في النص.',
      desc_en: 'Seats eight, with a fixed steel base and a central cable port.' },
    { id: 'cab', name: 'خزانة ملفات', cat: 'تخزين', price: 1250, size: '٩٠ × ٤٥ × ١٨٠ سم', mat: 'معدن مطلي',
      name_en: 'File cabinet', cat_en: 'Storage', size_en: '90 × 45 × 180 cm', mat_en: 'Coated steel',
      desc: 'أربع أدراج بقفل مركزي، وعجلات مخفية. بتتفتح من الجنب.',
      desc_en: 'Four drawers with a central lock and hidden castors. Opens from the side.' },
    { id: 'sofa', name: 'كنبة استقبال', cat: 'استقبال', price: 2100, size: '٢١٠ × ٨٥ × ٨٠ سم', mat: 'قماش + خشب',
      name_en: 'Reception sofa', cat_en: 'Reception', size_en: '210 × 85 × 80 cm', mat_en: 'Fabric + wood',
      desc: 'ثلاث مقاعد بقماش مقاوم للبقع، مع قاعدة خشب طبيعي.',
      desc_en: 'Three seats in stain-resistant fabric on a solid wood base.' },
    { id: 'recep', name: 'كونتر استقبال', cat: 'استقبال', price: 3200, size: '١٨٠ × ٧٠ × ١١٠ سم', mat: 'خشب + كوريان',
      name_en: 'Reception counter', cat_en: 'Reception', size_en: '180 × 70 × 110 cm', mat_en: 'Wood + Corian',
      desc: 'كونتر بواجهة منحنية وسطح كوريان، فيه مكان للوجو المكتب.',
      desc_en: 'Curved front with a Corian top and a spot for the office logo.' },
    { id: 'lamp', name: 'أباجورة أرضية', cat: 'إضاءة', price: 320, size: '٤٠ × ٤٠ × ١٦٠ سم', mat: 'معدن + قماش',
      name_en: 'Floor lamp', cat_en: 'Lighting', size_en: '40 × 40 × 160 cm', mat_en: 'Metal + fabric',
      desc: 'قاعدة معدنية ثقيلة وجسم قماشي، بمفتاح قدم.',
      desc_en: 'Heavy metal base with a fabric shade and a foot switch.' },
    { id: 'plant', name: 'نبتة زينة', cat: 'ديكور', price: 180, size: '٦٠ × ٦٠ × ١٤٠ سم', mat: 'بلاستيك + أصيص',
      name_en: 'Decorative plant', cat_en: 'Decor', size_en: '60 × 60 × 140 cm', mat_en: 'Plastic + pot',
      desc: 'نبتة داخلية ما بتحتاجش شمس مباشرة، وأصيص سيراميك.',
      desc_en: 'An indoor plant that needs no direct sun, in a ceramic pot.' }
  ];
  var P = {};
  PRODUCTS.forEach(function (p) { P[p.id] = p; });

  /* ---------------- التخطيطات والنماذج الجاهزة ---------------- */
  var IDS = ['desk', 'chair', 'meet', 'cab', 'sofa', 'recep', 'lamp', 'plant'];

  var LAYOUT_DEF = [
    { id: 'desk', x: -4.9, z: -3.5, r: 0 },
    { id: 'desk', x: 0, z: -3.5, r: 0 },
    { id: 'desk', x: 4.9, z: -3.5, r: 0 },
    { id: 'chair', x: -4.9, z: -2.75, r: 0 },
    { id: 'chair', x: 0, z: -2.75, r: 0 },
    { id: 'chair', x: 4.9, z: -2.75, r: 0 },
    { id: 'meet', x: 4.6, z: 2.4, r: 0 },
    { id: 'sofa', x: -5.2, z: 2.6, r: Math.PI },
    { id: 'recep', x: -3.6, z: 4.4, r: Math.PI },
    { id: 'cab', x: -7.1, z: -1.0, r: Math.PI / 2 },
    { id: 'cab', x: -7.1, z: -2.1, r: Math.PI / 2 },
    { id: 'lamp', x: -6.9, z: 4.2, r: 0 },
    { id: 'plant', x: 7.0, z: 4.9, r: 0 },
    { id: 'plant', x: -7.2, z: -4.9, r: 0 },
    { id: 'plant', x: 7.2, z: -4.7, r: 0 }
  ];

  var TEMPLATES = {
    exec: {
      pal: { wall: '#e4e7dc', floor: '#8a6a44', floorType: 'wood', wood: '#8a5a35', metal: '#3b3f42', light: 'day' },
      layout: [
        { id: 'desk', x: 0, z: -3.4, r: 0 },
        { id: 'chair', x: 0, z: -2.6, r: 0 },
        { id: 'chair', x: -1.5, z: -1.7, r: Math.PI },
        { id: 'chair', x: 1.5, z: -1.7, r: Math.PI },
        { id: 'sofa', x: -5.4, z: 2.4, r: Math.PI },
        { id: 'cab', x: -7.1, z: -1.0, r: Math.PI / 2 },
        { id: 'cab', x: -7.1, z: -2.1, r: Math.PI / 2 },
        { id: 'lamp', x: -6.9, z: 4.2, r: 0 },
        { id: 'plant', x: 6.9, z: 4.8, r: 0 },
        { id: 'plant', x: -7.2, z: -4.9, r: 0 },
        { id: 'plant', x: 7.2, z: -4.7, r: 0 }
      ]
    },
    reception: {
      pal: { wall: '#dcd3c3', floor: '#b9b2a5', floorType: 'tile', wood: '#c19a6b', metal: '#c9a227', light: 'warm' },
      layout: [
        { id: 'recep', x: 0, z: 3.4, r: Math.PI },
        { id: 'sofa', x: -4.8, z: 3.0, r: Math.PI },
        { id: 'sofa', x: 4.8, z: 3.0, r: Math.PI },
        { id: 'desk', x: 0, z: -3.6, r: 0 },
        { id: 'chair', x: 0, z: -2.85, r: 0 },
        { id: 'cab', x: 6.9, z: -1.0, r: -Math.PI / 2 },
        { id: 'lamp', x: -6.9, z: 1.2, r: 0 },
        { id: 'lamp', x: 6.9, z: 1.2, r: 0 },
        { id: 'plant', x: 6.6, z: 4.6, r: 0 },
        { id: 'plant', x: -6.6, z: 4.6, r: 0 },
        { id: 'plant', x: -7.2, z: -4.6, r: 0 }
      ]
    },
    meeting: {
      pal: { wall: '#c9d6d2', floor: '#3d4a52', floorType: 'carpet', wood: '#4b3a2c', metal: '#9aa3a8', light: 'evening' },
      layout: [
        { id: 'meet', x: 0, z: 0, r: 0 },
        { id: 'cab', x: -7.1, z: -1.0, r: Math.PI / 2 },
        { id: 'cab', x: -7.1, z: -2.1, r: Math.PI / 2 },
        { id: 'sofa', x: 0, z: 4.4, r: Math.PI },
        { id: 'lamp', x: -6.9, z: 4.2, r: 0 },
        { id: 'plant', x: 7.0, z: 4.8, r: 0 },
        { id: 'plant', x: -7.2, z: -4.8, r: 0 },
        { id: 'plant', x: 7.2, z: -4.6, r: 0 }
      ]
    },
    startup: {
      pal: { wall: '#e8d7c8', floor: '#7d6b58', floorType: 'wood', wood: '#9c6b4a', metal: '#1f2b26', light: 'day' },
      layout: [
        { id: 'desk', x: -4.9, z: -3.5, r: 0 }, { id: 'chair', x: -4.9, z: -2.75, r: 0 },
        { id: 'desk', x: 0, z: -3.5, r: 0 }, { id: 'chair', x: 0, z: -2.75, r: 0 },
        { id: 'desk', x: 4.9, z: -3.5, r: 0 }, { id: 'chair', x: 4.9, z: -2.75, r: 0 },
        { id: 'desk', x: -4.9, z: -0.3, r: 0 }, { id: 'chair', x: -4.9, z: 0.45, r: Math.PI },
        { id: 'desk', x: 0, z: -0.3, r: 0 }, { id: 'chair', x: 0, z: 0.45, r: Math.PI },
        { id: 'desk', x: 4.9, z: -0.3, r: 0 }, { id: 'chair', x: 4.9, z: 0.45, r: Math.PI },
        { id: 'sofa', x: -5.0, z: 4.2, r: Math.PI },
        { id: 'plant', x: 7.0, z: 4.8, r: 0 },
        { id: 'plant', x: -7.2, z: -4.9, r: 0 }
      ]
    }
  };

  /* ---------------- أدوات ---------------- */
  function lam(color) { return new T.MeshLambertMaterial({ color: color }); }
  function box(w, h, d, mat, x, y, z) {
    var m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }
  function srgb(tex) { if ('colorSpace' in tex && T.SRGBColorSpace) tex.colorSpace = T.SRGBColorSpace; return tex; }

  /* ---------------- خامات متغيّرة ---------------- */
  var M = {
    wall: lam(0xdfe3d8),
    floor: new T.MeshLambertMaterial({ color: 0x8a6a44 }),
    wood: lam(0x8a5a35),
    metal: lam(0x3b3f42),
    fabric: lam(0x2f5f7a),
    glass: new T.MeshLambertMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.22 }),
    dark: lam(0x14231d),
    white: lam(0xf4f6f9),
    gold: lam(0xc9a227)
  };

  /* ---------------- أرضية بإحساس خشب/سيراميك/سجاد ---------------- */
  function floorTexture(type, hex) {
    var S = 256, cv = document.createElement('canvas');
    cv.width = cv.height = S;
    var x = cv.getContext('2d');
    var base = '#' + ('000000' + hex.toString(16)).slice(-6);
    x.fillStyle = base; x.fillRect(0, 0, S, S);
    var i, j;
    if (type === 'wood') {
      for (i = 0; i < 4; i++) {
        var y0 = i * S / 4;
        x.fillStyle = 'rgba(0,0,0,' + (0.04 + (i % 2) * 0.05) + ')';
        x.fillRect(0, y0, S, S / 4);
        x.strokeStyle = 'rgba(0,0,0,.22)'; x.lineWidth = 2;
        x.beginPath(); x.moveTo(0, y0); x.lineTo(S, y0); x.stroke();
        for (j = 0; j < 9; j++) {
          x.strokeStyle = 'rgba(0,0,0,.07)'; x.lineWidth = 1;
          x.beginPath();
          var yy = y0 + 6 + j * 6.4;
          x.moveTo(0, yy);
          x.bezierCurveTo(S * 0.3, yy + (j % 2 ? 3 : -3), S * 0.7, yy + (j % 2 ? -3 : 3), S, yy);
          x.stroke();
        }
        x.strokeStyle = 'rgba(0,0,0,.25)';
        x.beginPath(); x.moveTo(((i * 97) % S), y0); x.lineTo(((i * 97) % S), y0 + S / 4); x.stroke();
      }
    } else if (type === 'tile') {
      x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 3;
      for (i = 0; i <= 2; i++) {
        x.beginPath(); x.moveTo(0, i * S / 2); x.lineTo(S, i * S / 2); x.stroke();
        x.beginPath(); x.moveTo(i * S / 2, 0); x.lineTo(i * S / 2, S); x.stroke();
      }
      x.fillStyle = 'rgba(0,0,0,.05)'; x.fillRect(0, 0, S / 2, S / 2); x.fillRect(S / 2, S / 2, S / 2, S / 2);
    } else {
      for (i = 0; i < 2600; i++) {
        x.fillStyle = 'rgba(255,255,255,' + (Math.random() * 0.09) + ')';
        x.fillRect(Math.random() * S, Math.random() * S, 2, 2);
      }
      for (i = 0; i < 1400; i++) {
        x.fillStyle = 'rgba(0,0,0,' + (Math.random() * 0.12) + ')';
        x.fillRect(Math.random() * S, Math.random() * S, 2, 2);
      }
    }
    var t = new T.CanvasTexture(cv);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(8, 6);
    t.anisotropy = 2;
    return srgb(t);
  }

  /* ---------------- سماء للشباك ---------------- */
  function skyTexture() {
    var cv = document.createElement('canvas');
    cv.width = 64; cv.height = 256;
    var x = cv.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#8fc4ee'); g.addColorStop(0.55, '#cfe6f7'); g.addColorStop(1, '#eef4e4');
    x.fillStyle = g; x.fillRect(0, 0, 64, 256);
    x.fillStyle = 'rgba(255,252,235,.75)';
    x.beginPath(); x.arc(48, 46, 11, 0, 6.3); x.fill();
    var t = new T.CanvasTexture(cv);
    t.minFilter = T.LinearFilter;
    t.generateMipmaps = false;
    return srgb(t);
  }

  /* ---------------- لافتة الاسم واللوجو ---------------- */
  var signCanvas = document.createElement('canvas');
  signCanvas.width = 1024; signCanvas.height = 384;
  var signTex = srgb(new T.CanvasTexture(signCanvas));
  var logoImg = null;

  function drawSign(state) {
    var x = signCanvas.getContext('2d'), W = 1024, H = 384;
    x.clearRect(0, 0, W, H);
    x.fillStyle = '#0d2b23'; x.fillRect(0, 0, W, H);
    var g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, 'rgba(227,199,102,.20)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(184,115,51,.22)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#e3c766'; x.lineWidth = 10; x.strokeRect(14, 14, W - 28, H - 28);
    x.strokeStyle = 'rgba(227,199,102,.45)'; x.lineWidth = 2; x.strokeRect(30, 30, W - 60, H - 60);

    var name = (state && state.name) || 'مكتب الأناقة';
    var hasLogo = logoImg && logoImg.complete && logoImg.naturalWidth > 0;
    var boxW = hasLogo ? 300 : 250;
    var cx = hasLogo ? (W + boxW) / 2 : (W - 250) / 2 + 40;

    if (hasLogo) {
      var s = Math.min(220 / logoImg.width, 220 / logoImg.height);
      var w = logoImg.width * s, h = logoImg.height * s;
      x.drawImage(logoImg, 90 + (220 - w) / 2, (H - h) / 2, w, h);
    } else {
      // مونوجرام: دايرة فيها أول حرف من اسم المكتب
      var rx = W - 150, ry = H / 2;
      x.beginPath(); x.arc(rx, ry, 92, 0, 6.3);
      x.strokeStyle = 'rgba(227,199,102,.9)'; x.lineWidth = 7; x.stroke();
      x.fillStyle = 'rgba(227,199,102,.14)'; x.fill();
      x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillStyle = '#ffd76a';
      x.font = '800 108px system-ui,"Segoe UI",Cairo,Arial';
      var mm = name.trim().match(/[\p{L}\p{N}]/u);
      x.fillText(mm ? mm[0] : 'م', rx, ry + 6);
    }
    x.direction = 'rtl';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    var size = 132;
    x.font = '800 ' + size + 'px system-ui,"Segoe UI",Cairo,Arial';
    while (x.measureText(name).width > (W - 420) && size > 40) {
      size -= 6;
      x.font = '800 ' + size + 'px system-ui,"Segoe UI",Cairo,Arial';
    }
    x.fillStyle = '#ffd76a';
    x.fillText(name, cx, hasLogo ? H / 2 - 26 : H / 2 - 8);
    x.font = '600 40px system-ui,"Segoe UI",Cairo,Arial';
    x.fillStyle = 'rgba(247,243,232,.72)';
    x.fillText('تصميم وتنفيذ داخلي', cx, hasLogo ? H / 2 + 68 : H / 2 + 78);
    signTex.needsUpdate = true;
  }

  /* ---------------- الأثاث ---------------- */
  function makeDesk() {
    var g = new T.Group();
    g.add(box(1.8, 0.08, 0.9, M.wood, 0, 0.74, 0));
    [-0.78, 0.78].forEach(function (dx) {
      [-0.34, 0.34].forEach(function (dz) {
        g.add(box(0.06, 0.72, 0.06, M.metal, dx, 0.36, dz));
      });
    });
    g.add(box(0.5, 0.5, 0.7, M.dark, 0.55, 0.98, -0.05)); // شاشة
    g.add(box(0.06, 0.26, 0.06, M.metal, 0.55, 0.82, -0.05));
    g.add(box(0.42, 0.02, 0.16, M.metal, -0.55, 0.79, 0.2)); // كيبورد
    return g;
  }
  function makeChair() {
    var g = new T.Group();
    g.add(box(0.46, 0.06, 0.46, M.fabric, 0, 0.45, 0));
    g.add(box(0.46, 0.52, 0.06, M.fabric, 0, 0.74, -0.2));
    g.add(box(0.05, 0.42, 0.05, M.metal, 0, 0.22, 0));
    g.add(box(0.44, 0.04, 0.44, M.metal, 0, 0.02, 0));
    return g;
  }
  function makeMeet() {
    var g = new T.Group();
    g.add(box(2.4, 0.09, 1.1, M.wood, 0, 0.75, 0));
    g.add(box(0.12, 0.7, 0.9, M.metal, -0.9, 0.38, 0));
    g.add(box(0.12, 0.7, 0.9, M.metal, 0.9, 0.38, 0));
    for (var i = 0; i < 3; i++) {
      var c1 = makeChair(); c1.position.set(-0.8 + i * 0.8, 0, 0.95); g.add(c1);
      var c2 = makeChair(); c2.position.set(-0.8 + i * 0.8, 0, -0.95); c2.rotation.y = Math.PI; g.add(c2);
    }
    return g;
  }
  function makeCab() {
    var g = new T.Group();
    g.add(box(0.9, 1.8, 0.45, M.metal, 0, 0.9, 0));
    for (var i = 0; i < 4; i++) {
      g.add(box(0.78, 0.36, 0.02, M.dark, 0, 0.32 + i * 0.42, 0.235));
      g.add(box(0.3, 0.03, 0.03, M.gold, 0, 0.42 + i * 0.42, 0.26));
    }
    return g;
  }
  function makeSofa() {
    var g = new T.Group();
    g.add(box(2.1, 0.16, 0.85, M.fabric, 0, 0.34, 0));
    g.add(box(2.1, 0.55, 0.16, M.fabric, 0, 0.6, -0.36));
    [-1.02, 1.02].forEach(function (dx) { g.add(box(0.14, 0.42, 0.85, M.fabric, dx, 0.5, 0)); });
    g.add(box(0.9, 0.1, 0.7, M.wood, -0.5, 0.24, 0));
    g.add(box(0.9, 0.1, 0.7, M.wood, 0.5, 0.24, 0));
    return g;
  }
  function makeRecep() {
    var g = new T.Group();
    g.add(box(1.8, 1.0, 0.62, M.wood, 0, 0.5, 0));
    g.add(box(1.9, 0.07, 0.72, M.white, 0, 1.03, 0));
    g.add(box(0.9, 0.34, 0.03, M.gold, 0, 0.62, 0.33));
    g.add(box(1.7, 0.06, 0.5, M.metal, 0, 0.16, 0));
    return g;
  }
  function makeLamp() {
    var g = new T.Group();
    g.add(box(0.34, 0.04, 0.34, M.metal, 0, 0.02, 0));
    g.add(box(0.05, 1.5, 0.05, M.metal, 0, 0.78, 0));
    var shade = new T.Mesh(new T.CylinderGeometry(0.2, 0.26, 0.34, 12, 1, true),
      new T.MeshLambertMaterial({ color: 0xf6e6b8, side: T.DoubleSide }));
    shade.position.y = 1.58; g.add(shade);
    var bulb = new T.Mesh(new T.SphereGeometry(0.09, 8, 6), new T.MeshBasicMaterial({ color: 0xffe9b0 }));
    bulb.position.y = 1.54; g.add(bulb);
    return g;
  }
  function makePlant() {
    var g = new T.Group();
    var pot = new T.Mesh(new T.CylinderGeometry(0.26, 0.2, 0.42, 10), lam(0x9c6b4a));
    pot.position.y = 0.21; pot.castShadow = true; g.add(pot);
    var leaf = lam(0x2f7d4f);
    for (var i = 0; i < 7; i++) {
      var s = new T.Mesh(new T.SphereGeometry(0.3, 7, 6), leaf);
      s.position.set((Math.random() - 0.5) * 0.5, 0.65 + Math.random() * 0.6, (Math.random() - 0.5) * 0.5);
      s.scale.set(1, 1.35, 1); s.castShadow = true; g.add(s);
    }
    return g;
  }

  /* ---------------- المشهد ---------------- */
  var ROOM = { w: 16, d: 12, h: 3.1 };
  var refs = {};

  function build(scene, weak) {
    var root = new T.Group();
    scene.add(root);
    refs.root = root;

    // أرضية خارجية + قاعدة للمبنى (عشان المشهد ميبقاش عايم)
    var ground = new T.Mesh(new T.PlaneGeometry(60, 60), lam(0xa8c0b5));
    ground.name = 'ground';
    refs.groundMat = ground.material;
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.62;
    ground.receiveShadow = !weak;
    root.add(ground);
    var plinth = box(ROOM.w + 0.7, 0.62, ROOM.d + 0.7, lam(0x2f5c4c), 0, -0.31, 0);
    plinth.name = 'plinth';
    root.add(plinth);

    // أرضية
    refs.floorMat = M.floor;
    var floor = new T.Mesh(new T.PlaneGeometry(ROOM.w, ROOM.d), M.floor);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.005;
    floor.receiveShadow = !weak;
    root.add(floor);
    refs.floor = floor;

    // سجادة وسط المكتب
    var rug = new T.Mesh(new T.PlaneGeometry(2.9, 2.1), lam(0x6d2f4f));
    rug.rotation.x = -Math.PI / 2; rug.position.set(0.6, 0.012, -0.1);
    root.add(rug);

    // حوائط
    var hw = ROOM.w / 2, hd = ROOM.d / 2, H = ROOM.h, t = 0.18;
    var wallGeoBack = new T.BoxGeometry(ROOM.w, H, t);
    var back = new T.Mesh(wallGeoBack, M.wall); back.position.set(0, H / 2, -hd);
    back.receiveShadow = true; root.add(back);
    var left = new T.Mesh(new T.BoxGeometry(t, H, ROOM.d), M.wall); left.position.set(-hw, H / 2, 0);
    left.receiveShadow = true; root.add(left);
    var right = new T.Mesh(new T.BoxGeometry(t, H, ROOM.d), M.wall); right.position.set(hw, H / 2, 0);
    right.receiveShadow = true; root.add(right);
    refs.walls = [back, left, right];

    // واجهة بفتحة باب في النص
    var segW = (ROOM.w - 5) / 2, frontSegs = [];
    [-1, 1].forEach(function (s) {
      var seg = new T.Mesh(new T.BoxGeometry(segW, H, t), M.wall);
      seg.position.set(s * (5 / 2 + segW / 2), H / 2, hd);
      seg.receiveShadow = true; root.add(seg); refs.walls.push(seg);
      frontSegs.push(seg);
    });
    // عتب علوي فوق الباب
    var lintel = new T.Mesh(new T.BoxGeometry(5, H - 2.4, t), M.wall);
    lintel.position.set(0, 2.4 + (H - 2.4) / 2, hd); root.add(lintel); refs.walls.push(lintel);
    frontSegs.push(lintel);

    // مجموعات الحوائط + اتجاهها للخارج (بنخفي الحيطة اللي بين الكاميرا والمكتب)
    refs.wallGroups = [
      { meshes: [back], n: new T.Vector3(0, 0, -1), c: new T.Vector3(0, 0, -hd) },
      { meshes: [left], n: new T.Vector3(-1, 0, 0), c: new T.Vector3(-hw, 0, 0) },
      { meshes: [right], n: new T.Vector3(1, 0, 0), c: new T.Vector3(hw, 0, 0) },
      { meshes: frontSegs, n: new T.Vector3(0, 0, 1), c: new T.Vector3(0, 0, hd) }
    ];

    // حواف خشبية (بيزمنت)
    [[0, -hd + t / 2, ROOM.w], [0, hd - t / 2, ROOM.w]].forEach(function (p) {
      var b = box(p[2], 0.1, 0.05, M.metal, p[0], 0.05, p[1]); root.add(b);
    });

    // شباك على الحيطة اليمين
    var win = new T.Group();
    win.position.set(hw - t / 2 - 0.03, 1.75, -1.2);
    win.rotation.y = -Math.PI / 2;
    var pane = new T.Mesh(new T.PlaneGeometry(5.2, 2.0), new T.MeshBasicMaterial({ map: skyTexture() }));
    win.add(pane);
    var frameMat = M.metal;
    win.add(box(5.4, 0.1, 0.12, frameMat, 0, 1.02, 0));
    win.add(box(5.4, 0.1, 0.12, frameMat, 0, -1.02, 0));
    win.add(box(0.1, 2.1, 0.12, frameMat, -2.65, 0, 0));
    win.add(box(0.1, 2.1, 0.12, frameMat, 2.65, 0, 0));
    win.add(box(0.08, 2.1, 0.1, frameMat, 0, 0, 0));
    root.add(win);

    // لوحة الاسم واللوجو على الحيطة الخلفية
    var signMesh = new T.Mesh(new T.PlaneGeometry(4.2, 1.58),
      new T.MeshBasicMaterial({ map: signTex, transparent: false }));
    signMesh.position.set(0, 2.15, -hd + t / 2 + 0.03);
    root.add(signMesh);
    refs.sign = signMesh;

    // ديكور الحيطة الخلفية
    function wallArt(x, w, h, color) {
      var f = box(w + 0.12, h + 0.12, 0.05, M.metal, x, 2.0, -hd + t / 2 + 0.03);
      root.add(f);
      var art = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: color }));
      art.position.set(x, 2.0, -hd + t / 2 + 0.07);
      root.add(art);
    }
    wallArt(-3.9, 1.0, 0.72, 0x2f5f7a);
    wallArt(3.9, 1.0, 0.72, 0x8f5a2f);

    // سقف (بيظهر في وضع التمشّي بس)
    var ceil = new T.Mesh(new T.PlaneGeometry(ROOM.w, ROOM.d),
      new T.MeshBasicMaterial({ color: 0xc6c2b6, side: T.DoubleSide }));
    ceil.rotation.x = Math.PI / 2;
    ceil.position.y = ROOM.h;
    ceil.visible = false;
    root.add(ceil);
    refs.ceiling = ceil;
    refs.ceilLights = [];
    [-3.6, 0, 3.6].forEach(function (x) {
      [-2.2, 2.6].forEach(function (z) {
        var p = new T.Mesh(new T.BoxGeometry(2.0, 0.06, 0.42), new T.MeshBasicMaterial({ color: 0xffffff }));
        p.position.set(x, ROOM.h - 0.05, z);
        p.visible = false;
        root.add(p);
        refs.ceilLights.push(p);
      });
    });

    // ---- الأثاث (بيتبني من التخطيط الحالي) ----
    refs.items = new T.Group();
    root.add(refs.items);
    refs.pickables = [];
    refs.obstacles = [];
    refs.uid = 1;
    setLayout(LAYOUT_DEF);

    // ---- شخصيات بتمشي (اختياري) ----
    refs.people = [];
    var bodyGeo = new T.CylinderGeometry(0.17, 0.2, 0.62, 8);
    var headGeo = new T.SphereGeometry(0.15, 10, 8);
    var CH = [0x2f8f6d, 0x8f7f2f, 0x9c2f6d, 0x2a7f9c, 0x6d2f9c];
    var spots = [[-4.9, -2.3], [0, -2.3], [4.9, -2.3], [3.0, 2.2], [-5.6, 0.4], [2.5, -0.6]];
    spots.forEach(function (s, i) {
      var pg = new T.Group();
      var b = new T.Mesh(bodyGeo, lam(CH[i % CH.length])); b.position.y = 0.5; b.castShadow = !weak; pg.add(b);
      var hd2 = new T.Mesh(headGeo, lam(0xf0d9b5)); hd2.position.y = 0.95; pg.add(hd2);
      pg.position.set(s[0], 0, s[1]);
      root.add(pg);
      refs.people.push({ mesh: pg, home: new T.Vector3(s[0], 0, s[1]), t: Math.random() * 6, bob: Math.random() * 6.28 });
    });

    drawSign({ name: 'مكتب الأناقة' });
    return refs;
  }

  /* ---------------- بناء الأثاث من التخطيط ---------------- */
  function setLayout(layout) {
    if (!refs.items) return;
    for (var i = refs.items.children.length - 1; i >= 0; i--) {
      var ch = refs.items.children[i];
      refs.items.remove(ch);
      ch.traverse(function (o) { if (o.geometry && o.geometry.dispose) o.geometry.dispose(); });
    }
    refs.pickables = [];
    refs.obstacles = [];
    (layout || []).forEach(function (it) {
      var g = make(it.id);
      g.position.set(it.x || 0, 0, it.z || 0);
      g.rotation.y = it.r || 0;
      if (!it.uid) it.uid = 'u' + (refs.uid++);
      g.userData.uid = it.uid;
      g.userData.prod = it.id;
      g.traverse(function (o) { o.userData.uid = it.uid; o.userData.prod = it.id; });
      refs.items.add(g);
      refs.pickables.push(g);
      if (it.id !== 'plant' && it.id !== 'lamp') {
        refs.obstacles.push({
          x: it.x || 0, z: it.z || 0,
          r: it.id === 'meet' ? 1.5 : (it.id === 'sofa' || it.id === 'recep') ? 1.2 : 1.0
        });
      }
    });
  }

  /* ---------------- شخص للمقاس ---------------- */
  var human = null;
  function makeHuman(hCm) {
    var g = new T.Group();
    var mat = new T.MeshLambertMaterial({ color: 0xe3c766, transparent: true, opacity: 0.92 });
    var skin = new T.MeshLambertMaterial({ color: 0xf0d9b5 });
    var h = (hCm || 175) / 100;
    var headR = h * 0.072;
    var body = new T.Mesh(new T.CylinderGeometry(h * 0.085, h * 0.11, h * 0.52, 10), mat);
    body.position.y = h * 0.60;
    var hips = new T.Mesh(new T.CylinderGeometry(h * 0.11, h * 0.09, h * 0.20, 10), mat);
    hips.position.y = h * 0.32;
    var head = new T.Mesh(new T.SphereGeometry(headR, 12, 10), skin);
    head.position.y = h * 0.92;
    var neck = new T.Mesh(new T.CylinderGeometry(h * 0.03, h * 0.03, h * 0.06, 8), skin);
    neck.position.y = h * 0.86;
    [-1, 1].forEach(function (sg) {
      var leg = new T.Mesh(new T.CylinderGeometry(h * 0.045, h * 0.04, h * 0.42, 8), mat);
      leg.position.set(sg * h * 0.05, h * 0.11, 0);
      g.add(leg);
      var arm = new T.Mesh(new T.CylinderGeometry(h * 0.032, h * 0.028, h * 0.40, 8), mat);
      arm.position.set(sg * h * 0.12, h * 0.58, 0);
      arm.rotation.z = sg * 0.09;
      g.add(arm);
    });
    g.add(body); g.add(hips); g.add(head); g.add(neck);
    var cv = document.createElement('canvas'); cv.width = 256; cv.height = 96;
    var x = cv.getContext('2d');
    x.fillStyle = 'rgba(9,42,33,.92)'; x.fillRect(0, 0, 256, 96);
    x.strokeStyle = '#e3c766'; x.lineWidth = 6; x.strokeRect(3, 3, 250, 90);
    x.fillStyle = '#ffd76a'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '700 54px system-ui,Arial';
    x.fillText(hCm + ' cm', 128, 52);
    var tex = srgb(new T.CanvasTexture(cv));
    var sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sp.scale.set(0.62, 0.24, 1);
    sp.position.y = h + 0.28;
    g.add(sp);
    g.userData.human = true;
    return g;
  }

  function showHuman(on, hCm, x, z) {
    if (human) { refs.root.remove(human); human = null; }
    if (!on) return null;
    human = makeHuman(hCm || 175);
    human.position.set(x == null ? 1.9 : x, 0, z == null ? 1.2 : z);
    refs.root.add(human);
    return human;
  }

  /* ---------------- تطبيق الحالة على المشهد ---------------- */
  function setLogo(dataUrl, cb) {
    if (!dataUrl) { logoImg = null; cb && cb(); return; }
    var img = new Image();
    img.onload = function () { logoImg = img; cb && cb(); };
    img.onerror = function () { logoImg = null; cb && cb(); };
    img.src = dataUrl;
  }

  function apply(state) {
    M.wall.color.set(state.wall);
    refs.walls.forEach(function (w) { w.material.color.set(state.wall); });
    M.wood.color.set(state.wood);
    M.metal.color.set(state.metal);
    if (refs.floorMat.map) refs.floorMat.map.dispose();
    refs.floorMat.map = floorTexture(state.floorType, state.floor);
    refs.floorMat.color.set(0xffffff);
    refs.floorMat.needsUpdate = true;
    drawSign(state);
  }

  function make(id) {
    var m = { desk: makeDesk, chair: makeChair, meet: makeMeet, cab: makeCab, sofa: makeSofa,
              recep: makeRecep, lamp: makeLamp, plant: makePlant }[id];
    if (!m) return new T.Group();
    var g = m();
    g.userData.prod = id;
    g.traverse(function (o) { o.userData.prod = id; });
    return g;
  }

  global.OFFICE = {
    PRODUCTS: PRODUCTS, P: P, ROOM: ROOM, M: M, build: build, apply: apply, make: make,
    setLogo: setLogo, drawSign: drawSign, refs: refs, floorTexture: floorTexture,
    setLayout: setLayout, LAYOUT_DEF: LAYOUT_DEF, TEMPLATES: TEMPLATES, IDS: IDS,
    showHuman: showHuman, makeHuman: makeHuman
  };
})(window);
