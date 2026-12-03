/**
 *  @class
 *  @function RecentlyViewedProducts
 */
if (!customElements.get('recently-viewed-products')) {
  class RecentlyViewedProducts extends HTMLElement {
    constructor() {
      super();

      this.marketplaceCards = this.hasAttribute('data-marketplace-cards');
      const view = this.marketplaceCards ? 'marketplace-recently-viewed' : 'recently-viewed';
      this.url = theme.routes.search_url + `?view=${view}&type=product&q=`;
      this.container = this.querySelector('.products');
      this.currentId = this.dataset.productHandle;
      this.max = 4;
    }
    connectedCallback() {
      this.buildUrl();
    }
    buildUrl() {
      let viewed = window.recentlyViewedIds;
      try {
        const stored = JSON.parse(localStorage.getItem('recently-viewed'));
        if (Array.isArray(stored)) viewed = stored;
      } catch {
        // Browsing history is optional when storage is unavailable.
      }
      const handles = viewed
        .filter(handle => handle !== this.currentId)
        .slice(0, this.max);
      if (!handles.length) return;
      const query = handles.map(handle => 'handle:' + handle).join(' OR ');
      this.url += encodeURIComponent(query);
      this.fetchProducts(handles);
    }
    fetchProducts(handles) {
      fetch(this.url)
        .then(response => response.text())
        .then(text => {
          const html = document.createElement('div');
          html.innerHTML = text;
          const recommendations = html.querySelector('.products');

          if (recommendations && recommendations.innerHTML.trim().length) {
            if (this.marketplaceCards) {
              const cards = new Map([...recommendations.children].map(card => [card.dataset.productHandle, card]));
              const ordered = [...new Set(handles)].map(handle => cards.get(handle)).filter(Boolean);
              this.container.replaceChildren(...ordered);
            } else {
              this.container.innerHTML = recommendations.innerHTML;
            }
            this.classList.toggle('product-recommendations--loaded', this.container.children.length > 0);
          }

        })
        .catch(e => {
          console.error(e);
        });
    }
  }

  customElements.define('recently-viewed-products', RecentlyViewedProducts);
}