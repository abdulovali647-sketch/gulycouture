/* Gulycouture — 3D hero + motion layer. Made by Ali Abdulov.
   Loaded with <script src="fx.js" defer>. If anything here fails, the plain page still works. */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hero = document.querySelector('.hero');
  if (!hero) return;

  /* ---------- CSS ---------- */
  var rows = '';
  for (var i = 1; i <= 7; i++) rows += '.panel.vis #hours tr:nth-child(' + i + '){animation-delay:' + (0.25 + i * 0.06) + 's}';
  var css = [
    '.hero{position:relative;overflow:hidden;isolation:isolate}',
    '#fx-canvas{position:absolute;inset:0;width:100%;height:100%;z-index:-1;display:block;opacity:0;transition:opacity 1.4s ease}',
    '#fx-canvas.on{opacity:1}',
    '.hero .wrap{position:relative;z-index:1;will-change:transform,opacity}',
    '.hero .wrap::before{content:"";position:absolute;inset:-6% 4%;z-index:-1;pointer-events:none;background:radial-gradient(closest-side,rgba(250,246,241,.82),rgba(250,246,241,0))}',
    '.fx-in{opacity:0;transform:translateY(28px);filter:blur(8px);animation:fxUp 1s cubic-bezier(.2,.7,.2,1) forwards;animation-delay:calc(var(--d,0)*110ms + 150ms)}',
    '@keyframes fxUp{to{opacity:1;transform:none;filter:none}}',
    '.fx-rv{opacity:0;transform:perspective(900px) translateY(44px) rotateX(12deg);transition:opacity .8s ease,transform .95s cubic-bezier(.2,.7,.2,1);transition-delay:calc(var(--i,0)*120ms)}',
    '.fx-rv.vis{opacity:1;transform:none}',
    '.fx-rv.done{transition:transform .3s ease-out,box-shadow .35s ease,opacity .3s;transition-delay:0s}',
    '.pillar{position:relative;transform-style:preserve-3d}',
    '.pillar .n{transform:translateZ(34px)}',
    '.pillar h3{transform:translateZ(20px)}',
    '.pillar::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .3s;background:radial-gradient(circle at var(--mx,50%) var(--my,0%),rgba(255,255,255,.7),rgba(255,255,255,0) 55%)}',
    '.pillar.done:hover{box-shadow:0 26px 40px -24px rgba(70,25,30,.4)}',
    '.pillar:hover::after{opacity:1}',
    '.btn{transition:transform .28s cubic-bezier(.2,.7,.2,1),box-shadow .28s,background .2s,color .2s,border-color .2s}',
    '.btn:hover{transform:translateY(-3px);box-shadow:0 14px 26px -12px rgba(140,47,57,.5)}',
    '.btn:active{transform:translateY(-1px)}',
    'header{transition:box-shadow .35s ease,background .35s ease}',
    'header.scrolled{box-shadow:0 10px 30px -18px rgba(40,20,20,.35)}',
    '#fx-prog{position:fixed;top:0;left:0;height:3px;width:100%;z-index:50;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,#8c2f39,#b08d57)}',
    '.fx-rv:not(.vis) #hours tr{opacity:0}',
    '.panel.vis #hours tr{animation:fxRow .6s cubic-bezier(.2,.7,.2,1) both}',
    '@keyframes fxRow{from{opacity:0;transform:translateX(-14px)}to{opacity:1;transform:none}}',
    rows,
    '.map{transition:transform .5s cubic-bezier(.2,.7,.2,1),box-shadow .5s}',
    '.map.done:hover{box-shadow:0 30px 50px -30px rgba(40,20,20,.45)}',
    '@media print{.fx-rv,.fx-in{opacity:1!important;transform:none!important;filter:none!important;animation:none!important}}'
  ].join('\n');
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  /* ---------- scroll progress + header + hero parallax ---------- */
  var prog = document.createElement('div');
  prog.id = 'fx-prog';
  document.body.appendChild(prog);
  var header = document.querySelector('header');
  var heroWrap = hero.querySelector('.wrap');
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || 0;
      var max = document.documentElement.scrollHeight - innerHeight;
      prog.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
      if (header) header.classList.toggle('scrolled', y > 8);
      if (!reduce && heroWrap) {
        var h = hero.offsetHeight || 1;
        var p = Math.min(1, Math.max(0, y / h));
        heroWrap.style.transform = 'translate3d(0,' + (p * 60).toFixed(1) + 'px,0)';
        heroWrap.style.opacity = String(1 - p * 0.9);
      }
      ticking = false;
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- entrance + scroll reveal + tilt ---------- */
  if (!reduce) {
    var heroParts = hero.querySelectorAll('.eyebrow, h1, .lead, .btns, .badge');
    heroParts.forEach(function (el, k) { el.style.setProperty('--d', k); el.classList.add('fx-in'); });

    var targets = [];
    function add(el, idx) { if (!el) return; el.style.setProperty('--i', idx || 0); el.classList.add('fx-rv'); targets.push(el); }
    document.querySelectorAll('section h2').forEach(function (el) { add(el, 0); });
    document.querySelectorAll('section .sub').forEach(function (el) { add(el, 1); });
    document.querySelectorAll('.pillar').forEach(function (el, k) { add(el, k + 1); });
    add(document.querySelector('.panel'), 1);
    add(document.querySelector('.map'), 2);

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add('vis');
        var idx = parseFloat(el.style.getPropertyValue('--i')) || 0;
        setTimeout(function () { el.classList.add('done'); }, 950 + idx * 120);
        io.unobserve(el);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (el) { io.observe(el); });

    document.querySelectorAll('.pillar').forEach(function (el) { tilt(el, 14); });
  }

  function tilt(el, max) {
    var raf = 0;
    el.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || !el.classList.contains('done')) return;
      var r = el.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width;
      var py = (e.clientY - r.top) / r.height;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        el.style.transform = 'perspective(800px) rotateX(' + ((0.5 - py) * max).toFixed(2) + 'deg) rotateY(' + ((px - 0.5) * max * 1.4).toFixed(2) + 'deg)';
        el.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        el.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      });
    });
    el.addEventListener('pointerleave', function () { cancelAnimationFrame(raf); el.style.transform = ''; });
  }

  /* ---------- 3D hero (Three.js, loaded lazily) ---------- */
  var THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
  var loader = window.__FX_THREE_URL || THREE_URL;
  import(loader).then(function (THREE) { startScene(THREE); }).catch(function () { /* stay 2D */ });

  function startScene(THREE) {
    var canvas = document.createElement('canvas');
    canvas.id = 'fx-canvas';
    hero.insertBefore(canvas, hero.firstChild);
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch (e) { canvas.remove(); return; }

    var small = innerWidth < 700;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
    renderer.setClearColor(0x000000, 0);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0, 9);

    scene.add(new THREE.HemisphereLight(0xfff3ea, 0xd2aea4, 1.5));
    var key = new THREE.DirectionalLight(0xfff0dd, 2.4);
    key.position.set(-4, 5, 6);
    scene.add(key);
    var rim = new THREE.PointLight(0xb08d57, 55, 24, 2);
    rim.position.set(5, -2, 3);
    scene.add(rim);

    /* silk cloth */
    var W = small ? 44 : 72, H = small ? 28 : 46;
    var geo = new THREE.PlaneGeometry(17, 9.5, W, H);
    var pos = geo.attributes.position;
    var base = Float32Array.from(pos.array);
    var mat = new THREE.MeshPhysicalMaterial({
      color: 0xecd3ca, roughness: 0.42, metalness: 0,
      sheen: 1, sheenColor: new THREE.Color(0x8c2f39), sheenRoughness: 0.35,
      clearcoat: 0.18, side: THREE.DoubleSide
    });
    var cloth = new THREE.Mesh(geo, mat);
    cloth.rotation.set(-0.55, 0, 0.18);
    cloth.position.set(0, -0.6, -2);
    scene.add(cloth);

    /* gold spools + needle */
    var gold = new THREE.MeshStandardMaterial({ color: 0xb08d57, metalness: 0.85, roughness: 0.28 });
    var thread = new THREE.MeshStandardMaterial({ color: 0x8c2f39, roughness: 0.6 });
    function spool(scale) {
      var g = new THREE.Group();
      var core = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.8, 28), thread);
      var f1 = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 32), gold);
      f1.position.y = 0.44;
      var f2 = f1.clone(); f2.position.y = -0.44;
      g.add(core, f1, f2);
      g.scale.setScalar(scale);
      return g;
    }
    var floaters = [];
    function place(obj, x, y, z, speed, phase) {
      obj.position.set(x, y, z);
      scene.add(obj);
      floaters.push({ o: obj, x: x, y: y, z: z, s: speed, p: phase });
    }
    place(spool(1.0), -4.4, 1.5, 1.0, 0.8, 0);
    place(spool(0.7), 4.6, -1.3, 0.6, 1.0, 2);
    if (!small) place(spool(0.55), 3.7, 2.2, -0.4, 0.6, 4);
    var needle = new THREE.Group();
    var shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.012, 3.2, 10), gold);
    var eye = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 8, 20), gold);
    eye.position.y = 1.5;
    needle.add(shaft, eye);
    needle.rotation.z = 0.9;
    place(needle, small ? -2.6 : -3.4, -1.9, 1.2, 0.7, 1);

    /* sizing */
    function resize() {
      var w = hero.clientWidth || 1, h = hero.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    if (window.ResizeObserver) new ResizeObserver(resize).observe(hero); else addEventListener('resize', resize);

    /* pointer */
    var tx = 0, ty = 0, mx = 0, my = 0;
    addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width) * 2 - 1;
      ty = -(((e.clientY - r.top) / r.height) * 2 - 1);
    }, { passive: true });

    function update(t) {
      var px = mx * 7, py = my * 4;
      for (var i = 0, n = pos.count; i < n; i++) {
        var x = base[i * 3], y = base[i * 3 + 1];
        var dx = x - px, dy = y - py;
        var bump = Math.exp(-(dx * dx + dy * dy) * 0.3) * 0.9;
        pos.array[i * 3 + 2] =
          Math.sin(x * 0.7 + t * 0.9) * 0.45 +
          Math.sin(y * 1.1 - t * 1.2 + x * 0.3) * 0.28 +
          Math.sin((x + y) * 1.6 + t * 1.7) * 0.08 + bump;
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
      for (var k = 0; k < floaters.length; k++) {
        var f = floaters[k];
        f.o.position.y = f.y + Math.sin(t * f.s + f.p) * 0.28;
        f.o.position.x = f.x + Math.cos(t * f.s * 0.7 + f.p) * 0.12;
        f.o.rotation.x = Math.sin(t * 0.5 + f.p) * 0.4 + 0.3;
        f.o.rotation.y = t * 0.45 * f.s + f.p;
      }
      var sy = Math.min(window.scrollY || 0, 900);
      cloth.rotation.x = -0.55 + sy * 0.0007;
      cloth.position.y = -0.6 + sy * 0.0012;
      camera.position.x = mx * 0.7;
      camera.position.y = my * 0.4;
      camera.lookAt(0, 0, 0);
    }

    var visible = true;
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0 }).observe(hero);
    }

    if (reduce) {
      update(2.2);
      renderer.render(scene, camera);
      canvas.classList.add('on');
      return;
    }

    var t0 = performance.now(), first = true;
    function frame(now) {
      requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      var t = (now - t0) / 1000;
      mx += (tx - mx) * 0.06;
      my += (ty - my) * 0.06;
      update(t);
      renderer.render(scene, camera);
      if (first) { first = false; canvas.classList.add('on'); }
    }
    requestAnimationFrame(frame);
  }
})();
