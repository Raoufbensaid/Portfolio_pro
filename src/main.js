// Mise en mouvement. La page est complète et lisible sans ce fichier.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
root.classList.add('js');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const stage = document.getElementById('intro');

// ---- Atelier 3D : chargé à part, le texte s'affiche sans l'attendre ----
const canvas = document.getElementById('webgl');
let iso = null;
let stageP = 0, stageOn = true;
// L'objet s'est effacé avant le plan 3 : inutile de le calculer ensuite.
// L'opacité suit la progression dans les deux sens ; à 1, le CSS reprend la main.
const syncScene = () => {
  const fade = framesTl ? Math.min(1, Math.max(0, 1 - (stageP - 0.56) / 0.16)) : 1;
  if (framesTl) {
    canvas.style.opacity = fade < 1 ? fade.toFixed(3) : '';
    canvas.style.transition = fade < 1 ? 'none' : '';
  }
  if (iso) iso.setActive(stageOn && fade > 0);
};
// Quand les plans sont animés, la scène 3D lit la même progression que le texte :
// les blocs ne peuvent plus être en avance ou en retard sur le plan affiché.
let framesTl = null;

// Test sans créer de contexte : en ouvrir un pour rien réveillait le GPU et figeait
// la page plus d'une seconde avant le premier affichage. Si WebGL échoue quand même,
// start() lève une erreur et la page reste telle quelle.
if ('WebGL2RenderingContext' in window) {
  const load = () => import('./iso/scene.js').then(async (mod) => {
    await mod.start(canvas);
    iso = mod;
    mod.setProgress(stageP);
    syncScene();
    requestAnimationFrame(() => root.classList.add('gl-on'));
  }).catch(() => {});
  // La 3D attend que la page soit chargée et affichée : le texte apparaît d'abord.
  const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(load, { timeout: 800 }) : setTimeout(load, 100));
  if (document.readyState === 'complete') idle();
  else addEventListener('load', idle, { once: true });
}

// L'ouverture pilote la scène ; ensuite la scène s'efface et cesse de calculer.
const PLANS = [0, 0.4, 1];
let planFrom = 0;
ScrollTrigger.create({
  trigger: stage, start: 'top top', end: 'bottom bottom',
  // Sans animation des plans (mouvement réduit), la scène suit directement le défilement.
  onUpdate: (self) => { if (!framesTl) { stageP = self.progress; if (iso) iso.setProgress(stageP); } },
  // Un geste = un plan. Le calage part du dernier plan atteint, pas de l'endroit où l'élan
  // du doigt s'est arrêté : un balayage rapide ne peut plus sauter le plan 2.
  snap: {
    snapTo: (v) => {
      const i = PLANS.indexOf(planFrom);
      if (i < 0 || Math.abs(v - planFrom) > 0.75) return PLANS.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
      if (v > planFrom + 0.02) return PLANS[Math.min(i + 1, PLANS.length - 1)];
      if (v < planFrom - 0.02) return PLANS[Math.max(i - 1, 0)];
      return planFrom;
    },
    duration: { min: 0.6, max: 1 }, delay: 0.06, ease: 'sine.inOut',
    onComplete: (self) => { planFrom = PLANS.reduce((a, b) => (Math.abs(b - self.progress) < Math.abs(a - self.progress) ? b : a)); },
  },
  onLeave: () => { planFrom = 1; },
  onEnterBack: () => { planFrom = 1; },
  onLeaveBack: () => { planFrom = 0; },
});
ScrollTrigger.create({
  // Départ « top bottom » : tout en haut de la page, la scène reste active. Avec « top top »,
  // revenir pile en haut la mettait en pause avant que les blocs aient fini de se ranger.
  trigger: stage, start: 'top bottom', end: () => `bottom+=${innerHeight * 0.4} bottom`,
  onToggle: (self) => { stageOn = self.isActive; syncScene(); },
});

// ---- En-tête : fond vitré après l'ouverture, filet de progression ----
const header = document.getElementById('top');
const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true });
onScroll();
gsap.to('#top-progress', {
  scaleX: 1, ease: 'none',
  scrollTrigger: { start: 0, end: 'max', scrub: 0.3 },
});

const mm = gsap.matchMedia();

mm.add('(prefers-reduced-motion: no-preference)', () => {
  // Un seul moment orchestré au chargement : le titre monte ligne à ligne.
  const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
  intro
    .from('.frame-1 .hello', { autoAlpha: 0, y: 14, duration: 0.9 }, 0.1)
    .from('.frame-1 .line-inner', { yPercent: 110, duration: 1.3, stagger: 0.12 }, 0.15)
    .from('.frame-1 .hero-lead, .frame-1 .avail, .frame-1 .actions', { autoAlpha: 0, y: 18, duration: 1, stagger: 0.08 }, 0.55)
    .from('.scroll-cue', { autoAlpha: 0, duration: 0.8 }, 1.2);

  // Les trois plans de l'ouverture, calés sur l'objet :
  // assemblé (plan 1), éclaté (plan 2), recomposé (plan 3).
  const frames = gsap.timeline({
    defaults: { ease: 'sine.inOut', duration: 0.09 },
    scrollTrigger: { trigger: stage, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
    onUpdate: () => { stageP = frames.progress(); if (iso) iso.setProgress(stageP); syncScene(); },
  });
  framesTl = frames;
  frames
    .to('.frame-1', { autoAlpha: 0, y: -60 }, 0.16)
    .to('.scroll-cue', { autoAlpha: 0, scale: 0, duration: 0.03 }, 0.04)
    .fromTo('.frame-2', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0 }, 0.28)
    .from('.frame-2 .line-inner', { yPercent: 110, stagger: 0.015 }, 0.28)
    // Tout est posé avant 0.4, l'endroit où l'écran 2 se cale.
    .from('.frame-2 .crafts li', { autoAlpha: 0, x: 40, duration: 0.06, stagger: 0.01 }, 0.29)
    .to('.frame-2', { autoAlpha: 0, y: -60 }, 0.5)
    // L'objet s'est effacé (syncScene), les 18 touches se posent une à une.
    .fromTo('.frame-3', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0 }, 0.7)
    .from('.frame-3 .line-inner', { yPercent: 110, stagger: 0.015 }, 0.7)
    .from('.frame-3 .tray', { autoAlpha: 0, y: 40, duration: 0.08, stagger: 0.02 }, 0.73)
    .from('.frame-3 .key', { scale: 0, duration: 0.07, stagger: 0.007, ease: 'back.out(1.8)' }, 0.77)
    .to({}, { duration: 0.04 }, 0.96);

  // Les applications se comptent une fois, à l'arrivée du plan 3.
  const counts = gsap.utils.toArray('.frame-3 .count');
  ScrollTrigger.create({
    trigger: stage, start: () => `top+=${(stage.offsetHeight - innerHeight) * 0.78} top`,
    once: true,
    onEnter: () => counts.forEach((el, i) => {
      const end = Number(el.dataset.count);
      gsap.fromTo(el, { textContent: 0 }, {
        textContent: end, duration: 1.4, delay: i * 0.12, ease: 'power3.out',
        snap: { textContent: 1 },
      });
    }),
  });

  // Outils : les cases du tableau se posent une à une quand on arrive dessus.
  ScrollTrigger.batch('.ptable .el', {
    start: 'top 92%', once: true,
    onEnter: (els) => gsap.from(els, { autoAlpha: 0, y: 18, scale: 0.94, duration: 0.5, ease: 'back.out(1.5)', stagger: 0.025, clearProps: 'opacity,visibility,transform' }),
  });

  // Parcours : le tracé lumineux suit la lecture.
  gsap.to('.timeline', {
    '--fill': 1, ease: 'none',
    scrollTrigger: { trigger: '.timeline', start: 'top 70%', end: 'bottom 60%', scrub: 0.5 },
  });
});

// Mouvement réduit : pas de plans calés, l'objet s'efface à l'arrivée du plan 3.
mm.add('(prefers-reduced-motion: reduce)', () => {
  gsap.fromTo(canvas, { autoAlpha: 1 }, {
    autoAlpha: 0, ease: 'none', immediateRender: false,
    scrollTrigger: { trigger: '.frame-3', start: 'top bottom', end: 'top 50%', scrub: true },
  });
});

// Repères du parcours : chaque étape s'allume en passant.
ScrollTrigger.batch('.tl', {
  start: 'top 78%',
  onEnter: (items) => items.forEach((el) => el.classList.add('is-in')),
});

// ---- Réalisations : un projet à la fois, des étapes qu'on clique ----
// Les étapes défilent seules (6,5 s) tant que la section est visible ; un clic sur
// une étape rend la main au visiteur, le survol met en pause.
const work = document.querySelector('.work');
if (work) {
  const STEP_S = 6.5;
  // Sur téléphone, ce sont les projets qui défilent seuls (7 s chacun) ; on peut aussi
  // balayer le panneau ou toucher un onglet, ce qui rend la main au visiteur.
  const PROJECT_S = 7;
  const phone = matchMedia('(max-width: 999px)');
  const tabs = [...work.querySelectorAll('.work-tab')];
  const cases = [...work.querySelectorAll('.case')];
  let active = 0, auto = !reduce, inView = false, hover = false;
  const clock = { p: 0 };
  let timer = null;

  // Une « vue » = une liste d'étapes et ses touches. Un projet en a une ; Ra Pilot en a
  // une par app, choisie dans le schéma en étoile.
  function buildView(root, project) {
    const steps = [...root.querySelectorAll('.step')];
    const nav = root.querySelector('.case-nav');
    const state = { root, steps, nodes: project.nodes, current: -1, pills: [] };
    state.pills = steps.map((step, i) => {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'pill';
      const num = document.createElement('b');
      num.textContent = String(i + 1).padStart(2, '0');
      pill.append(num, step.querySelector('.kicker').textContent.split('·').pop().trim());
      pill.addEventListener('click', () => { auto = false; stopTimer(); showStep(state, i, true); });
      nav.append(pill);
      return pill;
    });
    return state;
  }

  const projects = cases.map((kase) => {
    const project = { kase, nodes: [...kase.querySelectorAll('.snode, .hub-app, .shot')] };
    const details = [...kase.querySelectorAll('.app-detail')];
    project.views = details.length ? details.map((d) => buildView(d, project)) : [buildView(kase, project)];
    project.buttons = [...kase.querySelectorAll('.hub-app')];
    project.vi = 0;
    project.buttons.forEach((b) => b.addEventListener('click', () => {
      const k = project.views.findIndex((v) => v.root.dataset.app === b.dataset.app);
      if (k >= 0 && k !== project.vi) selectView(project, k, true);
    }));
    return project;
  });
  const view = () => projects[active].views[projects[active].vi];

  function selectView(project, k, animate) {
    project.vi = k;
    const v = project.views[k];
    if (project.views.length > 1) project.views.forEach((w, j) => { w.root.hidden = j !== k; });
    project.buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.app === v.root.dataset.app)));
    if (v.steps.length) showStep(v, 0, false); else stopTimer();
    if (animate && !reduce) {
      gsap.fromTo(v.root, { autoAlpha: 0, x: -16 }, { autoAlpha: 1, x: 0, duration: 0.45, ease: 'power3.out', clearProps: 'opacity,visibility,transform' });
    }
    ScrollTrigger.refresh();
  }

  function showStep(state, i, animate) {
    const prev = state.steps[state.current];
    const next = state.steps[i];
    if (prev && prev !== next) { gsap.killTweensOf(prev); gsap.set(prev, { clearProps: 'opacity,visibility,transform' }); prev.classList.remove('is-active'); }
    next.classList.add('is-active');
    state.pills.forEach((p, k) => {
      if (k === i) p.setAttribute('aria-current', 'step'); else p.removeAttribute('aria-current');
      p.style.removeProperty('--p');
    });
    if (next.dataset.focus !== undefined) {
      const focus = next.dataset.focus.split(' ');
      state.nodes.forEach((n) => n.classList.toggle('is-lit', focus.includes(n.dataset.node)));
    }
    if (animate && !reduce) {
      gsap.fromTo(next, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out', clearProps: 'opacity,visibility,transform' });
    }
    state.current = i;
    restartTimer();
  }

  function stopTimer() { if (timer) timer.kill(); timer = null; }
  function restartTimer() {
    stopTimer();
    if (!auto || !inView) return;
    if (phone.matches) {
      clock.p = 0;
      const tab = tabs[active];
      timer = gsap.to(clock, {
        p: 1, duration: PROJECT_S, ease: 'none',
        onUpdate: () => tab.style.setProperty('--p', clock.p.toFixed(3)),
        onComplete: () => selectProject((active + 1) % tabs.length),
      });
      return;
    }
    const state = view();
    if (!state.steps.length) return;
    clock.p = 0;
    const pill = state.pills[state.current];
    timer = gsap.to(clock, {
      p: 1, duration: STEP_S, ease: 'none',
      onUpdate: () => pill.style.setProperty('--p', clock.p.toFixed(3)),
      onComplete: () => showStep(state, (state.current + 1) % state.steps.length, true),
    });
    if (hover) timer.pause();
  }

  function selectProject(i, { focus = false, animate = true } = {}) {
    active = i;
    tabs.forEach((t, k) => {
      t.style.removeProperty('--p');
      t.setAttribute('aria-selected', String(k === i));
      t.tabIndex = k === i ? 0 : -1;
    });
    cases.forEach((c, k) => { c.hidden = k !== i; });
    const state = projects[i];
    if (focus) tabs[i].focus();
    // Garder l'onglet actif visible dans la rangée mobile, sans faire défiler la page.
    const row = tabs[i].parentElement;
    if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: tabs[i].offsetLeft - 20, behavior: reduce ? 'auto' : 'smooth' });
    selectView(state, 0, false);
    if (animate && !reduce) {
      gsap.fromTo(state.kase, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.55, ease: 'power3.out', clearProps: 'opacity,visibility,transform' });
      gsap.fromTo(state.nodes, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'back.out(1.6)', stagger: 0.05, delay: 0.1, clearProps: 'opacity,visibility,transform' });
    }
    ScrollTrigger.refresh();
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => {
      if (phone.matches) { auto = false; stopTimer(); tab.style.removeProperty('--p'); }
      if (i !== active) selectProject(i);
    });
    tab.addEventListener('keydown', (e) => {
      const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      let to = null;
      if (e.key in keys) to = (i + keys[e.key] + tabs.length) % tabs.length;
      if (e.key === 'Home') to = 0;
      if (e.key === 'End') to = tabs.length - 1;
      if (to === null) return;
      e.preventDefault();
      selectProject(to, { focus: true });
    });
  });

  // Les touches du plan 3 ouvrent l'étude de cas (et l'app de Ra Pilot) correspondante.
  document.querySelectorAll('a[data-case]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    auto = false; stopTimer();
    const i = cases.findIndex((c) => c.id === `case-${a.dataset.case}`);
    selectProject(i, { animate: false });
    const k = projects[i].views.findIndex((v) => v.root.dataset.app === a.dataset.open);
    if (a.dataset.open && k >= 0) selectView(projects[i], k, false);
    // Après le recalcul des repères de défilement, sinon la page revient au plan 3.
    requestAnimationFrame(() => { work.scrollIntoView({ block: 'start' }); tabs[i].focus({ preventScroll: true }); });
  }));

  const panels = work.querySelector('.work-panels');
  panels.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; hover = true; if (timer) timer.pause(); });
  panels.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse') return; hover = false; if (timer) timer.resume(); });
  panels.addEventListener('focusin', () => { if (phone.matches) return; hover = true; if (timer) timer.pause(); });
  panels.addEventListener('focusout', () => { if (phone.matches) return; hover = false; if (timer) timer.resume(); });

  // Balayage horizontal du panneau : projet suivant ou précédent.
  let touch = null;
  panels.addEventListener('touchstart', (e) => { const p = e.touches[0]; touch = { x: p.clientX, y: p.clientY }; }, { passive: true });
  panels.addEventListener('touchend', (e) => {
    if (!touch) return;
    const p = e.changedTouches[0];
    const dx = p.clientX - touch.x, dy = p.clientY - touch.y;
    touch = null;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    auto = false; stopTimer();
    selectProject((active + (dx < 0 ? 1 : -1) + tabs.length) % tabs.length);
  }, { passive: true });
  // Une touche d'étape ou d'app touchée sur téléphone arrête aussi le défilement.
  panels.addEventListener('click', (e) => {
    if (phone.matches && e.target.closest('.pill, .hub-app')) { auto = false; stopTimer(); tabs[active].style.removeProperty('--p'); }
  });

  ScrollTrigger.create({
    trigger: work, start: 'top 75%', end: 'bottom 25%',
    onToggle: (self) => { inView = self.isActive; if (inView) restartTimer(); else stopTimer(); },
  });

  selectProject(0, { animate: false });
}

// ---- Outils : sur téléphone, une famille à la fois ----
// Toucher une famille l'ouvre (ou la referme) ; sur grand écran tout reste affiché.
const ptable = document.getElementById('ptable');
if (ptable) {
  const fams = [...document.querySelectorAll('.ptable-legend .fam')];
  const small = matchMedia('(max-width: 560px)');
  const open = (key, animate) => {
    ptable.dataset.open = key || '';
    fams.forEach((f) => f.setAttribute('aria-expanded', String(f.dataset.fam === key)));
    if (animate && key && small.matches && !reduce) {
      gsap.fromTo(ptable.querySelectorAll(`.c-${key}`), { autoAlpha: 0, y: 12, scale: 0.94 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.4, ease: 'back.out(1.5)', stagger: 0.03, clearProps: 'opacity,visibility,transform' });
    }
    ScrollTrigger.refresh();
  };
  fams.forEach((f) => f.addEventListener('click', () => {
    if (!small.matches) return;
    open(ptable.dataset.open === f.dataset.fam ? '' : f.dataset.fam, true);
  }));
  open('lang', false);
}

// ---- Liens internes : défilement doux (instantané si mouvement réduit) ----
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (event) => {
    const id = a.getAttribute('href');
    const target = id.length > 1 && document.querySelector(id);
    if (!target) return;
    event.preventDefault();
    const top = target.getBoundingClientRect().top + scrollY - (id === '#intro' ? 0 : 72);
    window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
    history.replaceState(null, '', id);
  });
});

// Polices chargées : les positions des déclencheurs sont recalculées.
if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());

// ---- Copier l'e-mail avec une confirmation courte ----
const status = document.getElementById('copy-status');
document.querySelectorAll('[data-copy]').forEach((btn) => {
  let timer;
  btn.addEventListener('click', async () => {
    const value = btn.dataset.copy;
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const field = Object.assign(document.createElement('textarea'), { value });
      field.setAttribute('readonly', '');
      field.style.cssText = 'position:fixed;opacity:0';
      document.body.append(field);
      field.select();
      document.execCommand('copy');
      field.remove();
    }
    btn.classList.add('is-done');
    if (status) status.textContent = 'Adresse e-mail copiée';
    clearTimeout(timer);
    timer = setTimeout(() => {
      btn.classList.remove('is-done');
      if (status) status.textContent = '';
    }, 2000);
  });
});

const year = document.getElementById('year');
if (year) year.textContent = String(new Date().getFullYear());
