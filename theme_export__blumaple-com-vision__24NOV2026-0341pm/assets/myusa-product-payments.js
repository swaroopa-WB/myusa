(() => {
  const offers = document.querySelectorAll('.myusa-pdp-offer-body');

  for (const offer of offers) {
    function styleBadgeFrame() {
      const frame = offer.querySelector('iframe#trust-bar');
      if (!frame) return;

      function updateFrame() {
        const frameDocument = frame.contentDocument;
        if (!frameDocument?.head || frameDocument.getElementById('myusa-badge-layout')) return;
        const style = frameDocument.createElement('style');
        style.id = 'myusa-badge-layout';
        style.textContent = `
          .badgesContainer {
            display: grid !important;
            grid-auto-flow: column;
            grid-auto-columns: minmax(0, 1fr);
            gap: 6px;
          }
          .badgeContainer {
            width: 100% !important;
            height: 34px !important;
          }
          .badgeContainer img { object-fit: contain; }
        `;
        frameDocument.head.append(style);
      }

      frame.addEventListener('load', updateFrame);
      updateFrame();

      const label = document.createElement('p');
      label.className = 'myusa-pdp-payment-label';
      label.textContent = 'Secure transaction';
      frame.before(label);
      frame.parentElement.classList.add('myusa-pdp-payment-widget');
      observer.disconnect();
    }

    const observer = new MutationObserver(styleBadgeFrame);
    observer.observe(offer, { childList: true, subtree: true });
    styleBadgeFrame();
  }
})();
