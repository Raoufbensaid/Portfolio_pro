// Interactions. La page est complète sans ce fichier.

const root = document.documentElement;
root.classList.add('js');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

// Entrée du hero : au frame suivant, pour que l'état initial soit peint.
requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-ready')));

// Fond 3D chargé à part : le texte s'affiche sans l'attendre.
const loadSpace = () => import('./space.js').then(() => {
  setTimeout(() => root.classList.add('space-settled'), 1300);
}).catch(() => {});
if ('requestIdleCallback' in window) requestIdleCallback(loadSpace, { timeout: 800 });
else setTimeout(loadSpace, 200);

// Filet de l'en-tête après défilement.
const header = document.getElementById('top');
const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

document.querySelectorAll('.tools-block .tool').forEach((t, i) => t.style.setProperty('--i', i));

// Apparition des sections (et tracé de la timeline), une fois.
const onceTargets = document.querySelectorAll('.reveal, .timeline');
if ('IntersectionObserver' in window && !reduce.matches) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  onceTargets.forEach((el) => io.observe(el));
} else {
  onceTargets.forEach((el) => el.classList.add('is-in'));
}

// Récit des projets : l'étape au centre de l'écran allume ses blocs dans le schéma.
document.querySelectorAll('.story').forEach((story) => {
  const steps = [...story.querySelectorAll('.step')];
  const nodes = [...story.querySelectorAll('.snode')];
  const activate = (step) => {
    steps.forEach((s) => s.classList.toggle('is-active', s === step));
    const focus = (step.dataset.focus || '').split(' ');
    nodes.forEach((n) => n.classList.toggle('is-lit', focus.includes(n.dataset.node)));
  };
  activate(steps[0]);
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) activate(e.target); });
  }, { rootMargin: '-48% 0px -48% 0px' });
  steps.forEach((s) => io.observe(s));
});

// Copier l'e-mail avec une confirmation courte.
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
