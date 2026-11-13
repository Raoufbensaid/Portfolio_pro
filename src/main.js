// Carnet de terrain · interactions. The page is complete without this file.

const root = document.documentElement;
root.classList.add('js');

// Hero entrance and GPS trace: start on the next frame so the initial state paints first.
requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-ready')));

// Header rule once the page has scrolled.
const header = document.getElementById('top');
const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Copy e-mail with a short, reversible confirmation.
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
