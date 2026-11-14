// Fond spatial : étoiles, nébuleuses et logos d'outils en orbite autour du nom.
// Chargé après la page ; si WebGL manque, le fond CSS reste seul.
import * as THREE from 'three';
import {
  siReact, siTypescript, siNodedotjs, siAngular, siNextdotjs, siExpo, siExpress,
  siSocketdotio, siDocker, siVuedotjs, siGit, siPython, siPandas, siNumpy,
  siPostgresql, siMongodb, siFastapi, siDjango,
} from 'simple-icons';

const canvas = document.getElementById('space');
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const small = Math.min(innerWidth, innerHeight) < 700 || innerWidth < 760;

// Applications sur les orbites intérieures, données sur l'extérieure.
const RINGS = [
  { r: 5.4, tilt: 1.2, roll: -0.22, speed: 0.085, icons: [siReact, siTypescript, siNodedotjs, siAngular, siExpo] },
  { r: 7.4, tilt: 1.12, roll: 0.3, speed: -0.055, icons: [siNextdotjs, siExpress, siSocketdotio, siDocker, siVuedotjs, siGit] },
  { r: 9.6, tilt: 1.28, roll: 0.08, speed: 0.036, icons: [siPython, siPandas, siNumpy, siPostgresql, siMongodb, siFastapi, siDjango] },
];

const INK = '#E9EDF5';

function luminance(hex) {
  const c = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

function logoTexture(icon) {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  const color = luminance(icon.hex) < 0.06 ? INK : '#' + icon.hex;

  // Halo de la couleur de marque
  const halo = g.createRadialGradient(S / 2, S / 2, S * 0.2, S / 2, S / 2, S * 0.5);
  halo.addColorStop(0, hexA(color, 0.22));
  halo.addColorStop(1, hexA(color, 0));
  g.fillStyle = halo;
  g.fillRect(0, 0, S, S);

  // Disque façon hublot
  g.beginPath();
  g.arc(S / 2, S / 2, S * 0.33, 0, Math.PI * 2);
  const disc = g.createLinearGradient(0, S * 0.17, 0, S * 0.83);
  disc.addColorStop(0, '#182136');
  disc.addColorStop(1, '#0B1020');
  g.fillStyle = disc;
  g.fill();
  g.lineWidth = 2;
  g.strokeStyle = 'rgba(233,237,245,0.16)';
  g.stroke();

  // Logo (simple-icons : viewBox 24x24)
  const size = S * 0.34;
  g.save();
  g.translate(S / 2 - size / 2, S / 2 - size / 2);
  g.scale(size / 24, size / 24);
  g.fillStyle = color;
  g.fill(new Path2D(icon.path));
  g.restore();

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function glowTexture(inner, outer = 'rgba(0,0,0,0)') {
  const S = 128;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  grad.addColorStop(0, inner);
  grad.addColorStop(1, outer);
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function start() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !small, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 400);
  camera.position.set(0, 0, 17);

  // Étoiles : trois couches à des vitesses différentes pour la profondeur.
  const dot = glowTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0)');
  const starLayers = [];
  const layers = small
    ? [[500, 40, 0.16], [240, 70, 0.28], [60, 30, 0.42]]
    : [[1100, 40, 0.14], [520, 70, 0.26], [120, 30, 0.4]];
  for (const [count, radius, size] of layers) {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const tint = [new THREE.Color('#E9EDF5'), new THREE.Color('#BFD0FF'), new THREE.Color('#FFD2C2')];
    for (let i = 0; i < count; i++) {
      const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2;
      const rr = radius * (0.55 + Math.random() * 0.45);
      const s = Math.sqrt(1 - u * u);
      pos.set([rr * s * Math.cos(th), rr * u, rr * s * Math.sin(th) - 12], i * 3);
      const c = tint[Math.random() < 0.8 ? 0 : Math.random() < 0.5 ? 1 : 2];
      col.set([c.r, c.g, c.b], i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({
      size, map: dot, vertexColors: true, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending, opacity: 0.9,
    }));
    scene.add(pts);
    starLayers.push(pts);
  }

  // Nébuleuses très douces, vermillon et bleu.
  const nebulae = [
    ['rgba(255,90,46,0.30)', [-14, 6, -40], 46],
    ['rgba(70,110,255,0.26)', [16, -6, -46], 56],
    ['rgba(40,180,170,0.14)', [2, 14, -60], 60],
  ].map(([c, p, s]) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    sp.position.set(...p);
    sp.scale.set(s, s, 1);
    scene.add(sp);
    return sp;
  });

  // Lueur centrale derrière le nom.
  const core = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture('rgba(255,106,61,0.22)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  core.scale.set(9, 9, 1);
  scene.add(core);

  // Orbites et logos.
  const system = new THREE.Group();
  scene.add(system);
  const logos = [];
  // Écran portrait : orbites resserrées pour que les logos restent visibles.
  const narrow = innerWidth / innerHeight < 0.8;
  const ringScale = narrow ? 0.56 : 1;
  const ringData = (small ? RINGS.map((r) => ({ ...r, icons: r.icons.slice(0, 4) })) : RINGS)
    .map((r) => ({ ...r, r: r.r * ringScale }));

  for (const ring of ringData) {
    const pivot = new THREE.Group();
    pivot.rotation.set(ring.tilt, 0, ring.roll);
    system.add(pivot);

    const pts = new THREE.EllipseCurve(0, 0, ring.r, ring.r).getPoints(160);
    const line = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0x9fb2d9, transparent: true, opacity: 0.13, depthWrite: false }),
    );
    pivot.add(line);

    const spin = new THREE.Group();
    pivot.add(spin);
    ring.icons.forEach((icon, i) => {
      const a = (i / ring.icons.length) * Math.PI * 2;
      const mat = new THREE.SpriteMaterial({ map: logoTexture(icon), transparent: true, depthWrite: false });
      const sp = new THREE.Sprite(mat);
      sp.position.set(Math.cos(a) * ring.r, Math.sin(a) * ring.r, 0);
      const s = narrow ? 1.25 : 1.55;
      sp.scale.set(s, s, 1);
      sp.userData.base = s;
      spin.add(sp);
      logos.push(sp);
    });
    ring.spin = spin;
  }

  // Interaction
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    mouse.tx = e.clientX / innerWidth - 0.5;
    mouse.ty = e.clientY / innerHeight - 0.5;
  }, { passive: true });

  let scrollP = 0;
  const onScroll = () => {
    scrollP = Math.min(1, scrollY / (innerHeight * 0.9));
    root.style.setProperty('--space-dim', (1 - scrollP * 0.55).toFixed(3));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const resize = () => {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Garder les orbites entières dans les écrans étroits.
    camera.position.z = camera.aspect < 0.8 ? 15 : 17 * Math.max(1, 1.3 / camera.aspect);
    camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize);
  resize();

  const tmp = new THREE.Vector3();
  const clock = new THREE.Clock();
  let raf = 0, t = 0;

  const frame = (dt) => {
    t += dt;
    mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 2.5);
    mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 2.5);

    ringData.forEach((r) => { r.spin.rotation.z += r.speed * dt; });

    // Le système monte et recule en quittant le hero, pour laisser le texte au calme.
    system.position.y = (narrow ? 2.2 : 0) + scrollP * 4.5;
    system.position.z = -scrollP * 6;
    system.rotation.x = mouse.y * 0.22;
    system.rotation.y = mouse.x * 0.32;
    core.position.copy(system.position);

    starLayers.forEach((l, i) => {
      l.rotation.y = t * (0.004 + i * 0.003) + mouse.x * (0.02 + i * 0.02);
      l.rotation.x = mouse.y * (0.015 + i * 0.015);
      l.position.y = scrollP * (1 + i * 1.5);
    });
    nebulae.forEach((n, i) => { n.material.rotation = t * 0.01 * (i % 2 ? -1 : 1); });

    // Logos à l'arrière plus petits et plus sombres : on lit la profondeur.
    for (const sp of logos) {
      sp.getWorldPosition(tmp);
      const depth = THREE.MathUtils.clamp((tmp.z + 10) / 20, 0, 1);
      sp.material.opacity = 0.28 + depth * 0.72;
      const s = sp.userData.base * (0.8 + depth * 0.35);
      sp.scale.set(s, s, 1);
    }

    renderer.render(scene, camera);
  };

  const loop = () => {
    raf = requestAnimationFrame(loop);
    frame(Math.min(clock.getDelta(), 0.05));
  };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  const play = () => { if (!raf && !reduce.matches) { clock.getDelta(); loop(); } };

  if (reduce.matches) frame(0); else play();
  reduce.addEventListener('change', () => (reduce.matches ? (stop(), frame(0)) : play()));
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : play()));
  addEventListener('scroll', () => { if (reduce.matches) frame(0); }, { passive: true });
  addEventListener('resize', () => { if (reduce.matches) frame(0); });

  root.classList.add('space-on');
}

start();
