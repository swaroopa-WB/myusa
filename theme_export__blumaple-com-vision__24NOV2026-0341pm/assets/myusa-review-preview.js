(() => {
  const form = document.querySelector('[data-review-preview]');
  if (!form) return;

  const storageKey = 'myusa:router-review-preview:submission';
  const card = document.querySelector('[data-submitted-review]');
  const status = form.querySelector('[role="status"]');

  function showReview(review) {
    const stars = card.querySelector('[data-review-stars]');
    stars.textContent = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
    stars.setAttribute('aria-label', review.rating + ' out of 5 stars');
    card.querySelector('[data-review-title]').textContent = review.title;
    card.querySelector('[data-review-body]').textContent = review.body;
    card.hidden = false;
  }

  try {
    const review = JSON.parse(localStorage.getItem(storageKey));
    if (review && Number.isInteger(review.rating) && review.rating >= 1 && review.rating <= 5) showReview(review);
  } catch {
    // Storage is optional for the preview.
  }

  form.querySelector('[type=submit]').disabled = false;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const review = { rating: Number(data.get('rating')), title: data.get('title').trim(), body: data.get('body').trim() };
    if (!review.title || !review.body) {
      status.textContent = 'Enter a title and a review.';
      return;
    }
    showReview(review);
    form.reset();
    card.focus();
    try {
      localStorage.setItem(storageKey, JSON.stringify(review));
      status.textContent = 'Review submitted to this preview.';
    } catch {
      status.textContent = 'Review shown for this visit.';
    }
  });
})();
