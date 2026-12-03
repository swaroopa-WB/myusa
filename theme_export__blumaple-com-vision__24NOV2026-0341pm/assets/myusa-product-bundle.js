if (!customElements.get('myusa-product-bundle')) {
  customElements.define('myusa-product-bundle', class extends HTMLElement {
    connectedCallback() {
      if (this.initialized) return;
      this.initialized = true;
      const button = this.querySelector('[data-bundle-add]');
      const buttonLabel = button.querySelector('[data-bundle-add-label]');
      const total = this.querySelector('[data-bundle-total]');
      const count = this.querySelector('[data-bundle-count]');
      const savingsLabel = this.querySelector('[data-bundle-savings]');
      const status = this.querySelector('[data-bundle-status]');
      const format = new Intl.NumberFormat(document.documentElement.lang || 'en', {
        style: 'currency',
        currency: this.dataset.currency,
        minimumFractionDigits: 0
      });
      const selection = () => [...this.querySelectorAll('[data-bundle-item]:checked')];
      const update = () => {
        const selected = selection();
        const price = selected.reduce((sum, item) => sum + Number(item.dataset.price), 0);
        const savings = selected.reduce((sum, item) => sum + Number(item.dataset.savings), 0);
        const itemLabel = selected.length === 1 ? 'item' : 'items';
        total.textContent = format.format(price / 100);
        savingsLabel.hidden = savings === 0;
        savingsLabel.textContent = savings > 0
          ? `You save ${format.format(savings / 100)} (${Math.round(savings * 100 / (price + savings))}%)`
          : '';
        count.textContent = `${selected.length} ${itemLabel} selected`;
        buttonLabel.textContent = `Add ${selected.length} to Bag`;
        status.textContent = '';
      };

      this.addEventListener('change', update);
      button.addEventListener('click', async () => {
        const items = selection().map(item => ({ id: Number(item.value), quantity: 1 }));
        button.disabled = true;
        status.textContent = '';
        try {
          const response = await fetch(this.dataset.cartAdd, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ items })
          });
          const result = await response.json();
          if (!response.ok || result.status) {
            status.textContent = typeof result.description === 'string' ? result.description : 'Check item availability and try again.';
            return;
          }
          window.location.assign(this.dataset.cart);
        } catch {
          status.textContent = 'Couldn’t confirm the items were added. Check your bag before trying again.';
        } finally {
          button.disabled = false;
        }
      });
      button.disabled = false;
    }
  });
}
