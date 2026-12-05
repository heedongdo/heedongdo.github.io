'use strict';

for (const trigger of document.querySelectorAll('.cv-panel-trigger')) {
  const panel = document.getElementById(trigger.getAttribute('aria-controls'));
  trigger.addEventListener('click', () => panel.showModal());
  trigger.hidden = false;
}
