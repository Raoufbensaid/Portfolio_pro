// Ouverture en verre et chrome. Plan 1 : quatre modules en verre (Web, Mobile, Logiciel,
// Analyse) tournent en orbite autour d'un socle chromé. Plan 2 : ils plongent et s'emboîtent
// dans le socle, une onde part à chaque arrivée, des paquets circulent depuis le cœur.
// Puis l'objet s'efface (main.js) : le plan 3 montre les 19 applications.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { gsap } from 'gsap';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;

// Plans de main.js : 0, 0.4 et 1. Chaque fenêtre ci-dessous est calée dessus.
const W = {
  dock: (i) => [0.03 + i * 0.05, 0.2 + i * 0.05], // emboîtement, module par module
  turn: [0.2, 0.38],                                // l'ensemble pivote vers le plan 2
  flow: [0.3, 0.4, 0.55, 0.62],                     // paquets visibles autour du plan 2
  toC: [0.5, 0.78],                                 // passage au plan 3
};

const SURF = { peri: '#9DB0FF', clay: '#FFAF92', grey: '#D5D9E4', ember: '#FF9670' };
const S = 1.18, H = 0.66, DY = 0.5 + H / 2;
const DEFS = [
  { key: 'web', text: 'Web', tint: SURF.peri, ink: '#1F2E86', dock: [-0.86, DY, 0.86], ang: 0, h: 1.9 },
  { key: 'mobile', text: 'Mobile', tint: SURF.clay, ink: '#7A2E14', dock: [0.86, DY, 0.86], ang: Math.PI / 2, h: 2.5 },
  { key: 'soft', text: 'Logiciel', tint: SURF.grey, ink: '#22283A', dock: [-0.86, DY, -0.86], ang: Math.PI, h: 2.2 },
  { key: 'data', text: 'Analyse', tint: SURF.ember, ink: '#7A2E14', dock: [0.86, DY, -0.86], ang: Math.PI * 1.5, h: 1.6 },
];
const AZ = Math.atan2(8, 9); // azimut de la caméra au plan 1 : les étiquettes se lisent de face

let renderer, scene, camera, world, core, coreGlow, coreLight, gridMat, cursorLight, emberGlow;
let width = innerWidth, height = innerHeight;
let target = 0, active = true, raf = 0, simT = 0;
// Qualité adaptée à la machine : on mesure le rythme réel des images et, s'il est trop lent,
// on allège par paliers (tampon du verre, puis résolution, puis une image sur deux).
// Une machine rapide garde la qualité maximale ; une machine modeste garde un défilement fluide.
const Q = { dpr: 1, max: 1, min: 0.75, rtScale: 1, rt: null, skip: false, odd: false, last: 0, gaps: [], warm: 45 };
// Le palier trouvé est gardé pour la visite suivante : pas besoin de le chercher à nouveau.
const SAVED = (() => { try { return JSON.parse(localStorage.getItem('iso-q')) || null; } catch { return null; } })();
const mods = [], ripples = [], links = [], packets = [];
let linkMat, rippleIdx = 0;
const clock = new THREE.Clock();
const intro = { v: reduce ? 1 : 0 };

const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const win = (w, x) => ss(w[0], w[1], x);
const lerp = (x, y, t) => x + (y - x) * t;
const backOut = (t) => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
// Ressort amorti : la valeur suit sa cible avec inertie (k = raideur, c = amortissement).
const spring = (s, to, k, c, dt) => { if (reduce) { s.x = to; s.v = 0; return; } s.v += (k * (to - s.x) - c * s.v) * dt; s.x += s.v * dt; };
const prog = { x: 0, v: 0 };
const tilt = { x: { x: 0, v: 0 }, y: { x: 0, v: 0 } };
const pointer = { x: 0.2, y: -0.2 };
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
let hovered = null;

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function label(text, color, w) {
  const map = canvasTex(512, 256, (g) => {
    g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '500 104px "Space Grotesk", system-ui, sans-serif'; g.fillText(text, 256, 132);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }));
  m.rotation.order = 'YXZ'; m.rotation.set(-Math.PI / 2, AZ, 0);
  return m;
}

function build() {
  scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
  scene.environmentIntensity = 0.9;

  camera = new THREE.PerspectiveCamera(30, 1, 0.1, 120);

  scene.add(new THREE.HemisphereLight('#ffffff', '#cfd4e2', 0.45));
  const sun = new THREE.DirectionalLight('#ffffff', 2.0);
  sun.position.set(-5, 12, 6); sun.castShadow = true;
  sun.shadow.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  sun.shadow.radius = 10; sun.shadow.bias = -0.0005;
  scene.add(sun);
  // Deux lumières colorées teintent les reflets du chrome ; une troisième suit le curseur.
  const rimPeri = new THREE.PointLight('#9FB2FF', 26, 14); rimPeri.position.set(-5, 3, -2); scene.add(rimPeri);
  const rimClay = new THREE.PointLight('#FFB08F', 22, 14); rimClay.position.set(5, 2.5, 3); scene.add(rimClay);
  cursorLight = new THREE.PointLight('#ffffff', 16, 12); scene.add(cursorLight);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.13 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  world = new THREE.Group(); scene.add(world);

  const chrome = new THREE.MeshPhysicalMaterial({ color: '#EEF0F5', metalness: 1, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.06 });
  const smoked = new THREE.MeshPhysicalMaterial({ color: '#ffffff', transmission: 1, roughness: 0.18, thickness: 0.5, ior: 1.5,
    attenuationColor: new THREE.Color('#3B4157'), attenuationDistance: 0.55, clearcoat: 1, clearcoatRoughness: 0.04 });
  const glass = (tint) => new THREE.MeshPhysicalMaterial({
    color: '#ffffff', transmission: 1, roughness: 0.03, thickness: 1.1, ior: 1.5, dispersion: coarse ? 0 : 3,
    attenuationColor: new THREE.Color(tint), attenuationDistance: 2.2,
    iridescence: 0.45, iridescenceIOR: 1.3, iridescenceThicknessRange: [120, 420],
    clearcoat: 1, clearcoatRoughness: 0.03,
  });
  const matte = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.3 });
  emberGlow = new THREE.MeshStandardMaterial({ color: '#FF7A50', emissive: '#FF6A3A', emissiveIntensity: 1.6, roughness: 0.3 });
  const emberSolid = new THREE.MeshPhysicalMaterial({ color: '#FF7A50', emissive: '#FF5A28', emissiveIntensity: 0.35, roughness: 0.2, clearcoat: 1 });

  // Socle : base chromée, plaque de verre fumé, grille qui s'allume, cœur lumineux.
  const base = new THREE.Group(); world.add(base);
  const slab = new THREE.Mesh(new RoundedBoxGeometry(3.6, 0.36, 3.6, 8, 0.15), chrome);
  slab.position.y = 0.18; slab.castShadow = slab.receiveShadow = true; base.add(slab);
  const plate = new THREE.Mesh(new RoundedBoxGeometry(3.2, 0.14, 3.2, 6, 0.06), smoked);
  plate.position.y = 0.43; plate.receiveShadow = true; base.add(plate);
  const gridTex = canvasTex(512, 512, (g) => {
    g.strokeStyle = '#FF8A60'; g.lineWidth = 3;
    for (let i = 1; i < 8; i++) {
      const x = i * 64;
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke();
      g.beginPath(); g.moveTo(0, x); g.lineTo(512, x); g.stroke();
    }
  });
  gridMat = new THREE.MeshBasicMaterial({ map: gridTex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const grid = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 3.0), gridMat);
  grid.rotation.x = -Math.PI / 2; grid.position.y = 0.505; base.add(grid);
  core = new THREE.Mesh(new THREE.SphereGeometry(0.24, 48, 32), emberGlow);
  core.position.y = 0.7; base.add(core);
  // Halo du cœur : un sprite en dégradé, plus léger qu'un post-traitement et compatible
  // avec le fond transparent du canevas.
  const glowTex = canvasTex(256, 256, (g) => {
    const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    r.addColorStop(0, 'rgba(255,170,130,0.9)'); r.addColorStop(0.35, 'rgba(255,122,80,0.35)'); r.addColorStop(1, 'rgba(255,122,80,0)');
    g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  });
  coreGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.5 }));
  coreGlow.position.y = 0.72; coreGlow.scale.setScalar(1.4); base.add(coreGlow);
  coreLight = new THREE.PointLight('#FF7A50', 1.5, 3.4); coreLight.position.y = 0.8; base.add(coreLight);
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 96), new THREE.MeshBasicMaterial({ color: '#FF8A5C', transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = 0.51; base.add(m); ripples.push({ m, t: 1 });
  }

  // Modules en verre, chacun avec son objet à l'intérieur.
  DEFS.forEach((d, i) => {
    const g = new THREE.Group();
    const shell = new THREE.Mesh(new RoundedBoxGeometry(S, H, S, 8, 0.16), glass(d.tint));
    shell.castShadow = true; g.add(shell);
    const inner = new THREE.Group(); g.add(inner);
    if (d.key === 'web') {
      const scr = new THREE.Mesh(new RoundedBoxGeometry(0.74, 0.44, 0.05, 3, 0.02), matte('#7F95F2'));
      scr.rotation.y = AZ; inner.add(scr);
      [[0.14, 0.42], [0.02, 0.28], [-0.1, 0.34]].forEach(([y, w]) => {
        const l = new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, 0.02), matte('#EEF1FF'));
        l.position.set(-0.22 + w / 2, y, 0.035); scr.add(l);
      });
    } else if (d.key === 'mobile') {
      const ph = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.5, 0.05, 3, 0.05), matte('#2A2F3D'));
      ph.rotation.y = AZ; inner.add(ph);
      const sc = new THREE.Mesh(new RoundedBoxGeometry(0.23, 0.42, 0.01, 2, 0.03), emberSolid);
      sc.position.z = 0.03; ph.add(sc);
    } else if (d.key === 'soft') {
      [[-0.15, -0.1, '#2A2F3D'], [0.15, -0.1, '#FFB59C'], [0, 0.12, '#B4C3FF']].forEach(([x, y, c]) => {
        const cb = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.22, 0.24, 3, 0.05), matte(c));
        cb.position.set(x, y, 0); inner.add(cb);
      });
    }
    if (d.key === 'data') {
      [0.2, 0.28, 0.36].forEach((v, k) => {
        const b = new THREE.Mesh(new RoundedBoxGeometry(0.18, v, 0.18, 3, 0.05), k === 2 ? emberSolid : chrome);
        b.position.set((k - 1) * 0.28, -H / 2 + 0.07 + v / 2, 0); inner.add(b);
      });
    }
    inner.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    const lab = label(d.text, d.ink, 0.98); lab.position.y = H / 2 + 0.004; g.add(lab);
    world.add(g);
    const r = new THREE.Euler((Math.random() - 0.5) * 0.8, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 0.6);
    mods.push({ ...d, g, shell, i, rot0: new THREE.Quaternion().setFromEuler(r), dockV: new THREE.Vector3(...d.dock),
      phase: Math.random() * 6.28, lift: { x: 0, v: 0 }, landed: false, dock: 0 });
  });

  // Liaisons et paquets lumineux entre le cœur et chaque module.
  const linkGeo = new THREE.CylinderGeometry(0.018, 0.018, 1, 10, 1, true);
  linkMat = new THREE.MeshBasicMaterial({ color: '#FF8A5C', transparent: true, opacity: 0, toneMapped: false });
  const packetMat = new THREE.MeshBasicMaterial({ color: '#FFB08F', toneMapped: false });
  const packetGeo = new THREE.SphereGeometry(0.055, 16, 12);
  mods.forEach(() => {
    const l = new THREE.Mesh(linkGeo, linkMat); world.add(l); links.push(l);
    const p = new THREE.Mesh(packetGeo, packetMat); p.scale.setScalar(0.001); world.add(p); packets.push(p);
  });
}

function fireRipple(x, z) { const r = ripples[rippleIdx++ % ripples.length]; r.m.position.x = x; r.m.position.z = z; r.t = 0; }

function pick() {
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects(mods.map((m) => m.shell), false)[0];
  hovered = hit ? mods.find((m) => m.shell === hit.object) : null;
}

function resize() {
  width = innerWidth; height = innerHeight;
  Q.max = Math.min(devicePixelRatio, coarse ? 1.5 : 2);
  Q.dpr = Math.min(Q.dpr, Q.max);
  renderer.setPixelRatio(Q.dpr);
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  wake();
}

const tmpQ = new THREE.Quaternion(), idQ = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
const a = new THREE.Vector3(), b = new THREE.Vector3(), c3 = new THREE.Vector3(), mid = new THREE.Vector3(), dir = new THREE.Vector3();
const LOOK = new THREE.Vector3();

function update(dt) {
  simT += dt; const t = simT;
  spring(prog, target, 60, 2 * Math.sqrt(60), dt);
  const p = Math.min(1, Math.max(0, prog.x));
  spring(tilt.x, pointer.x, 30, 8, dt); spring(tilt.y, pointer.y, 30, 8, dt);
  const portrait = width / height < 1;
  const iv = intro.v;
  const toB = win(W.turn, p), toC = win(W.toC, p);
  world.rotation.y = toB * Math.PI * 0.25;

  // Plan 1 : orbite lente. Plan 1 → 2 : chaque module plonge en arc et s'emboîte.
  const R = portrait ? 2.2 : 3.1;
  const orbit = reduce ? 0 : t * 0.16;
  for (const m of mods) {
    const e0 = win(W.dock(m.i), p);
    const e = reduce ? (p > 0.12 ? 1 : 0) : backOut(e0);
    const ang = m.ang + orbit + 0.6;
    c3.set(Math.cos(ang) * R, m.h * (portrait ? 0.6 : 1) + (reduce ? 0 : Math.sin(t * 0.9 + m.phase) * 0.12), Math.sin(ang) * R);
    c3.y += (1 - iv) * (5 + m.i * 1.2);
    m.g.position.lerpVectors(c3, m.dockV, e);
    m.g.position.y += Math.sin(Math.min(1, e0) * Math.PI) * 1.1;
    m.g.quaternion.slerpQuaternions(m.rot0, idQ, Math.min(1, e0));
    if (!reduce) { tmpQ.setFromAxisAngle(up, (t * 0.35 + m.phase) * (1 - e0)); m.g.quaternion.premultiply(tmpQ); }
    if (e0 > 0.985 && !m.landed) { m.landed = true; if (!reduce) fireRipple(m.dockV.x, m.dockV.z); }
    if (e0 < 0.9) m.landed = false;
    spring(m.lift, hovered === m ? 0.36 : 0, 170, 13, dt);
    m.g.position.y += m.lift.x;
    m.dock = e0;
  }

  // Cœur, grille, ondes, liaisons.
  const docked = mods.reduce((s, m) => s + m.dock, 0) / mods.length;
  core.scale.setScalar(0.8 + docked * 0.3 + (reduce ? 0 : Math.sin(t * 2.2) * 0.04 * (0.4 + docked)));
  emberGlow.emissiveIntensity = 1.6 + docked * 1.2;
  coreGlow.material.opacity = 0.35 + docked * 0.45;
  coreGlow.scale.setScalar(1.2 + docked * 0.8);
  coreLight.intensity = 1.5 + docked * 3.5;
  gridMat.opacity = docked * 0.32 * (1 - toC * 0.5);
  for (const r of ripples) {
    if (r.t >= 1) { r.m.material.opacity = 0; continue; }
    r.t = Math.min(1, r.t + dt / 0.9);
    r.m.scale.setScalar(0.15 + (1 - Math.pow(1 - r.t, 3)) * 1.1);
    r.m.material.opacity = (1 - r.t) * 0.9;
  }
  linkMat.opacity = 0.9 * ss(0.12, 0.32, p) * (1 - toC * 0.7);
  const flow = ss(W.flow[0], W.flow[1], p) * (1 - ss(W.flow[2], W.flow[3], p));
  a.set(0, 0.7, 0);
  mods.forEach((m, k) => {
    b.copy(m.g.position); b.y -= H / 2 - 0.04;
    const len = a.distanceTo(b); mid.addVectors(a, b).multiplyScalar(0.5);
    links[k].position.copy(mid); links[k].scale.set(1, Math.max(0.001, len), 1);
    links[k].quaternion.setFromUnitVectors(up, dir.subVectors(b, a).normalize());
    packets[k].position.lerpVectors(a, b, reduce ? 0.5 : (t * 0.8 + k * 0.25) % 1);
    packets[k].scale.setScalar(Math.max(0.001, flow));
  });

  // Caméra : orbite entre les plans, parallaxe au curseur, travelling arrière à l'entrée.
  const az = lerp(lerp(0.74, 0.5, toB), 0.12, toC) + tilt.x.x * 0.1;
  const el = lerp(lerp(0.5, 0.66, toB), 0.42, toC) - tilt.y.x * 0.05;
  // Sur téléphone, le plan 1 garde l'objet petit, sous le texte d'accueil.
  const dist = (portrait ? 27 : 17.5) * lerp(lerp(portrait ? 1.2 : 1, 0.8, toB), portrait ? 0.98 : 0.84, toC) + (1 - iv) * 6;
  LOOK.set(toC * 0.5, 0.6 + toC * 0.7, -toC * 0.5);
  camera.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(dist).add(LOOK);
  camera.lookAt(LOOK);
  // L'objet laisse la place au texte : à droite, puis à gauche (plan 2, texte à droite),
  // puis à droite ; sur téléphone, en bas puis en haut.
  if (portrait) {
    const fy = lerp(-0.36, lerp(0.29, 0.23, toC), toB);
    camera.setViewOffset(width, height, 0, fy * height, width, height);
  } else {
    const fx = lerp(lerp(0.24, -0.22, toB), 0.28, toC);
    camera.setViewOffset(width, height, -fx * width, 0.02 * height, width, height);
  }

  cursorLight.position.set(tilt.x.x * 6, 4.5 - tilt.y.x * 2, 5 + tilt.y.x * 2);
}

// Palier suivant quand la médiane des intervalles dépasse ~48 images/s.
function govern(now) {
  if (Q.last) Q.gaps.push(now - Q.last);
  Q.last = now;
  if (Q.warm > 0) { Q.warm--; Q.gaps.length = 0; return; }
  if (Q.gaps.length < 30) return;
  const g = Q.gaps.sort((x, y) => x - y)[15];
  Q.gaps.length = 0;
  if (g < 21) return;
  // Très lent : on descend de plusieurs paliers d'un coup (le coût suit le nombre de pixels).
  const f = g > 30 ? Math.sqrt(18 / g) : 0.8;
  if (Q.rtScale > 0.5) { Q.rtScale = 0.5; if (g > 30 && Q.dpr > Q.min) Q.dpr = Math.max(Q.min, Q.dpr * f); }
  else if (Q.dpr > Q.min) Q.dpr = Math.max(Q.min, Q.dpr * f);
  else Q.skip = true;
  renderer.setPixelRatio(Q.dpr); renderer.setSize(width, height, false);
  try { localStorage.setItem('iso-q', JSON.stringify({ dpr: Q.dpr, rtScale: Q.rtScale, skip: Q.skip, max: Q.max })); } catch { /* stockage bloqué : sans effet */ }
  Q.warm = 15;
}

function loop(now) {
  raf = 0;
  if (!active || document.hidden) return;
  raf = requestAnimationFrame(loop);
  // Dernier palier : la scène avance une image sur deux, la page garde toutes les siennes.
  if (Q.skip && (Q.odd = !Q.odd)) return;
  if (!Q.skip) govern(now);
  const dt = Math.min(clock.getDelta(), 1 / 20);
  update(dt);
  renderer.render(scene, camera);
}

function wake() {
  if (scene && active && !raf && !document.hidden) { clock.getDelta(); Q.last = 0; raf = requestAnimationFrame(loop); }
}

export function setProgress(p) { target = Math.min(1, Math.max(0, p)); wake(); }
export function setActive(on) { active = on; if (on) wake(); }

export async function start(canvas) {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);
  // Lire le journal de compilation oblige le navigateur à attendre chaque shader :
  // on le garde en développement seulement.
  renderer.debug.checkShaderErrors = import.meta.env.DEV;
  Q.dpr = Math.min(devicePixelRatio, coarse ? 1.5 : 2);
  // Même écran qu'à la dernière visite : on reprend le palier trouvé.
  if (SAVED && SAVED.max === Q.dpr) Object.assign(Q, { dpr: SAVED.dpr, rtScale: SAVED.rtScale, skip: SAVED.skip });
  // Le verre lit la scène dans un tampon de la taille de l'écran (three.js 0.169 n'offre pas
  // encore transmissionResolutionScale) : on repère ce tampon pour pouvoir le réduire.
  const setRT = renderer.setRenderTarget.bind(renderer);
  renderer.setRenderTarget = (t, ...rest) => {
    if (t && !Q.rt && t.samples === 4 && t.texture.generateMipmaps) {
      Q.rt = t;
      const size = t.setSize.bind(t);
      t.setSize = (w, h, d) => size(Math.max(1, Math.round(w * Q.rtScale)), Math.max(1, Math.round(h * Q.rtScale)), d);
    }
    return setRT(t, ...rest);
  };

  await document.fonts.load('500 104px "Space Grotesk"').catch(() => {});
  build();
  resize();
  prog.x = target;
  // Shaders compilés en arrière-plan avant la première image, au lieu de figer la page.
  await renderer.compileAsync(scene, camera).catch(() => {});

  addEventListener('resize', resize);
  addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / innerWidth) * 2 - 1;
    pointer.y = (e.clientY / innerHeight) * 2 - 1;
    if (e.pointerType === 'mouse') { ndc.set(pointer.x, -pointer.y); pick(); }
    wake();
  }, { passive: true });
  // Au doigt, un appui soulève le module touché un instant.
  addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); pick();
    setTimeout(() => { hovered = null; }, 1000);
  }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });

  if (!reduce) gsap.to(intro, { v: 1, duration: 2.2, ease: 'expo.out', delay: 0.1 });
  wake();
  // Vérification : avance la scène de n images d'un coup (outils de test, sans effet sinon).
  window.__iso = { setProgress, settle(n = 120, p) { if (p != null) target = p; intro.v = 1; for (let i = 0; i < n; i++) update(1 / 60); renderer.render(scene, camera); } };
  if (import.meta.env.DEV) Object.assign(window.__iso, { renderer, scene, Q });
}
