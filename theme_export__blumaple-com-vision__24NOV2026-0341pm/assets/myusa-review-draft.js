(() => {
  const form = document.querySelector('[data-review-draft]');
  if (!form) return;

  const storageKey = 'myusa:router-review-preview:draft';
  const status = form.querySelector('[role="status"]');

  try {
    const draft = JSON.parse(localStorage.getItem(storageKey));
    for (const name of ['rating', 'title', 'body']) {
      if (typeof draft?.[name] === 'string') form.elements.namedItem(name).value = draft[name];
    }
  } catch {
    // The form remains usable if browser storage is unavailable.
  }

  form.querySelector("[type=submit]").disabled = false;

  form.addEventListener('submit', event => {
    event.preventDefault();
    try {
      localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(new FormData(form))));
      status.textContent = 'Draft saved in this browser.';
    } catch {
      status.textContent = 'Browser storage is unavailable. Your draft is still in the form.';
    }
  });
})();
