/* =====================================================================
   3D 360° preview for the extension configurator (three.js r147, UMD build).
   Exposes window.Scene3D = { init, update, setNight, setAutoRotate, preset }.
   Units are metres. The existing house facade sits at z = 0 and the
   extension grows towards +z into the garden.
   ===================================================================== */
(function () {
  const T = THREE;
  let renderer, scene, camera, controls, container;
  let sun, hemi, interiorLight, house, houseMats = [], ext, skyTex = {}, night = false;
  let anim = null;                    // camera tween
  const texCache = {}, pending = new Map();
  const H = 2.9, WALL = 0.3;          // wall height & thickness

  /* ---------- helpers ---------- */
  function loadTex(url, rx, ry) {
    let base = texCache[url];
    if (!base) {
      const clones = [];
      base = texCache[url] = new T.TextureLoader().load(url, () => { clones.forEach(c => c.needsUpdate = true); pending.delete(base); });
      pending.set(base, clones);
      base.encoding = T.sRGBEncoding;
    }
    const t = base.clone();
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.encoding = T.sRGBEncoding;
    t.anisotropy = 8;
    if (pending.has(base)) pending.get(base).push(t);
    return t;
  }
  function std(opts) { return new T.MeshStandardMaterial(Object.assign({ roughness: .85, metalness: 0 }, opts)); }
  function box(w, h, d, mat, x, y, z) {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
    return m;
  }
  function canvasTex(w, h, draw) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t;
  }
  function makeSky(top, mid, bottom) {
    return canvasTex(16, 512, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, top); gr.addColorStop(.55, mid); gr.addColorStop(1, bottom);
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    });
  }

  /* ---------- static world: lights, ground, house ---------- */
  function buildWorld() {
    skyTex.day = makeSky("#7fa6c8", "#cfdde6", "#eef1ee");
    skyTex.night = makeSky("#0b1426", "#2a3550", "#6d5a55");
    scene.background = skyTex.day;
    scene.fog = new T.Fog(0xdfe6ea, 28, 70);

    hemi = new T.HemisphereLight(0xdfeaf5, 0x6d7a55, .75);
    scene.add(hemi);
    sun = new T.DirectionalLight(0xfff3e0, 2.1);
    sun.position.set(9, 14, 12);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 50 });
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 4;
    scene.add(sun);

    // lawn
    const lawnTex = canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = "#6f8c4b"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 5000; i++) { g.fillStyle = `hsl(${85 + Math.random() * 20},${30 + Math.random() * 20}%,${28 + Math.random() * 16}%)`; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 3); }
    });
    lawnTex.wrapS = lawnTex.wrapT = T.RepeatWrapping; lawnTex.repeat.set(30, 30);
    const lawn = new T.Mesh(new T.PlaneGeometry(80, 80), std({ map: lawnTex, roughness: 1 }));
    lawn.rotation.x = -Math.PI / 2; lawn.receiveShadow = true; scene.add(lawn);

    // house (behind the extension)
    const plaster = canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = "#e7e2d9"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) { const v = 215 + Math.random() * 25; g.fillStyle = `rgba(${v},${v - 5},${v - 14},.35)`; g.fillRect(Math.random() * w, Math.random() * h, 1, 1); }
    });
    plaster.wrapS = plaster.wrapT = T.RepeatWrapping; plaster.repeat.set(5, 3);
    const hm = std({ map: plaster, roughness: .95, transparent: true });
    const cap = std({ color: 0x3b3b3b, roughness: .6, transparent: true });
    houseMats = [hm, cap];
    house = new T.Group();
    house.add(box(13, 6.4, 8, hm, 0, 3.2, -4));
    house.add(box(13.4, .25, 8.4, cap, 0, 6.5, -4));
    // upper windows
    const wf = std({ color: 0x2f3336, roughness: .5, transparent: true });
    const wg = new T.MeshPhysicalMaterial({ color: 0x8aa6b6, roughness: .08, metalness: .2, transparent: true, opacity: .9 });
    houseMats.push(wf, wg);
    [-2.2, 2.2].forEach(x => {
      house.add(box(1.5, 1.7, .12, wf, x, 4.4, .04));
      house.add(box(1.32, 1.52, .02, wg, x, 4.4, .11));
      house.add(box(.05, 1.52, .04, wf, x, 4.4, .12));
      house.add(box(1.7, .07, .25, cap, x, 3.5, .12));
    });
    house.traverse(o => { if (o.isMesh) o.material.depthWrite = true; });
    scene.add(house);

    // garden fences
    const fenceMat = std({ map: loadTex("images/cladding/wood-thermo.jpg", 4, 1), roughness: .9 });
    [-1, 1].forEach(s => scene.add(box(.06, 1.8, 11, fenceMat, s * 6.4, .9, 5.5)));

    // shrubs
    const leaf = std({ color: 0x5c7f42, roughness: 1 });
    [[-5.2, 6.8, 1], [-5.6, 3, .8], [5.3, 7.5, .9], [5.5, 2.2, .7], [-4.6, 9.4, .75]].forEach(([x, z, r]) => {
      const m = new T.Mesh(new T.SphereGeometry(r, 18, 14), leaf);
      m.scale.y = .8; m.position.set(x, r * .65, z); m.castShadow = true; scene.add(m);
    });

    interiorLight = new T.PointLight(0xffc98a, 0, 5.5, 2);
    scene.add(interiorLight);
  }

  /* ---------- the extension, rebuilt on every change ---------- */
  function disposeGroup(g) {
    g.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) [].concat(o.material).forEach(m => { if (m.map && !Object.values(texCache).includes(m.map)) m.map.dispose(); m.dispose(); });
    });
  }

  function buildExtension(c) {
    if (ext) { scene.remove(ext); disposeGroup(ext); }
    ext = new T.Group();
    const w = c.w, d = c.d, tile = c.tile;
    const plasterIn = std({ color: c.plastered ? 0xf2efe9 : 0xd7d0c3, roughness: .95 });
    const clad = (lx, ly) => std({ map: loadTex(c.cladImg, lx / tile, ly / tile), roughness: c.cladRough });

    // side walls: material order [+x, -x, +y, -y, +z, -z]
    const sideL = [plasterIn, clad(d, H), clad(d, .3), clad(d, .3), clad(WALL, H), clad(WALL, H)];
    const sideR = [clad(d, H), plasterIn, clad(d, .3), clad(d, .3), clad(WALL, H), clad(WALL, H)];
    ext.add(box(WALL, H, d, sideL, -w / 2 + WALL / 2, H / 2, d / 2));
    ext.add(box(WALL, H, d, sideR, w / 2 - WALL / 2, H / 2, d / 2));

    // front: two pillars + header above the glazing
    const p = Math.max(.35, w * .075), header = .42, ow = w - 2 * p, oh = H - header;
    const pillar = () => [clad(WALL, H), clad(WALL, H), clad(p, WALL), clad(p, WALL), clad(p, H), plasterIn];
    ext.add(box(p, H, WALL, pillar(), -w / 2 + p / 2, H / 2, d - WALL / 2));
    ext.add(box(p, H, WALL, pillar(), w / 2 - p / 2, H / 2, d - WALL / 2));
    ext.add(box(ow, header, WALL, [clad(WALL, header), clad(WALL, header), clad(ow, WALL), plasterIn, clad(ow, header), plasterIn], 0, H - header / 2, d - WALL / 2));

    // glazing
    const frameMat = std({ map: loadTex(c.frameImg, 1, 1), color: 0xffffff, roughness: c.frameMetal ? .35 : .55, metalness: c.frameMetal ? .55 : 0 });
    const glass = new T.MeshPhysicalMaterial({ color: night ? 0xffe2b5 : 0xb9d0dc, roughness: .04, metalness: .1, transparent: true, opacity: night ? .32 : .38, reflectivity: .9, clearcoat: 1, side: T.DoubleSide });
    const fw = c.slim ? .055 : .085, gz = d - WALL * .55;
    const panes = c.doors === "folding" ? Math.max(4, Math.round(ow / .95)) : c.doors === "sliding" ? 2 : c.doors === "fixed" ? 3 : 4;
    const pw = (ow - fw * (panes + 1)) / panes;
    const x0 = -ow / 2;
    ext.add(box(ow, fw, .09, frameMat, 0, oh - fw / 2, gz));          // head
    ext.add(box(ow, fw, .09, frameMat, 0, fw / 2, gz));               // sill
    for (let i = 0; i <= panes; i++) ext.add(box(fw, oh, .09, frameMat, x0 + fw / 2 + i * (pw + fw), oh / 2, gz));
    for (let i = 0; i < panes; i++) {
      const cx = x0 + fw + pw / 2 + i * (pw + fw);
      const g = new T.Mesh(new T.PlaneGeometry(pw, oh - 2 * fw), glass);
      g.position.set(cx, oh / 2, gz); ext.add(g);
      if (c.doors === "french" && (i === 0 || i === panes - 1)) ext.add(box(pw, fw * .8, .08, frameMat, cx, oh * .64, gz));
      const handle = (c.doors === "french" && (i === 1 || i === 2)) || (c.doors === "fixed" && i === 2) || (c.doors === "sliding" && i === 0);
      if (handle) {
        const hx = c.doors === "french" && i === 1 ? cx + pw / 2 - .07 : c.doors === "sliding" ? cx + pw / 2 - .1 : cx - pw / 2 + .07;
        ext.add(box(.025, .26, .04, std({ color: 0xc9c9c9, metalness: .9, roughness: .25 }), hx, 1.05, gz + .07));
      }
    }
    if (c.doors === "sliding") ext.add(box(fw * 1.4, oh, .14, frameMat, 0, oh / 2, gz - .02));

    // roof slab, trim
    const roofTop = std({ map: loadTex(c.roofImg, w / 1.6, d / 1.6), roughness: c.roof === "epdm" ? .7 : 1 });
    const ceiling = std({ color: c.ceilingPlastered ? 0xf7f5f0 : 0xd9d3c7, roughness: .95 });
    const trimMat = std({ map: loadTex(c.trimImg, 3, 1), roughness: .4, metalness: .5 });
    ext.add(box(w, .26, d, [trimMat, trimMat, roofTop, ceiling, trimMat, trimMat], 0, H + .13, d / 2));
    const tH = .22, tT = .06;
    ext.add(box(w + tT * 2, tH, tT, trimMat, 0, H + .16, d + tT / 2));
    ext.add(box(tT, tH, d, trimMat, -w / 2 - tT / 2, H + .16, d / 2));
    ext.add(box(tT, tH, d, trimMat, w / 2 + tT / 2, H + .16, d / 2));

    // roof windows
    const rimMat = std({ color: 0xececec, roughness: .5 });
    const skylight = x => {
      ext.add(box(1, .16, 1, rimMat, x, H + .34, d / 2));
      const g = new T.Mesh(new T.BoxGeometry(.86, .04, .86), glass); g.position.set(x, H + .43, d / 2); ext.add(g);
    };
    if (c.roofwin === "one") skylight(0);
    if (c.roofwin === "two") { skylight(-w * .22); skylight(w * .22); }
    if (c.roofwin === "lantern") {
      const lw = Math.min(w * .55, 2.6), ld = Math.min(d * .55, 1.8);
      ext.add(box(lw, .2, ld, rimMat, 0, H + .36, d / 2));
      const lan = new T.Group();
      const cone = new T.Mesh(new T.ConeGeometry(Math.SQRT1_2, .55, 4, 1, true), glass);
      cone.rotation.y = Math.PI / 4; lan.add(cone);
      const edges = new T.LineSegments(new T.EdgesGeometry(cone.geometry), new T.LineBasicMaterial({ color: c.frameColor }));
      edges.rotation.y = Math.PI / 4; lan.add(edges);
      lan.scale.set(lw * .98, 1, ld * .98); lan.position.set(0, H + .46 + .275, d / 2); ext.add(lan);
      for (let i = 1; i < 5; i++) {   // glazing bars
        const x = -lw / 2 + i * lw / 5;
        ext.add(box(.03, .03, ld * .98, std({ color: c.frameColor }), x, H + .47, d / 2));
      }
    }

    // overhang / canopy with spots
    if (c.overhang !== "none") {
      const ohMat = std({ map: loadTex(c.ohImg, w / 1.2, .6), roughness: .8 });
      const depthO = .75;
      ext.add(box(w + .1, .2, depthO, ohMat, 0, H - .02, d + depthO / 2));
      for (let i = 0; i < c.spots; i++) {
        const x = -w / 2 + w * (i + 1) / (c.spots + 1);
        const spot = new T.Mesh(new T.CylinderGeometry(.045, .045, .02, 16), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff1c9, emissiveIntensity: night ? 3 : .4 }));
        spot.position.set(x, H - .125, d + depthO / 2); ext.add(spot);
        if (night) {
          const sl = new T.SpotLight(0xffd9a0, 6, 5, .55, .6, 1.5);
          sl.position.set(x, H - .14, d + depthO / 2); sl.target.position.set(x, 0, d + .9);
          ext.add(sl); ext.add(sl.target);
        }
      }
    }

    // wall lights
    const lampMat = std({ color: 0x1d1d1d, roughness: .4, metalness: .4 });
    const glow = new T.MeshStandardMaterial({ color: 0xfff3d4, emissive: 0xffd28a, emissiveIntensity: night ? 4 : .3 });
    const lamp = x => {
      ext.add(box(.13, .3, .1, lampMat, x, 2.05, d + .05));
      ext.add(box(.08, .2, .02, glow, x, 2.05, d + .105));
      if (night) { const pl = new T.PointLight(0xffc986, 1.6, 3.2, 2); pl.position.set(x, 2.05, d + .3); ext.add(pl); }
    };
    if (c.light !== "none") lamp(-w / 2 + p / 2);
    if (c.light === "two") lamp(w / 2 - p / 2);

    // downpipe on the front-right corner
    const dp = std({ color: c.drainColor, roughness: c.drainZinc ? .35 : .5, metalness: c.drainZinc ? .6 : 0 });
    const pipe = new T.Mesh(new T.CylinderGeometry(.04, .04, H + .1, 14), dp);
    pipe.position.set(w / 2 + .1, (H + .1) / 2, d - .1); pipe.castShadow = true; ext.add(pipe);
    ext.add(box(.16, .1, .16, dp, w / 2 + .1, H + .12, d - .1));
    ext.add(box(.12, .06, .2, dp, w / 2 + .1, .05, d - .02));

    // socket & tap on the right wall
    if (c.socket) {
      ext.add(box(.03, .13, .11, std({ color: 0xf2f2f2, roughness: .4 }), w / 2 + .015, .65, d * .35));
    }
    if (c.tap) {
      ext.add(box(.08, .06, .06, std({ color: 0xb5b5b5, metalness: .8, roughness: .3 }), w / 2 + .04, .5, d * .6));
      const wheel = new T.Mesh(new T.TorusGeometry(.045, .012, 8, 20), std({ color: 0xc23b3b }));
      wheel.rotation.y = Math.PI / 2; wheel.position.set(w / 2 + .09, .56, d * .6); ext.add(wheel);
    }

    // interior: floor, rug, table
    const floor = new T.Mesh(new T.PlaneGeometry(w - 2 * WALL, d - WALL), std({ map: loadTex("images/cladding/pvc-oak.jpg", (w - .6) / 1.4, d / 1.4), roughness: .6 }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, .012, (d - WALL) / 2); floor.receiveShadow = true; ext.add(floor);
    const wood = std({ color: 0x5e4129, roughness: .6 });
    const tw = Math.min(1.8, w * .4);
    ext.add(box(tw, .05, .9, wood, 0, .75, d * .45));
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => ext.add(box(.05, .73, .05, wood, sx * (tw / 2 - .08), .365, d * .45 + sz * .38)));
    const pot = new T.Mesh(new T.SphereGeometry(.32, 16, 12), std({ color: 0x5d8a46, roughness: 1 }));
    pot.position.set(w / 2 - WALL - .45, .75, d * .3); ext.add(pot);
    ext.add(box(.3, .45, .3, std({ color: 0x2c2c2c }), w / 2 - WALL - .45, .22, d * .3));

    // patio in front
    const patio = new T.Mesh(new T.PlaneGeometry(w + 3, 3.2), std({ map: patioTex(w + 3, 3.2), roughness: .9 }));
    patio.rotation.x = -Math.PI / 2; patio.position.set(0, .006, d + 1.6); patio.receiveShadow = true; ext.add(patio);

    ext.traverse(o => { if (o.isMesh) { o.castShadow = o.material !== glass; o.receiveShadow = true; } });
    scene.add(ext);

    interiorLight.position.set(0, H - .5, d / 2);
    interiorLight.intensity = night ? 3 : 0;
  }

  let _patio;
  function patioTex(lx, ly) {
    if (!_patio) _patio = canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = "#b9b6ae"; g.fillRect(0, 0, w, h);
      for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
        const v = 196 + Math.random() * 18; g.fillStyle = `rgb(${v},${v - 3},${v - 9})`; g.fillRect(x * 128 + 3, y * 128 + 3, 122, 122);
      }
    });
    const t = _patio.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(lx / 1.2, ly / 1.2); return t;
  }

  /* ---------- lighting mood ---------- */
  function applyMood() {
    scene.background = night ? skyTex.night : skyTex.day;
    scene.fog.color.set(night ? 0x1a2236 : 0xdfe6ea);
    hemi.intensity = night ? .1 : .75;
    hemi.color.set(night ? 0x7d8db5 : 0xdfeaf5);
    sun.intensity = night ? .06 : 2.1;
    sun.color.set(night ? 0x8fa3d6 : 0xfff3e0);
    renderer.toneMappingExposure = 1.0;
  }

  /* ---------- camera ---------- */
  let lastD = 3;
  function targetFor(d) { return new T.Vector3(0, 1.35, d * .5); }
  const PRESETS = {
    front:  { az: 0,     pol: 1.22, dist: 1.0 },
    garden: { az: -.65,  pol: 1.18, dist: 1.05 },
    side:   { az: 1.25,  pol: 1.25, dist: .95 },
    top:    { az: -.35,  pol: .42,  dist: 1.15 },
    back:   { az: Math.PI * .92, pol: 1.15, dist: 1.0 },
  };
  function presetTo(name, instant) {
    const p = PRESETS[name] || PRESETS.garden;
    const tgt = targetFor(lastD);
    const r = distFor() * p.dist;
    const to = new T.Vector3(
      tgt.x + r * Math.sin(p.pol) * Math.sin(p.az),
      tgt.y + r * Math.cos(p.pol),
      tgt.z + r * Math.sin(p.pol) * Math.cos(p.az));
    if (instant) { camera.position.copy(to); controls.target.copy(tgt); controls.update(); return; }
    anim = { from: camera.position.clone(), to, fromT: controls.target.clone(), toT: tgt, t: 0 };
  }
  let lastW = 4.5;
  function distFor() { return Math.max(9, lastW * 1.6 + lastD * .8) * (container.clientWidth < container.clientHeight ? 1.35 : 1); }

  /* ---------- loop ---------- */
  function tick() {
    requestAnimationFrame(tick);
    if (anim) {
      anim.t = Math.min(1, anim.t + .035);
      const e = 1 - Math.pow(1 - anim.t, 3);
      camera.position.lerpVectors(anim.from, anim.to, e);
      controls.target.lerpVectors(anim.fromT, anim.toT, e);
      if (anim.t >= 1) anim = null;
    }
    controls.update();
    // ghost the house when the camera swings behind it, so the 360° orbit is never blocked
    const behind = camera.position.z < 1.2;
    houseMats.forEach(m => { const target = behind ? .12 : 1; m.opacity += (target - m.opacity) * .15; m.depthWrite = m.opacity > .9; });
    renderer.render(scene, camera);
  }

  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }

  /* ---------- public API ---------- */
  window.Scene3D = {
    supported() { try { const c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))); } catch (e) { return false; } },
    init(el, onInteract) {
      container = el;
      renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.outputEncoding = T.sRGBEncoding;
      renderer.toneMapping = T.ACESFilmicToneMapping;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = T.PCFSoftShadowMap;
      renderer.physicallyCorrectLights = false;
      renderer.domElement.className = "three";
      el.appendChild(renderer.domElement);
      scene = new T.Scene();
      camera = new T.PerspectiveCamera(34, 1, .1, 200);
      controls = new T.OrbitControls(camera, renderer.domElement);
      Object.assign(controls, { enableDamping: true, dampingFactor: .08, enablePan: false, minDistance: 4, maxDistance: 26, minPolarAngle: .15, maxPolarAngle: 1.5, autoRotateSpeed: 1.4, rotateSpeed: .7 });
      controls.addEventListener("start", () => { anim = null; onInteract && onInteract(); });
      buildWorld(); applyMood();
      new ResizeObserver(resize).observe(el); resize();
      tick();
    },
    update(cfg, framing) {
      const resized = cfg.w !== lastW || cfg.d !== lastD;
      lastW = cfg.w; lastD = cfg.d;
      buildExtension(cfg);
      if (framing === "init") presetTo("garden", true);
      else if (resized) { const tgt = targetFor(lastD); anim = { from: camera.position.clone(), to: camera.position.clone().add(tgt.clone().sub(controls.target)), fromT: controls.target.clone(), toT: tgt, t: 0 }; }
    },
    setNight(v, cfg) { night = v; applyMood(); if (cfg) buildExtension(cfg); },
    setAutoRotate(v) { controls.autoRotate = v; },
    preset(name) { controls.autoRotate = false; presetTo(name); },
    snapshot() { return renderer.domElement.toDataURL("image/jpeg", .9); },
  };
})();
