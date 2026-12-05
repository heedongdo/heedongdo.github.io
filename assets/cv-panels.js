'use strict';

const viewport = document.querySelector('.cv-viewport');
const toggle = document.querySelector('.cv-pan-toggle');
const arrow = toggle.querySelector('span');

function showingSupplement() {
  return viewport.scrollLeft > (viewport.scrollWidth - viewport.clientWidth) / 2;
}

function updateView() {
  const supplement = showingSupplement();
  const label = supplement ? 'Return to main CV' : 'View right column';
  document.body.classList.toggle('cv-show-supplement', supplement);
  if (toggle.getAttribute('aria-label') === label) return;

  arrow.textContent = supplement ? '←' : '→';
  toggle.setAttribute('aria-label', label);
  toggle.title = label;
}

function showFragment() {
  const target = document.getElementById(window.location.hash.slice(1));
  if (!target || target === viewport || !viewport.contains(target)) return;

  viewport.scrollTo({
    left: target.closest('.cv-supplement') ? viewport.scrollWidth : 0,
    top: viewport.scrollTop + target.getBoundingClientRect().top - viewport.getBoundingClientRect().top - 24,
    behavior: 'instant',
  });
  updateView();
}

function moveView(left) {
  viewport.scrollTo({ left, top: viewport.scrollTop });
}

toggle.addEventListener('click', () => {
  toggle.focus({ preventScroll: true });
  moveView(showingSupplement() ? 0 : viewport.scrollWidth);
});
viewport.addEventListener('scroll', updateView, { passive: true });
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && viewport.scrollLeft > 1) moveView(0);
});

document.body.classList.add('cv-panning');
toggle.hidden = false;
window.addEventListener('resize', updateView);
window.addEventListener('hashchange', showFragment);
showFragment();
updateView();
