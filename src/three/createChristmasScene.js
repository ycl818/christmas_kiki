import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { recipient, notes, gifts } from "../config.js";
export function createChristmasScene({
  host,
  header,
  footer,
  onProgress,
  onMessage,
  onFinalStart,
  onFinalReady,
  isPaused,
}) {
  const seen = new Set();
  let lit = false;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x08141e);
  scene.fog = new THREE.FogExp2(0x08141e, 0.038);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(
    Math.min(
      devicePixelRatio,
      matchMedia("(pointer: coarse)").matches ? 1 : 1.7,
    ),
  );
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  host.append(renderer.domElement);
  const canvas = renderer.domElement;
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(
    new UnrealBloomPass(new THREE.Vector2(1, 1), 0.65, 0.65, 0.78),
  );
  composer.addPass(new OutputPass());
  scene.add(new THREE.HemisphereLight(0xb5d8ed, 0x44331d, 2.1));
  function light(color, int, x, y, z) {
    const l = new THREE.PointLight(color, int, 30, 2);
    l.position.set(x, y, z);
    scene.add(l);
  }
  light(0xffd29a, 75, 3, 5, 5);
  light(0x9bc9ff, 60, -4, 4, -4);
  light(0xffb46a, 35, -3, 2, 3);
  const tree = new THREE.Group();
  scene.add(tree);
  const pick = [];
  const gold = new THREE.MeshStandardMaterial({
    color: 0xd9aa57,
    metalness: 0.68,
    roughness: 0.24,
  });
  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xd8e5e8,
    roughness: 0.85,
  });
  const wood = new THREE.MeshStandardMaterial({
    color: 0x6b412c,
    roughness: 0.9,
  });
  function mesh(geo, mat, x, y, z, parent = tree) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  mesh(new THREE.CylinderGeometry(2.15, 2.3, 0.22, 96), gold, 0, -0.17, 0);
  mesh(new THREE.CylinderGeometry(2.13, 2.13, 0.14, 96), snowMat, 0, 0.01, 0);
  mesh(new THREE.CylinderGeometry(0.12, 0.19, 0.65, 12), wood, 0, 0.38, 0);
  let seed = 712;
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const tau = Math.PI * 2;
  const dummy = new THREE.Object3D();
  const needleGeo = new THREE.ConeGeometry(0.025, 0.25, 4);
  needleGeo.translate(0, 0.125, 0);
  const needleMat = new THREE.MeshStandardMaterial({ roughness: 0.87 });
  const perTier = matchMedia("(pointer: coarse)").matches ? 800 : 2000;
  const needles = new THREE.InstancedMesh(needleGeo, needleMat, 12 * perTier);
  tree.add(needles);
  const color = new THREE.Color();
  let n = 0;
  function radius(y) {
    return Math.max(0.07, 1.65 * (1 - (y - 0.42) / 4.15));
  }
  for (let tier = 0; tier < 12; tier++) {
    let y0 = 0.45 + tier * 0.32;
    let r = radius(y0);
    for (let j = 0; j < perTier; j++) {
      let a = rand() * tau;
      let rr = r * Math.sqrt(rand()) * (0.88 + 0.14 * rand());
      let y = y0 + (1 - rr / r) * 0.44 + (rand() - 0.5) * 0.16;
      dummy.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr);
      let direction = new THREE.Vector3(
        Math.cos(a) * (0.4 + rand()),
        -0.12 + rand() * 0.65,
        Math.sin(a) * (0.4 + rand()),
      ).normalize();
      dummy.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        direction,
      );
      dummy.scale.set(
        0.7 + rand() * 0.7,
        0.65 + rand() * 0.9,
        0.7 + rand() * 0.7,
      );
      dummy.updateMatrix();
      needles.setMatrixAt(n, dummy.matrix);
      color.setHSL(
        0.39 + rand() * 0.07,
        0.37 + rand() * 0.34,
        0.12 + rand() * 0.17,
      );
      needles.setColorAt(n++, color);
    }
  }
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xffda91,
    emissive: 0xffb84d,
    emissiveIntensity: 3,
    roughness: 0.4,
  });
  const bulbCount = 180;
  const bulbs = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.025, 8, 6),
    bulbMat,
    bulbCount,
  );
  tree.add(bulbs);
  const wire = [];
  for (let i = 0; i < bulbCount; i++) {
    const t = i / Math.max(1, bulbCount - 1),
      y = 1.18 + t * 3.12,
      a = t * tau * 7.2,
      r = radius(y) + 0.08;
    dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(0.62 + rand() * 0.6);
    dummy.updateMatrix();
    bulbs.setMatrixAt(i, dummy.matrix);
    wire.push(dummy.position.clone());
  }
  tree.add(
    new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(wire),
      new THREE.LineBasicMaterial({
        color: 0x79603a,
        transparent: true,
        opacity: 0.35,
      }),
    ),
  );
  const ornaments = [];
  // One shared, crisp check-mark texture. The badge faces the camera as the tree rotates.
  const checkCanvas = document.createElement("canvas");
  checkCanvas.width = checkCanvas.height = 128;
  const cc = checkCanvas.getContext("2d");
  cc.beginPath();
  cc.arc(64, 64, 52, 0, Math.PI * 2);
  cc.fillStyle = "#164b3c";
  cc.fill();
  cc.lineWidth = 7;
  cc.strokeStyle = "#f5d78e";
  cc.stroke();
  cc.beginPath();
  cc.moveTo(37, 65);
  cc.lineTo(56, 84);
  cc.lineTo(92, 44);
  cc.lineWidth = 11;
  cc.lineCap = "round";
  cc.lineJoin = "round";
  cc.strokeStyle = "#fff0bd";
  cc.stroke();
  const checkTexture = new THREE.CanvasTexture(checkCanvas);
  checkTexture.colorSpace = THREE.SRGBColorSpace;
  const ballGeo = new THREE.SphereGeometry(0.145, 28, 20);
  notes.forEach((note, i) => {
    let y = 0.8 + Math.floor(i / 3) * 1.05 + (i % 3) * 0.12,
      a = i * 2.4 + 0.65,
      r = radius(y) + 0.095;
    const m = mesh(
      ballGeo,
      new THREE.MeshStandardMaterial({
        color: [0xa83745, 0xe9c47d, 0xeadbd1][i % 3],
        metalness: 0.55,
        roughness: 0.21,
        emissive: 0x684018,
        emissiveIntensity: 0,
      }),
      Math.cos(a) * r,
      y,
      Math.sin(a) * r,
    );
    m.userData = { type: "n", i };
    pick.push(m);
    ornaments.push(m);
    const badge = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: checkTexture,
        transparent: true,
        depthTest: true,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    badge.scale.set(0.23, 0.23, 1);
    badge.position.copy(m.position);
    badge.position.y += 0.24;
    badge.visible = false;
    tree.add(badge);
    m.userData.badge = badge;
    mesh(
      new THREE.CylinderGeometry(0.045, 0.05, 0.055, 12),
      gold,
      m.position.x,
      y + 0.15,
      m.position.z,
    );
  });
  const giftObjects = [];
  const bursts = [];
  gifts.forEach((g, i) => {
    let a = (i * tau) / 3 + 0.3,
      r = 1.56;
    let group = new THREE.Group();
    group.position.set(Math.sin(a) * r, 0.1, Math.cos(a) * r);
    group.rotation.y = a;
    tree.add(group);
    let w = 0.48 + i * 0.035,
      h = 0.38 + i * 0.035;
    let mat = new THREE.MeshStandardMaterial({
      color: [0x9c3547, 0xc3a36c, 0x34695c][i],
      roughness: 0.45,
      metalness: 0.13,
    });
    mesh(new THREE.BoxGeometry(w, h, w), mat, 0, h / 2, 0, group);
    const lid = new THREE.Group();
    lid.position.y = h;
    group.add(lid);
    mesh(new THREE.BoxGeometry(w + 0.045, 0.085, w + 0.045), mat, 0, 0, 0, lid);
    const ribbon = new THREE.Group();
    lid.add(ribbon);
    for (const [sx, sz] of [
      [0.08, w + 0.05],
      [w + 0.05, 0.08],
    ])
      mesh(new THREE.BoxGeometry(sx, 0.019, sz), gold, 0, 0.053, 0, ribbon);
    const bands = new THREE.Group();
    group.add(bands);
    mesh(new THREE.BoxGeometry(0.08, h, w + 0.01), gold, 0, h / 2, 0, bands);
    mesh(new THREE.BoxGeometry(w + 0.01, h, 0.08), gold, 0, h / 2, 0, bands);
    for (const sign of [-1, 1]) {
      let bow = mesh(
        new THREE.TorusGeometry(0.1, 0.021, 8, 20),
        gold,
        sign * 0.09,
        0.115,
        0,
        ribbon,
      );
      bow.rotation.z = sign * 0.4;
      bow.scale.y = 0.55;
    }
    group.traverse((o) => {
      if (o.isMesh) {
        o.userData = { type: "g", i };
        pick.push(o);
      }
    });
    giftObjects.push({ group, lid, ribbon, bands, h, t: -1, done: false });
  });
  // A cream-white plush bunny with long floppy ears, inspired by Kiki's toy.
  const plushCream = new THREE.MeshStandardMaterial({
    color: 0xf5eee4,
    roughness: 0.95,
  });
  const plushWhite = new THREE.MeshStandardMaterial({
    color: 0xfffaf1,
    roughness: 0.93,
  });
  const plushPink = new THREE.MeshStandardMaterial({
    color: 0xe0b4ae,
    roughness: 0.82,
  });
  const plushBrown = new THREE.MeshStandardMaterial({
    color: 0xb5916d,
    roughness: 0.94,
  });
  const plushDarkBrown = new THREE.MeshStandardMaterial({
    color: 0x6d503b,
    roughness: 0.92,
  });
  const plushPaw = new THREE.MeshStandardMaterial({
    color: 0x7d6248,
    roughness: 0.92,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x221c1a,
    roughness: 0.18,
  });
  const sph = new THREE.SphereGeometry(1, 24, 16);
  function plushEll(mat, x, y, z, sx, sy, sz, parent) {
    let m = mesh(sph, mat, x, y, z, parent);
    m.scale.set(sx, sy, sz);
    return m;
  }
  const bunny = new THREE.Group();
  bunny.position.set(-1.05, 0.08, 1.38);
  bunny.rotation.y = 0.2;
  tree.add(bunny);
  plushEll(plushCream, 0, 0.22, 0, 0.22, 0.28, 0.17, bunny);
  plushEll(plushWhite, 0, 0.23, 0.12, 0.15, 0.19, 0.09, bunny);
  plushEll(plushCream, -0.11, 0.06, 0.06, 0.08, 0.15, 0.08, bunny);
  plushEll(plushCream, 0.11, 0.06, 0.06, 0.08, 0.15, 0.08, bunny);
  plushEll(plushWhite, -0.09, 0.03, 0.13, 0.08, 0.05, 0.06, bunny);
  plushEll(plushWhite, 0.09, 0.03, 0.13, 0.08, 0.05, 0.06, bunny);
  const bunnyHead = new THREE.Group();
  bunnyHead.position.set(0, 0.49, 0.03);
  bunny.add(bunnyHead);
  plushEll(plushCream, 0, 0, 0, 0.23, 0.2, 0.21, bunnyHead);
  plushEll(plushWhite, 0, -0.01, 0.14, 0.13, 0.11, 0.08, bunnyHead);
  plushEll(plushPink, 0, -0.03, 0.215, 0.028, 0.018, 0.018, bunnyHead);
  const bunnyEarL = new THREE.Group();
  bunnyEarL.position.set(-0.195, 0.12, -0.015);
  bunnyHead.add(bunnyEarL);
  plushEll(plushCream, 0, -0.29, 0.015, 0.093, 0.35, 0.072, bunnyEarL);
  plushEll(plushPink, 0.01, -0.3, 0.072, 0.038, 0.25, 0.023, bunnyEarL);
  const bunnyEarR = new THREE.Group();
  bunnyEarR.position.set(0.195, 0.12, -0.015);
  bunnyHead.add(bunnyEarR);
  plushEll(plushCream, 0, -0.29, 0.015, 0.093, 0.35, 0.072, bunnyEarR);
  plushEll(plushPink, -0.01, -0.3, 0.072, 0.038, 0.25, 0.023, bunnyEarR);
  const bunnyEyes = [-1, 1].map((side) =>
    plushEll(eyeMat, side * 0.075, 0.03, 0.18, 0.025, 0.035, 0.018, bunnyHead),
  );
  for (const side of [-1, 1]) {
    plushEll(plushCream, side * 0.19, 0.15, -0.01, 0.09, 0.11, 0.1, bunny);
    plushEll(plushWhite, side * 0.18, 0.07, 0.1, 0.06, 0.05, 0.04, bunny);
  }
  bunny.traverse((o) => {
    if (o.isMesh) {
      o.userData = { type: "bunny" };
      pick.push(o);
    }
  });
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    let a = Math.PI / 2 + (i * Math.PI) / 5,
      r = i % 2 ? 0.13 : 0.3;
    let x = Math.cos(a) * r,
      y = Math.sin(a) * r;
    i ? shape.lineTo(x, y) : shape.moveTo(x, y);
  }
  shape.closePath();
  const star = mesh(
    new THREE.ExtrudeGeometry(shape, {
      depth: 0.065,
      bevelEnabled: true,
      bevelSize: 0.018,
      bevelThickness: 0.018,
      bevelSegments: 2,
    }),
    new THREE.MeshStandardMaterial({
      color: 0xffd278,
      metalness: 0.45,
      roughness: 0.3,
      emissive: 0xffb345,
      emissiveIntensity: 1.5,
    }),
    0,
    4.65,
    0,
  );
  star.userData = { type: "s" };
  pick.push(star);
  const starEyeMat = new THREE.MeshStandardMaterial({
    color: 0x2a2117,
    roughness: 0.72,
  });
  const starSmileMat = new THREE.MeshStandardMaterial({
    color: 0x2a2117,
    roughness: 0.72,
  });
  const eyeGeo = new THREE.SphereGeometry(0.022, 12, 10);
  const starLeftEye = mesh(eyeGeo, starEyeMat, -0.075, 0.04, 0.078, star);
  starLeftEye.scale.set(1.0, 1.15, 0.7);
  const starRightEye = mesh(eyeGeo, starEyeMat, 0.075, 0.04, 0.078, star);
  starRightEye.scale.set(1.0, 1.15, 0.7);
  const smileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.09, -0.03, 0.08),
    new THREE.Vector3(-0.03, -0.08, 0.08),
    new THREE.Vector3(0.03, -0.08, 0.08),
    new THREE.Vector3(0.09, -0.03, 0.08),
  ]);
  const starSmile = mesh(
    new THREE.TubeGeometry(smileCurve, 20, 0.01, 8, false),
    starSmileMat,
    0,
    0,
    0,
    star,
  );
  // Soft circular snow sprites, entirely procedural.
  const texCanvas = document.createElement("canvas");
  texCanvas.width = texCanvas.height = 64;
  const ctx = texCanvas.getContext("2d");
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.35, "rgba(255,255,255,.8)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const texture = new THREE.CanvasTexture(texCanvas);
  const snowN = matchMedia("(pointer: coarse)").matches ? 350 : 900,
    positions = new Float32Array(snowN * 3),
    speeds = [];
  for (let i = 0; i < snowN; i++) {
    positions.set(
      [(rand() - 0.5) * 18, rand() * 12 - 2, (rand() - 0.5) * 14],
      i * 3,
    );
    speeds.push(0.25 + rand() * 0.7);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  scene.add(
    new THREE.Points(
      sg,
      new THREE.PointsMaterial({
        color: 0xe7f4ff,
        size: 0.075,
        map: texture,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      }),
    ),
  );
  const bg = new Float32Array(450 * 3);
  for (let i = 0; i < 450; i++)
    bg.set([(rand() - 0.5) * 40, rand() * 22 - 6, -12 - rand() * 15], i * 3);
  const bgGeo = new THREE.BufferGeometry();
  bgGeo.setAttribute("position", new THREE.BufferAttribute(bg, 3));
  scene.add(
    new THREE.Points(
      bgGeo,
      new THREE.PointsMaterial({
        color: 0xffdfaa,
        size: 0.085,
        map: texture,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      }),
    ),
  );
  let distance = 11,
    entered = false,
    enterTime = 0,
    finalTime = 0,
    opening = false;
  function resize() {
    const w = innerWidth;
    const top = Math.ceil(header.getBoundingClientRect().bottom + 12);
    const bottom = Math.floor(footer.getBoundingClientRect().top - 10);
    const h = Math.max(100, bottom - top);
    host.style.setProperty("--scene-top", top + "px");
    host.style.setProperty("--scene-height", h + "px");
    camera.aspect = w / h;
    distance = Math.max(
      10.8,
      5.35 / (2 * Math.tan(THREE.MathUtils.degToRad(19)) * camera.aspect),
    );
    camera.position.set(0, 3.65, distance);
    camera.lookAt(0, 2.38, 0);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    composer.setSize(w, h);
  }
  addEventListener("resize", resize);
  resize();
  function update() {
    onProgress({
      balls: notes.filter((_, i) => seen.has("n" + i)).length,
      gifts: gifts.filter((_, i) => seen.has("g" + i)).length,
    });
  }
  function show(symbol, chapter, heading, message) {
    onMessage({ symbol, chapter, heading, message });
  }
  function burstAt(group) {
    const center = group.getWorldPosition(new THREE.Vector3());
    const count = 180,
      arr = new Float32Array(count * 3),
      vel = [];
    for (let i = 0; i < count; i++) {
      arr.set([center.x, center.y + 0.35, center.z], i * 3);
      vel.push(
        new THREE.Vector3(
          (rand() - 0.5) * 2.6,
          1 + rand() * 2.5,
          (rand() - 0.5) * 2.6,
        ),
      );
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffd17a,
      size: 0.085,
      map: texture,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pts = new THREE.Points(geo, mat);
    scene.add(pts);
    bursts.push({ pts, arr, vel, age: 0 });
  }
  let morph = null;
  function beginFinal() {
    if (lit) return;
    lit = true;
    finalTime = performance.now();
    const count = matchMedia("(pointer: coarse)").matches ? 3500 : 8500,
      from = new Float32Array(count * 3),
      to = new Float32Array(count * 3),
      arr = new Float32Array(count * 3);
    const c = document.createElement("canvas");
    c.width = 900;
    c.height = 300;
    const x = c.getContext("2d");
    x.font = "italic 230px Georgia";
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillStyle = "white";
    x.fillText(recipient, 450, 150);
    const pixels = x.getImageData(0, 0, 900, 300).data,
      spots = [];
    for (let yy = 0; yy < 300; yy += 2)
      for (let xx = 0; xx < 900; xx += 2)
        if (pixels[(yy * 900 + xx) * 4 + 3] > 100) spots.push([xx, yy]);
    let m = new THREE.Matrix4();
    tree.updateMatrixWorld(true);
    for (let i = 0; i < count; i++) {
      needles.getMatrixAt(Math.floor(rand() * needles.count), m);
      const v = new THREE.Vector3()
        .setFromMatrixPosition(m)
        .applyMatrix4(tree.matrixWorld);
      from.set([v.x, v.y, v.z], i * 3);
      const q = spots[Math.floor(rand() * spots.length)];
      to.set(
        [
          (q[0] - 450) * 0.0072,
          2.45 + (150 - q[1]) * 0.0072,
          (rand() - 0.5) * 0.12,
        ],
        i * 3,
      );
    }
    arr.set(from);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    const pts = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        color: 0xffcf75,
        size: 0.055,
        map: texture,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    pts.frustumCulled = false;
    scene.add(pts);
    tree.visible = false;
    morph = { pts, arr, from, to, count };
    onFinalStart();
  }
  function select(p) {
    if (!entered || performance.now() - enterTime < 3200 || lit || opening)
      return;
    if (p.type === "bunny") {
      show(
        "🐰",
        "LITTLE BUNNY",
        "For Kiki",
        "這隻小白兔在樹下陪著妳，\n也替妳守著溫柔的聖誕願望🌟",
      );
      return;
    }
    if (p.type === "n") {
      seen.add("n" + p.i);
      const ball = ornaments[p.i];
      ball.material.color.setHex(0x24866a);
      ball.material.emissive.setHex(0x126747);
      ball.material.emissiveIntensity = 0.4;
      ball.material.metalness = 0.25;
      ball.material.roughness = 0.34;
      ball.userData.badge.visible = true;
      show("✧", "A LITTLE THOUGHT · " + (p.i + 1), "Just for you", notes[p.i]);
    } else if (p.type === "g") {
      const g = giftObjects[p.i];
      if (g.done) {
        show(gifts[p.i][0], "SECRET DELIVERY", gifts[p.i][1], gifts[p.i][2]);
        return;
      }
      opening = true;
      g.t = 0;
      g.done = false;
    } else if (seen.size < notes.length + gifts.length) {
      show(
        "☆",
        "ONE LAST WISH",
        "Almost there",
        "還有 " +
          (notes.length + gifts.length - seen.size) +
          " 個小驚喜等妳發現。\n全部找到後，再回來點亮這顆星星吧。",
      );
    } else {
      beginFinal();
    }
    if (!lit) update();
  }
  const ray = new THREE.Raycaster();
  let drag = null;
  let target = 0;
  canvas.addEventListener("pointerdown", (e) => {
    drag = {
      x: e.clientX,
      y: e.clientY,
      last: e.clientX,
      moved: false,
      id: e.pointerId,
    };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6)
      drag.moved = true;
    if (drag.moved) target += (e.clientX - drag.last) * 0.009;
    drag.last = e.clientX;
  });
  canvas.addEventListener("pointerup", (e) => {
    if (drag && drag.id === e.pointerId && !drag.moved) {
      const bounds = canvas.getBoundingClientRect();
      ray.setFromCamera(
        new THREE.Vector2(
          ((e.clientX - bounds.left) / bounds.width) * 2 - 1,
          1 - ((e.clientY - bounds.top) / bounds.height) * 2,
        ),
        camera,
      );
      let hits = ray.intersectObjects(pick, false);
      if (hits.length) select(hits[0].object.userData);
    }
    drag = null;
  });
  canvas.addEventListener("pointercancel", () => (drag = null));
  let raf,
    finalShown = false;
  let last = performance.now();
  function frame(now) {
    raf = requestAnimationFrame(frame);
    let dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (entered && !lit && !drag && !opening && !isPaused())
      target += dt * 0.12;
    const introT = entered ? Math.min(1, (now - enterTime) / 3e3) : 0;
    const ease = 1 - (1 - introT) ** 3;
    camera.position.set(
      (1 - ease) * 2.1,
      3.65 + (1 - ease) * 2,
      distance + (1 - ease) * 26,
    );
    camera.lookAt(0, 2.38, 0);
    if (lit) {
      camera.position.set(0, 3.65, distance);
      camera.lookAt(0, 2.38, 0);
    }
    star.scale.setScalar(1 + 0.035 * Math.sin(now * 0.0022));
    starLeftEye.scale.y =
      1.15 - 0.18 * Math.max(0, Math.sin(now * 0.0013 + 0.5));
    starRightEye.scale.y =
      1.15 - 0.18 * Math.max(0, Math.sin(now * 0.0013 + 0.5));
    bunny.position.y = 0.08 + Math.sin(now * 0.0017) * 0.018;
    bunnyHead.rotation.z = Math.sin(now * 0.0013) * 0.06;
    bunnyHead.rotation.x = Math.sin(now * 0.0018) * 0.03;
    bunnyEarL.rotation.z = -0.15 + Math.sin(now * 0.0019) * 0.055;
    bunnyEarR.rotation.z = 0.15 - Math.sin(now * 0.0019 + 0.8) * 0.055;
    bunnyEarL.rotation.x = 0.09 + Math.sin(now * 0.0014) * 0.04;
    bunnyEarR.rotation.x = 0.09 + Math.sin(now * 0.0015 + 0.4) * 0.04;
    const bunnyBlink =
      0.035 * (1 - 0.93 * Math.pow(Math.max(0, Math.sin(now * 0.0012)), 80));
    bunnyEyes.forEach((e) => (e.scale.y = bunnyBlink));
    giftObjects.forEach((g, i) => {
      if (g.t < 0 || g.done) return;
      g.t += dt;
      const a = Math.min(1, g.t / 0.55),
        b = Math.max(0, Math.min(1, (g.t - 0.35) / 0.9));
      g.ribbon.scale.setScalar(Math.max(0.001, 1 - a));
      g.bands.scale.setScalar(Math.max(0.001, 1 - a));
      g.lid.position.y = g.h + 0.65 * (1 - (1 - b) ** 3);
      g.lid.rotation.z = b * 0.65;
      if (g.t > 0.65 && !g.burst) {
        g.burst = true;
        burstAt(g.group);
      }
      if (g.t > 1.65) {
        g.done = true;
        opening = false;
        seen.add("g" + i);
        update();
        show(gifts[i][0], "SECRET DELIVERY", gifts[i][1], gifts[i][2]);
      }
    });
    for (let j = bursts.length - 1; j >= 0; j--) {
      const b = bursts[j];
      b.age += dt;
      for (let i = 0; i < b.vel.length; i++) {
        b.vel[i].y -= dt * 1.5;
        for (let k = 0; k < 3; k++)
          b.arr[i * 3 + k] += b.vel[i].getComponent(k) * dt;
      }
      b.pts.geometry.attributes.position.needsUpdate = true;
      b.pts.material.opacity = Math.max(0, 1 - b.age / 2.3);
      if (b.age > 2.3) {
        scene.remove(b.pts);
        b.pts.geometry.dispose();
        b.pts.material.dispose();
        bursts.splice(j, 1);
      }
    }
    if (morph) {
      const t = Math.min(1, (now - finalTime) / 4500),
        q = t * t * (3 - 2 * t);
      for (let i = 0; i < morph.count; i++) {
        for (let k = 0; k < 3; k++) {
          const n = i * 3 + k;
          morph.arr[n] =
            morph.from[n] * (1 - q) +
            morph.to[n] * q +
            Math.sin(i * 1.7 + k * 2 + now * 0.001) *
              Math.sin(Math.PI * t) *
              1.15;
        }
      }
      morph.pts.geometry.attributes.position.needsUpdate = true;
      if (t === 1 && !finalShown) {
        finalShown = true;
        onFinalReady();
      }
    }
    tree.rotation.y += (target - tree.rotation.y) * Math.min(1, dt * 12);
    star.rotation.y = -tree.rotation.y;
    if (!lit) {
      tree.updateMatrixWorld(true);
      const camLocal = tree.worldToLocal(camera.position.clone());
      ornaments.forEach((ball) => {
        const badge = ball.userData.badge;
        if (!badge.visible) return;
        const facing = camLocal.clone().sub(ball.position).normalize();
        badge.position.copy(ball.position).addScaledVector(facing, 0.16);
        badge.position.y += 0.12;
      });
    }
    star.material.emissiveIntensity = lit
      ? 5
      : 1.5 + 0.25 * Math.sin(now * 0.002);
    if (!lit)
      ornaments.forEach((ball, i) => {
        if (!seen.has("n" + i))
          ball.material.emissiveIntensity =
            0.28 + 0.23 * (1 + Math.sin(now * 0.003 + i * 0.65));
      });
    bulbMat.emissiveIntensity = 2.6 + 0.4 * Math.sin(now * 0.0015);
    for (let i = 0; i < snowN; i++) {
      positions[i * 3 + 1] -= speeds[i] * dt;
      positions[i * 3] += 0.13 * Math.sin(now * 0.0007 + i) * dt;
      if (positions[i * 3 + 1] < -2) positions[i * 3 + 1] = 10;
    }
    sg.attributes.position.needsUpdate = true;
    composer.render();
  }
  raf = requestAnimationFrame(frame);
  update();
  return {
    enter() {
      entered = true;
      enterTime = performance.now();
    },
    resize,
    dispose() {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      const geometries = new Set(),
        materials = new Set(),
        textures = new Set();
      scene.traverse((o) => {
        if (o.geometry) geometries.add(o.geometry);
        if (o.material) {
          for (const m of [o.material].flat()) {
            materials.add(m);
            for (const v of Object.values(m)) if (v?.isTexture) textures.add(v);
          }
        }
      });
      geometries.forEach((g) => g.dispose());
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
      composer.passes.forEach((p) => p.dispose?.());
      composer.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
