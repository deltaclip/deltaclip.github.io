const showcase = document.querySelector('.showcase');
const slides = [...document.querySelectorAll('.showcase-slide')];
const selectors = [...document.querySelectorAll('[data-select]')];
const progress = document.querySelector('.slide-progress span');
const pauseButton = document.querySelector('#slide-pause');
const status = document.querySelector('#slide-status');
const lightbox = document.querySelector('#lightbox');
const image = document.querySelector('#lightbox-image');
const title = document.querySelector('#lightbox-title');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
let paused = false;
let hovering = false;
let focused = false;
let playbackOverride = false;
let timer;
let touchStart;

function schedule() {
  window.clearTimeout(timer);
  progress.classList.remove('running');
  pauseButton.textContent = paused ? 'Play' : 'Pause';
  pauseButton.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
  if (paused || ((hovering || focused) && !playbackOverride) || document.hidden || lightbox.open) return;
  void progress.offsetWidth;
  progress.classList.add('running');
  timer = window.setTimeout(() => show(current + 1, false), 7000);
}

function show(index, announce = true) {
  current = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    slide.hidden = i !== current;
    slide.classList.toggle('is-entering', i === current);
    if (i === current) selectors[i].setAttribute('aria-current', 'true');
    else selectors[i].removeAttribute('aria-current');
  });
  if (announce) status.textContent = slides[current].getAttribute('aria-label');
  schedule();
}

selectors.forEach((button, i) => button.addEventListener('click', () => show(i)));
document.querySelector('#slide-prev').addEventListener('click', () => show(current - 1));
document.querySelector('#slide-next').addEventListener('click', () => show(current + 1));
pauseButton.addEventListener('click', () => {
  paused = !paused;
  playbackOverride = !paused;
  schedule();
});
showcase.addEventListener('mouseenter', () => { hovering = true; schedule(); });
showcase.addEventListener('mouseleave', () => { hovering = false; if (!focused) playbackOverride = false; schedule(); });
showcase.addEventListener('focusin', () => { focused = true; schedule(); });
showcase.addEventListener('focusout', (event) => {
  if (!showcase.contains(event.relatedTarget)) { focused = false; if (!hovering) playbackOverride = false; schedule(); }
});
showcase.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    show(current + (event.key === 'ArrowRight' ? 1 : -1));
  }
});
showcase.addEventListener('touchstart', (event) => { touchStart = event.changedTouches[0].clientX; }, { passive: true });
showcase.addEventListener('touchend', (event) => {
  if (touchStart === undefined) return;
  const delta = event.changedTouches[0].clientX - touchStart;
  if (Math.abs(delta) > 45) show(current + (delta < 0 ? 1 : -1));
  touchStart = undefined;
}, { passive: true });
document.addEventListener('visibilitychange', schedule);
reducedMotion.addEventListener('change', schedule);

document.querySelectorAll('.slide-image-button').forEach((button) => {
  button.addEventListener('click', () => {
    image.src = button.dataset.image;
    image.alt = button.querySelector('img').alt;
    title.textContent = button.dataset.title;
    lightbox.showModal();
    schedule();
  });
});
document.querySelector('#close-lightbox').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', (event) => { if (event.target === lightbox) lightbox.close(); });
lightbox.addEventListener('close', schedule);
schedule();
