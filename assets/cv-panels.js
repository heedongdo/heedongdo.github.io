'use strict';

const viewport = document.querySelector('.cv-viewport');
const shortcut = document.querySelector('.cv-pan-shortcut');
const preview = document.querySelector('.cv-preview-hitbox');

function showingSupplement() {
  return viewport.scrollLeft > (viewport.scrollWidth - viewport.clientWidth) / 2;
}

function updateView() {
  const supplement = showingSupplement();
  const label = supplement ? 'Return to main CV' : 'View right column';
  document.body.classList.toggle('cv-show-supplement', supplement);
  if (shortcut.textContent !== label) shortcut.textContent = label;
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

function switchColumn() {
  moveView(showingSupplement() ? 0 : viewport.scrollWidth);
}

preview.addEventListener('click', switchColumn);
shortcut.addEventListener('click', switchColumn);
viewport.addEventListener('scroll', updateView, { passive: true });
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && viewport.scrollLeft > 1) moveView(0);
});

document.body.classList.add('cv-panning');
preview.hidden = false;
shortcut.hidden = false;
window.addEventListener('resize', updateView);
window.addEventListener('hashchange', showFragment);
showFragment();
updateView();
