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

// Apparition des sections, une fois.
document.querySelectorAll('.reveal').forEach((el) => {
  el.querySelectorAll('.node').forEach((n, i) => n.style.setProperty('--i', i));
});
document.querySelectorAll('.pipe .node').forEach((n, i) => n.style.setProperty('--i', i));

if ('IntersectionObserver' in window && !reduce.matches) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
} else {
  document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in'));
}

// Halo qui suit le curseur sur les fiches projet.
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.querySelectorAll('.case').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
}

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
