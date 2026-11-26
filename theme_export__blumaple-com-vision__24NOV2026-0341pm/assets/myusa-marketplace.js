(() => {
  const timers = new WeakMap();

  function initialize(root) {
    root.querySelectorAll('[data-marketplace-stars]').forEach((field) => {
      if (field.hasChildNodes()) return;
      const stars = document.createDocumentFragment();

      for (let index = 0; index < 80; index += 1) {
        const star = document.createElement('span');
        const size = Math.random() * 3 + 1;
        star.className = 'star';
        star.style.width = star.style.height = `${size}px`;
        star.style.left = `${Math.random() * 100}%`;
        star.style.top = `${Math.random() * 100}%`;
        star.style.animationDelay = `${Math.random() * 3}s`;
        star.style.animationDuration = `${2 + Math.random() * 3}s`;
        stars.append(star);
      }

      field.append(stars);
    });

    root.querySelectorAll('[data-marketplace-countdown]').forEach((timer) => {
      if (timers.has(timer)) return;

      const deadline = Date.parse(timer.dataset.marketplaceCountdown);
      const label = timer.parentElement.querySelector('[data-countdown-label]');
      const hours = timer.querySelector('[data-countdown-h]');
      const minutes = timer.querySelector('[data-countdown-m]');
      const seconds = timer.querySelector('[data-countdown-s]');

      function update() {
        const remaining = Math.ceil((deadline - Date.now()) / 1000);
        const active = Number.isFinite(remaining) && remaining > 0;
        timer.hidden = label.hidden = !active;
        if (!active) {
          clearInterval(timers.get(timer));
          timers.delete(timer);
          return;
        }

        hours.textContent = String(Math.floor(remaining / 3600)).padStart(2, '0');
        minutes.textContent = String(Math.floor(remaining / 60) % 60).padStart(2, '0');
        seconds.textContent = String(remaining % 60).padStart(2, '0');
      }

      timers.set(timer, setInterval(update, 1000));
      update();
    });
  }

  const openDropdowns = '.marketplace-nav-dropdown[open]';

  document.addEventListener('click', (event) => {
    document.querySelectorAll(openDropdowns).forEach((dropdown) => {
      if (!dropdown.contains(event.target)) dropdown.open = false;
    });
  }, true);

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const dropdown = event.target.closest(openDropdowns);
    if (!dropdown) return;

    event.preventDefault();
    dropdown.open = false;
    dropdown.querySelector('summary').focus();
  });

  document.addEventListener('input', (event) => {
    const email = event.target;
    if (email.matches('[data-account-form] input[type="email"]')) {
      email.form.querySelector('button[type="submit"]').disabled = !email.validity.valid;
    }
  });

  function setAccountMode(dialog, signUp) {
    const form = dialog.querySelector('[data-account-form]');
    if (!form) return;

    const label = signUp ? 'Sign up' : 'Sign in';
    const submit = form.querySelector('button[type="submit"]');
    dialog.querySelector('h2').textContent = label;
    submit.textContent = label;
    submit.disabled = !form.elements.email.validity.valid;
    dialog.querySelector('[data-account-sign-in-footer]').hidden = signUp;
    dialog.querySelector('[data-account-sign-up-footer]').hidden = !signUp;
  }

  document.addEventListener('click', (event) => {
    const switcher = event.target.closest('[data-account-mode]');
    if (switcher) {
      const dialog = switcher.closest('[data-account-dialog]');
      setAccountMode(dialog, switcher.dataset.accountMode === 'signup');
      dialog.querySelector('input[type="email"]').focus();
      return;
    }

    const trigger = event.target.closest('[data-account-open]');
    if (!trigger || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const dialog = trigger.closest('.marketplace-chrome').querySelector('[data-account-dialog]');
    if (typeof dialog?.showModal !== 'function') return;

    event.preventDefault();
    if (!dialog.open) {
      setAccountMode(dialog, false);
      dialog.showModal();
    }
  });

  document.addEventListener('submit', (event) => {
    const form = event.target;
    if (!form.matches('[data-account-form]')) return;

    event.preventDefault();
    const signIn = new URL(form.dataset.signInUrl, window.location.href);
    signIn.searchParams.set('login_hint', form.elements.email.value.trim());
    window.location.assign(signIn.href);
  });

  document.addEventListener('click', (event) => {
    const link = event.target.closest('[data-marketplace-cart-add]');
    if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    const form = document.createElement('form');
    form.method = 'post';
    form.action = link.dataset.marketplaceCartAdd;
    form.hidden = true;

    const variant = document.createElement('input');
    variant.type = 'hidden';
    variant.name = 'id';
    variant.value = link.dataset.variantId;
    form.append(variant);
    document.body.append(form);
    form.submit();
  });

  initialize(document);
  document.addEventListener('shopify:section:load', (event) => initialize(event.target));
  document.addEventListener('shopify:section:unload', (event) => {
    event.target.querySelectorAll('[data-marketplace-countdown]').forEach((timer) => {
      clearInterval(timers.get(timer));
      timers.delete(timer);
    });
  });
})();

customElements.define('marketplace-carousel', class extends HTMLElement {
  connectedCallback() {
    if (this.dataset.ready) return;
    const slides = [...this.querySelectorAll('[data-category-slide]')];
    const dots = [...this.querySelectorAll('[data-category-index]')];
    const controls = this.querySelector('[data-category-controls]');
    if (slides.length < 2 || !controls) return;

    this.dataset.ready = 'true';
    controls.hidden = false;
    let active = 0;

    controls.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      const next = button.dataset.categoryIndex === undefined
        ? active + Number(button.dataset.categoryStep)
        : Number(button.dataset.categoryIndex);
      const index = (next + slides.length) % slides.length;
      if (index === active) return;

      slides[active].hidden = true;
      dots[active].removeAttribute('aria-current');
      slides[index].hidden = false;
      dots[index].setAttribute('aria-current', 'true');
      this.querySelector('[role="status"]').textContent = `${slides[index].querySelector('h2').textContent}, slide ${index + 1} of ${slides.length}`;
      active = index;
    });
  }
});
