if (!customElements.get('myusa-product-actions')) {
  customElements.define('myusa-product-actions', class extends HTMLElement {
    connectedCallback() {
      if (this.initialized) return;
      this.initialized = true;
      const wishlist = this.querySelector('[data-wishlist]');
      const share = this.querySelector('[data-share]');
      const link = this.querySelector('[data-share-url]');
      const status = this.querySelector('[role="status"]');
      const storageKey = 'myusa:wishlist:' + this.dataset.productId;

      try {
        wishlist.setAttribute('aria-pressed', String(localStorage.getItem(storageKey) === '1'));
      } catch {
        // The page can still show a temporary selection when storage is blocked.
      }

      wishlist.addEventListener('click', () => {
        const saved = wishlist.getAttribute('aria-pressed') !== 'true';
        wishlist.setAttribute('aria-pressed', String(saved));
        link.hidden = true;
        try {
          if (saved) localStorage.setItem(storageKey, '1');
          else localStorage.removeItem(storageKey);
          status.textContent = saved ? 'Saved to your wishlist' : 'Removed from your wishlist';
        } catch {
          status.textContent = saved ? 'Selected for this visit' : 'Removed from your wishlist';
        }
      });

      share.addEventListener('click', async () => {
        status.textContent = '';
        link.hidden = true;
        if (navigator.share) {
          try {
            await navigator.share({ title: this.dataset.title, url: link.value });
            return;
          } catch (error) {
            if (error.name === 'AbortError') return;
          }
        }
        try {
          await navigator.clipboard.writeText(link.value);
          status.textContent = 'Product link copied';
        } catch {
          status.textContent = 'Copy the product link below';
          link.hidden = false;
          link.focus();
          link.select();
        }
      });
      this.hidden = false;
    }
  });
}
