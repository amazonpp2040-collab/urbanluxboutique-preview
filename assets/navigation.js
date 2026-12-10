(function () {
  'use strict';

  var button = document.querySelector('.ulb-menu-toggle');
  var menu = document.querySelector('#ulb-navigation');

  if (!button || !menu) return;

  button.addEventListener('click', function () {
    var isOpen = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!isOpen));
    menu.classList.toggle('is-open', !isOpen);
  });

  menu.addEventListener('click', function (event) {
    if (event.target.closest('a')) {
      button.setAttribute('aria-expanded', 'false');
      menu.classList.remove('is-open');
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      button.setAttribute('aria-expanded', 'false');
      menu.classList.remove('is-open');
      button.focus();
    }
  });
}());
