'use strict';

const slides = document.querySelector('.cv-slides');
const primary = document.querySelector('.cv-primary');
const secondary = document.querySelector('.cv-secondary');
const returnButton = document.querySelector('.cv-return');
let previousTrigger;

function scrollToSection(pane, section, offset) {
  pane.scrollTop += section.getBoundingClientRect().top - pane.getBoundingClientRect().top - offset;
}

function showMore(section) {
  secondary.inert = false;
  slides.dataset.view = 'more';
  const topBar = returnButton.parentElement.getBoundingClientRect().height;
  scrollToSection(secondary, section, topBar + 12);
  section.querySelector('h2').focus({ preventScroll: true });
  primary.inert = true;
}

function showPrimary() {
  primary.inert = false;
  slides.dataset.view = 'primary';
  (previousTrigger || primary).focus({ preventScroll: true });
  secondary.inert = true;
}

function followFragment() {
  const section = document.getElementById(window.location.hash.slice(1));
  if (!section) return;

  if (secondary.contains(section)) {
    showMore(section.closest('.cv-section'));
  } else if (primary.contains(section)) {
    if (primary.inert) showPrimary();
    scrollToSection(primary, section, 24);
  }
}

for (const trigger of document.querySelectorAll('.cv-panel-trigger')) {
  const section = document.getElementById(trigger.getAttribute('aria-controls'));
  trigger.addEventListener('click', () => {
    previousTrigger = trigger;
    showMore(section);
  });
  trigger.hidden = false;
}

returnButton.addEventListener('click', showPrimary);
returnButton.hidden = false;
primary.tabIndex = 0;
secondary.tabIndex = 0;
secondary.inert = true;
document.body.classList.add('cv-rolling');

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && primary.inert) showPrimary();
});
window.addEventListener('hashchange', followFragment);
followFragment();
