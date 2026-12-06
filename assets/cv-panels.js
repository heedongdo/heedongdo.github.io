'use strict';

// The CV has two views: the main column in focus, or the right column in focus.
// Horizontal scrolling is turned off in CSS, so the view only ever rests in one
// of the two positions; every input below switches between them in one step.

const viewport = document.querySelector('.cv-viewport');
const shortcut = document.querySelector('.cv-pan-shortcut');
const preview = document.querySelector('.cv-preview-hitbox');

let showingSupplement = false;

function maxLeft() {
  return viewport.scrollWidth - viewport.clientWidth;
}

function align(behavior) {
  viewport.scrollTo({ left: showingSupplement ? maxLeft() : 0, behavior });
}

function show(supplement, behavior) {
  showingSupplement = supplement;
  document.body.classList.toggle('cv-show-supplement', supplement);
  shortcut.textContent = supplement ? 'Return to main CV' : 'View right column';
  align(behavior);
}

function toggle() {
  show(!showingSupplement);
}

function showFragment() {
  const target = document.getElementById(window.location.hash.slice(1));
  if (!target || target === viewport || !viewport.contains(target)) return;

  show(Boolean(target.closest('.cv-supplement')), 'instant');
  viewport.scrollTo({
    top: viewport.scrollTop + target.getBoundingClientRect().top - viewport.getBoundingClientRect().top - 24,
    behavior: 'instant',
  });
}

function isTyping(element) {
  return element instanceof HTMLElement && (element.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(element.tagName));
}

document.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || isTyping(event.target)) return;
  let supplement;
  if (event.key === 'ArrowRight') supplement = true;
  else if (event.key === 'ArrowLeft' || event.key === 'Escape') supplement = false;
  else return;
  if (supplement === showingSupplement) return;
  event.preventDefault();
  show(supplement);
});

// A trackpad swipe sends a stream of wheel events, momentum included. Switch
// once when the swipe is clearly horizontal, then ignore the rest of it.
let wheelTotal = 0;
let wheelLocked = false;
let wheelTimer;

viewport.addEventListener('wheel', (event) => {
  const dx = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX;
  if (Math.abs(dx) <= Math.abs(event.shiftKey ? 0 : event.deltaY)) return;
  event.preventDefault();
  clearTimeout(wheelTimer);
  wheelTimer = setTimeout(() => { wheelTotal = 0; wheelLocked = false; }, 200);
  if (wheelLocked) return;
  wheelTotal += dx;
  if (Math.abs(wheelTotal) < 30) return;
  wheelLocked = true;
  show(wheelTotal > 0);
}, { passive: false });

// Touch: a clearly horizontal swipe switches columns.
let touchStart = null;

viewport.addEventListener('touchstart', (event) => {
  const touch = event.touches[0];
  touchStart = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
}, { passive: true });

viewport.addEventListener('touchend', (event) => {
  if (!touchStart) return;
  const touch = event.changedTouches[0];
  const dx = touch.clientX - touchStart.x;
  const dy = touch.clientY - touchStart.y;
  touchStart = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) show(dx < 0);
}, { passive: true });

// Tabbing into a column brings it into focus.
viewport.addEventListener('focusin', (event) => {
  if (event.target === viewport) return;
  show(Boolean(event.target.closest('.cv-supplement')));
});

preview.addEventListener('click', toggle);
shortcut.addEventListener('click', toggle);
window.addEventListener('resize', () => align('instant'));
window.addEventListener('hashchange', showFragment);

document.body.classList.add('cv-panning');
preview.hidden = false;
shortcut.hidden = false;
show(false);
showFragment();
