'use strict';

const viewport = document.querySelector('.cv-viewport');
const returnButton = document.querySelector('.cv-return');

function showMain() {
  viewport.scrollTo({ left: 0 });
  viewport.focus({ preventScroll: true });
}

function showFragment() {
  const target = document.getElementById(window.location.hash.slice(1));
  if (!target || target === viewport || !viewport.contains(target)) return;

  viewport.scrollTo({
    left: target.closest('.cv-supplement') ? viewport.scrollWidth : 0,
    top: viewport.scrollTop + target.getBoundingClientRect().top - viewport.getBoundingClientRect().top - 24,
    behavior: 'instant',
  });
}

for (const trigger of document.querySelectorAll('.cv-pan-trigger')) {
  const heading = document.getElementById(trigger.getAttribute('aria-controls')).querySelector('h2');
  trigger.addEventListener('click', () => {
    viewport.scrollTo({ left: viewport.scrollWidth });
    heading.focus({ preventScroll: true });
  });
  trigger.hidden = false;
}

returnButton.addEventListener('click', showMain);
viewport.addEventListener('scroll', () => {
  returnButton.hidden = viewport.scrollLeft <= 1;
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && viewport.scrollLeft > 1) showMain();
});

document.body.classList.add('cv-panning');
window.addEventListener('hashchange', showFragment);
showFragment();
