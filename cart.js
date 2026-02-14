// ========================
// CART SYSTEM (localStorage)
// ========================

const CART_KEY = 'yoki_cart';

function getCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
  catch { return []; }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(name, price, size) {
  const cart = getCart();
  // Check if same item + size exists
  const existing = cart.find(item => item.name === name && item.size === size);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ name, price, size, qty: 1 });
  }
  saveCart(cart);
  showCartToast(name);
  openCartDrawer();
}

function removeFromCart(index) {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  renderCartDrawer();
}

function updateCartQty(index, delta) {
  const cart = getCart();
  cart[index].qty += delta;
  if (cart[index].qty < 1) cart[index].qty = 1;
  saveCart(cart);
  renderCartDrawer();
}

function getCartTotal() {
  return getCart().reduce((sum, item) => sum + (item.price * item.qty), 0);
}

function getCartCount() {
  return getCart().reduce((sum, item) => sum + item.qty, 0);
}

function clearCart() {
  localStorage.removeItem(CART_KEY);
  updateCartBadge();
  renderCartDrawer();
}

// ========================
// CART BADGE
// ========================
function updateCartBadge() {
  const badges = document.querySelectorAll('.cart-badge');
  const count = getCartCount();
  badges.forEach(b => {
    b.textContent = count;
    b.style.display = count > 0 ? 'flex' : 'none';
  });
}

// ========================
// CART TOAST
// ========================
function showCartToast(name) {
  // Remove existing toast
  const old = document.querySelector('.cart-toast');
  if (old) old.remove();

  const toast = document.createElement('div');
  toast.className = 'cart-toast';
  toast.innerHTML = `✓ <strong>${name}</strong> added to cart`;
  document.body.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 2000);
}

// ========================
// CART DRAWER
// ========================
function openCartDrawer() {
  const drawer = document.getElementById('cartDrawer');
  const overlay = document.getElementById('cartOverlay');
  if (drawer && overlay) {
    drawer.classList.add('open');
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    renderCartDrawer();
  }
}

function closeCartDrawer() {
  const drawer = document.getElementById('cartDrawer');
  const overlay = document.getElementById('cartOverlay');
  if (drawer && overlay) {
    drawer.classList.remove('open');
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }
}

function renderCartDrawer() {
  const container = document.getElementById('cartItems');
  const totalEl = document.getElementById('cartTotal');
  const checkoutBtn = document.getElementById('cartCheckoutBtn');
  const emptyMsg = document.getElementById('cartEmpty');
  if (!container) return;

  const cart = getCart();

  if (cart.length === 0) {
    container.innerHTML = '';
    if (emptyMsg) emptyMsg.style.display = 'block';
    if (totalEl) totalEl.textContent = '₱0';
    if (checkoutBtn) checkoutBtn.style.display = 'none';
    return;
  }

  if (emptyMsg) emptyMsg.style.display = 'none';
  if (checkoutBtn) checkoutBtn.style.display = 'block';

  container.innerHTML = cart.map((item, i) => `
    <div class="cart-item">
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <p class="cart-item-meta">Size: ${item.size} · ₱${item.price}</p>
      </div>
      <div class="cart-item-actions">
        <div class="qty-controls">
          <button onclick="updateCartQty(${i}, -1)" class="qty-btn">−</button>
          <span class="qty-value">${item.qty}</span>
          <button onclick="updateCartQty(${i}, 1)" class="qty-btn">+</button>
        </div>
        <p class="cart-item-subtotal">₱${(item.price * item.qty).toLocaleString()}</p>
        <button onclick="removeFromCart(${i})" class="cart-remove" title="Remove">✕</button>
      </div>
    </div>
  `).join('');

  if (totalEl) totalEl.textContent = '₱' + getCartTotal().toLocaleString();
}

// ========================
// CHECKOUT FROM CART
// ========================
function cartCheckout() {
  closeCartDrawer();
  const cart = getCart();
  if (cart.length === 0) return;

  // Open order modal
  if (typeof openOrderModal === 'function') openOrderModal('');

  // Build items summary for the form
  const summary = cart.map(item =>
    `${item.name} (${item.size}) x${item.qty} = ₱${(item.price * item.qty).toLocaleString()}`
  ).join('\n');
  const total = getCartTotal();

  // Set hidden field with cart data
  const cartDataField = document.getElementById('cartData');
  if (cartDataField) {
    cartDataField.value = summary + '\n\nTotal: ₱' + total.toLocaleString();
  }

  // Update total display
  const totalDisplay = document.getElementById('totalDisplay');
  if (totalDisplay) {
    totalDisplay.textContent = '₱' + total.toLocaleString();
    totalDisplay.style.display = 'block';
  }

  // Hide single-item fields, show cart summary
  const singleItemFields = document.getElementById('singleItemFields');
  const cartSummaryBlock = document.getElementById('cartSummaryBlock');
  if (singleItemFields) singleItemFields.style.display = 'none';
  if (cartSummaryBlock) {
    cartSummaryBlock.style.display = 'block';
    const summaryHtml = cart.map(item => `
      <div class="cart-summary-line">
        <span>${item.name} <small>(${item.size}) ×${item.qty}</small></span>
        <span>₱${(item.price * item.qty).toLocaleString()}</span>
      </div>
    `).join('');
    cartSummaryBlock.innerHTML = `
      <label>Your Cart</label>
      <div class="cart-summary-box">${summaryHtml}
        <div class="cart-summary-total">
          <strong>Total</strong><strong>₱${total.toLocaleString()}</strong>
        </div>
      </div>`;
  }
}

// ========================
// ADD TO CART FROM PRODUCT CARDS
// ========================
function getCardBasePrice(card) {
  const priceText = card.querySelector('.price')?.dataset.base || card.querySelector('.price')?.textContent || '0';
  return parseInt(priceText.replace(/[^\d]/g, '')) || 0;
}

function updateCardPrice(card) {
  const priceEl = card.querySelector('.price');
  if (!priceEl) return;
  const base = parseInt(priceEl.dataset.base) || 0;
  const sizeSelect = card.querySelector('.size-select');
  const size = sizeSelect ? sizeSelect.value : '';
  const final = (base > 0 && ['3XL','4XL','5XL'].includes(size)) ? base + 30 : base;
  priceEl.textContent = '\u20B1' + final;
}

function initCardSizeListeners() {
  document.querySelectorAll('.product-card').forEach(card => {
    const priceEl = card.querySelector('.price');
    const sizeSelect = card.querySelector('.size-select');
    // Store base price
    if (priceEl && !priceEl.dataset.base) {
      priceEl.dataset.base = parseInt(priceEl.textContent.replace(/[^\d]/g, '')) || 0;
    }
    if (sizeSelect) {
      sizeSelect.addEventListener('change', () => updateCardPrice(card));
    }
  });
}

function initAddToCartButtons() {
  document.querySelectorAll('.btn-add-cart').forEach(btn => {
    btn.addEventListener('click', function(e) {
      e.preventDefault();
      const card = this.closest('.product-card');
      if (!card) return;

      const name = card.querySelector('h3')?.textContent || 'Unknown';
      const base = parseInt(card.querySelector('.price')?.dataset.base) || 0;
      const sizeSelect = card.querySelector('.size-select');
      const size = sizeSelect ? sizeSelect.value : '';
      const price = (base > 0 && ['3XL','4XL','5XL'].includes(size)) ? base + 30 : base;

      if (!size) {
        sizeSelect.focus();
        sizeSelect.classList.add('shake');
        setTimeout(() => sizeSelect.classList.remove('shake'), 500);
        return;
      }

      addToCart(name, price, size);
    });
  });
}

// ========================
// INIT
// ========================
document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  initCardSizeListeners();
  initAddToCartButtons();

  const cartOverlay = document.getElementById('cartOverlay');
  const cartCloseBtn = document.getElementById('cartCloseBtn');
  if (cartOverlay) cartOverlay.addEventListener('click', closeCartDrawer);
  if (cartCloseBtn) cartCloseBtn.addEventListener('click', closeCartDrawer);

  // Cart icon click
  document.querySelectorAll('.cart-icon-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openCartDrawer();
    });
  });
});
