// Atelier isométrique : des blocs mats façon argile qui s'assemblent au défilement.
// Plan 1 : une pile (App, API, Données) et un bloc IA. Plan 2 : les couches se
// séparent et des paquets circulent entre elles. Plan 3 : les blocs s'effacent et de
// petits cubes forment trois colonnes de 4, 2 et 5, les repères affichés à côté.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { gsap } from 'gsap';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const C = {
  white: '#FFFFFF', clay: '#FFB59C', peri: '#B4C3FF', ink: '#2A2F3D', ember: '#FF7A50',
};
const SQ = Math.SQRT1_2;
// Axe horizontal de l'écran, au sol, pour une caméra placée en (1, 1, 1).
const along = (s, y) => new THREE.Vector3(s * SQ, y, -s * SQ);

const DEFS = [
  { key: 'db',  text: 'Données', size: [2.5, 0.8, 2.5], color: C.white, ink: C.ink,
    A: new THREE.Vector3(0, 0.4, 0),    B: along(0.95, 0.26) },
  { key: 'api', text: 'API',     size: [1.8, 0.8, 1.8], color: C.clay,  ink: '#7A2E14',
    A: new THREE.Vector3(0, 1.2, 0),    B: along(-1.3, 0.26) },
  { key: 'app', text: 'App',     size: [1.25, 0.9, 1.25], color: C.peri, ink: '#24348C',
    A: new THREE.Vector3(0, 2.05, 0),   B: along(-3.0, 0.3) },
  { key: 'ia',  text: 'IA',      size: [1.05, 1.05, 1.05], color: C.ink, ink: '#FFFFFF',
    A: new THREE.Vector3(2.1, 0.525, -0.9), B: along(2.85, 0.34) },
];
const COLUMNS = [ { n: 4, color: C.clay }, { n: 2, color: C.peri }, { n: 5, color: C.ink } ];

let renderer, scene, camera, world;
let width = innerWidth, height = innerHeight;
let target = 0, shown = 0, active = true, raf = 0, lastFrame = 0, lastInput = performance.now();
const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
const blocks = [], bits = [], packets = [];
let links, linkMat;
const clock = new THREE.Clock();
const screenRight = new THREE.Vector3(), screenUp = new THREE.Vector3();

const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function labelTexture(text, color) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = color;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const size = text.length > 4 ? 104 : 150;
  g.font = `500 ${size}px "Space Grotesk", system-ui, sans-serif`;
  g.fillText(text, 256, 262);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function material(color) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0 });
}

function makeBlock(def) {
  const [w, h, d] = def.size;
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, Math.min(w, h, d) * 0.16), material(def.color));
  mesh.castShadow = true; mesh.receiveShadow = true;
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 0.9, d * 0.9),
    new THREE.MeshBasicMaterial({ map: labelTexture(def.text, def.ink), transparent: true, depthWrite: false }),
  );
  // Le texte se lit dans l'axe de l'écran : le haut de la texture vise (-1, 0, -1).
  label.rotation.order = 'YXZ';
  label.rotation.set(-Math.PI / 2, Math.PI / 4, 0);
  label.position.y = h / 2 + 0.004;
  mesh.add(label);
  world.add(mesh);
  return { ...def, mesh, drop: reduce ? 0 : 7, phase: Math.random() * Math.PI * 2 };
}

function build() {
  scene = new THREE.Scene();
  world = new THREE.Group();
  scene.add(world);

  scene.add(new THREE.HemisphereLight('#ffffff', '#c7cddc', 1.55));
  const sun = new THREE.DirectionalLight('#ffffff', 2.1);
  sun.position.set(-4, 10, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -9; sun.shadow.camera.right = 9;
  sun.shadow.camera.top = 9; sun.shadow.camera.bottom = -9;
  sun.shadow.radius = 6;
  sun.shadow.bias = -0.0008;
  scene.add(sun);
  const rim = new THREE.DirectionalLight('#ffe6dc', 0.6);
  rim.position.set(6, 4, -5);
  scene.add(rim);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.11 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  world.add(ground);

  DEFS.forEach((def) => blocks.push(makeBlock(def)));

  // Petits cubes des repères : ils sortent du bloc Données et s'empilent.
  const bitGeo = new RoundedBoxGeometry(0.62, 0.56, 0.62, 4, 0.1);
  let i = 0;
  COLUMNS.forEach((col, j) => {
    const mat = material(col.color);
    for (let k = 0; k < col.n; k++) {
      const mesh = new THREE.Mesh(bitGeo, mat);
      mesh.castShadow = true; mesh.receiveShadow = true;
      mesh.scale.setScalar(0.001);
      world.add(mesh);
      bits.push({ mesh, index: i++, to: along((j - 1) * 1.45, 0.28 + k * 0.6) });
    }
  });

  // Liaisons pointillées et paquets qui circulent entre les couches (plan 2).
  const order = ['app', 'api', 'db', 'ia'].map((k) => DEFS.find((d) => d.key === k).B.clone().setY(0.02));
  linkMat = new THREE.LineDashedMaterial({ color: C.ink, dashSize: 0.16, gapSize: 0.12, transparent: true, opacity: 0 });
  links = new THREE.Line(new THREE.BufferGeometry().setFromPoints(order), linkMat);
  links.computeLineDistances();
  world.add(links);
  const route = new THREE.CatmullRomCurve3(order.map((p) => p.clone().setY(0.3)), false, 'catmullrom', 0.1);
  const packetGeo = new THREE.SphereGeometry(0.13, 20, 14);
  for (let p = 0; p < 3; p++) {
    const mesh = new THREE.Mesh(packetGeo, new THREE.MeshStandardMaterial({ color: C.ember, roughness: 0.4, emissive: C.ember, emissiveIntensity: 0.25 }));
    mesh.castShadow = true;
    mesh.scale.setScalar(0.001);
    world.add(mesh);
    packets.push({ mesh, offset: p / 3, route });
  }
}

function frame() {
  const aspect = width / height;
  const half = aspect >= 1 ? 5.2 : Math.max(5.2, 4.4 / aspect);
  camera.left = -half * aspect; camera.right = half * aspect;
  camera.top = half; camera.bottom = -half;
  camera.updateProjectionMatrix();
  screenRight.setFromMatrixColumn(camera.matrixWorld, 0);
  screenUp.setFromMatrixColumn(camera.matrixWorld, 1);
}

function resize() {
  width = innerWidth; height = innerHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio, width < 760 ? 1.5 : 2));
  renderer.setSize(width, height, false);
  frame();
  wake();
}

function update(time, dt) {
  const k = reduce ? 1 : 1 - Math.pow(0.9, dt * 60);
  shown += (target - shown) * (reduce ? 1 : 1 - Math.pow(0.82, dt * 60));
  mouse.sx += (mouse.x - mouse.sx) * k;
  mouse.sy += (mouse.y - mouse.sy) * k;
  const p = shown;
  const toB = ss(0.17, 0.32, p);           // la pile se sépare
  const toC = ss(0.54, 0.68, p);           // les blocs s'effacent
  const portrait = width / height < 1;

  // Placement à l'écran : l'objet laisse la place au texte de chaque plan.
  // Demi-largeur visible : on cale l'objet au centre de la moitié libre de l'écran.
  const halfW = camera.right;
  const sx = portrait ? 0 : halfW * (0.5 * (1 - toB) - 0.45 * toB * (1 - toC) + 0.42 * toC);
  const sy = portrait ? camera.top * (-0.64 * (1 - toB) + toB * (0.6 - 0.14 * toC)) : -0.3;
  world.position.copy(screenRight).multiplyScalar(sx).addScaledVector(screenUp, sy);
  world.rotation.y = mouse.sx * 0.12;
  world.rotation.x = mouse.sy * 0.03;

  for (const b of blocks) {
    const pos = b.A.clone().lerp(b.B, toB);
    pos.y += b.drop - toC * 2.6;
    if (!reduce) pos.y += Math.sin(time * 1.3 + b.phase) * 0.05 * (1 - toC);
    b.mesh.position.copy(pos);
    b.mesh.rotation.y = toB * (1 - toC) * Math.sin(b.phase) * 0.12;
    b.mesh.scale.setScalar(Math.max(0.001, (1 - 0.35 * toB) * (1 - toC)));
  }

  const flow = toB * (1 - ss(0.5, 0.56, p));
  linkMat.opacity = 0.38 * flow;
  linkMat.dashOffset = reduce ? 0 : -time * 0.6;
  links.visible = flow > 0.01;
  for (const pk of packets) {
    const t = reduce ? pk.offset : (time * 0.16 + pk.offset) % 1;
    pk.mesh.position.copy(pk.route.getPointAt(t));
    pk.mesh.scale.setScalar(Math.max(0.001, flow));
  }

  const source = new THREE.Vector3(0, 0.4, 0).lerp(DEFS[0].B, toB);
  for (const bit of bits) {
    const c = ss(0.6 + bit.index * 0.011, 0.68 + bit.index * 0.011, p);
    const pos = source.clone().lerp(bit.to, c);
    pos.y += Math.sin(c * Math.PI) * 1.6;
    bit.mesh.position.copy(pos);
    bit.mesh.rotation.y = (1 - c) * 1.2;
    bit.mesh.scale.setScalar(Math.max(0.001, c));
  }
}

function loop(now) {
  raf = 0;
  if (!active || document.hidden) return;
  const settling = Math.abs(target - shown) > 0.0005 || blocks.some((b) => b.drop > 0.001);
  const idle = now - lastInput > 4000;
  if (reduce && !settling) { render(now); return; }
  raf = requestAnimationFrame(loop);
  const fps = settling || !idle ? 60 : 24;
  if (lastFrame && now - lastFrame < 1000 / fps - 1) return;
  render(now);
}

function render(now) {
  const dt = Math.min(clock.getDelta(), 0.1);
  lastFrame = now;
  update(clock.elapsedTime, dt);
  renderer.render(scene, camera);
}

function wake() {
  if (renderer && active && !raf && !document.hidden) raf = requestAnimationFrame(loop);
}

export function setProgress(p) { target = Math.min(1, Math.max(0, p)); wake(); }
export function setActive(on) { active = on; if (on) { clock.getDelta(); wake(); } }

export function start(canvas) {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  camera.position.set(12, 12, 12);
  camera.lookAt(0, 0.8, 0);
  camera.updateMatrixWorld();

  build();
  resize();
  shown = target;

  addEventListener('resize', resize);
  addEventListener('pointermove', (e) => {
    mouse.x = (e.clientX / innerWidth) * 2 - 1;
    mouse.y = (e.clientY / innerHeight) * 2 - 1;
    lastInput = performance.now();
    wake();
  }, { passive: true });
  addEventListener('scroll', () => { lastInput = performance.now(); }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { clock.getDelta(); wake(); } });

  // Moment d'entrée : les blocs tombent et rebondissent l'un après l'autre.
  if (!reduce) {
    gsap.to(blocks, { drop: 0, duration: 1.1, ease: 'bounce.out', stagger: 0.14, delay: 0.25, onUpdate: wake });
  }
  wake();
  window.__iso = { setProgress, snap: (p) => { target = shown = p; wake(); } };
}
