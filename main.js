// ========================
// IMAGE LIGHTBOX
// ========================
let lightboxImages = [];
let lightboxIndex = 0;

function createLightbox() {
  if (document.getElementById('lightboxOverlay')) return;

  const overlay = document.createElement('div');
  overlay.className = 'lightbox-overlay';
  overlay.id = 'lightboxOverlay';
  overlay.innerHTML = `
    <button class="lightbox-close" id="lightboxClose">✕</button>
    <button class="lightbox-nav lightbox-prev" id="lightboxPrev">‹</button>
    <img id="lightboxImg" src="" alt="Zoomed view">
    <button class="lightbox-nav lightbox-next" id="lightboxNext">›</button>
  `;
  document.body.appendChild(overlay);

  overlay.addEventListener('click', function(e) {
    if (e.target === overlay) closeLightbox();
  });
  document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
  document.getElementById('lightboxPrev').addEventListener('click', function(e) {
    e.stopPropagation();
    lightboxIndex = (lightboxIndex - 1 + lightboxImages.length) % lightboxImages.length;
    showLightboxImage();
  });
  document.getElementById('lightboxNext').addEventListener('click', function(e) {
    e.stopPropagation();
    lightboxIndex = (lightboxIndex + 1) % lightboxImages.length;
    showLightboxImage();
  });
}

function showLightboxImage() {
  const img = document.getElementById('lightboxImg');
  if (img && lightboxImages[lightboxIndex]) {
    img.src = lightboxImages[lightboxIndex];
  }
  // Show/hide nav arrows
  const prev = document.getElementById('lightboxPrev');
  const next = document.getElementById('lightboxNext');
  if (prev) prev.style.display = lightboxImages.length > 1 ? 'block' : 'none';
  if (next) next.style.display = lightboxImages.length > 1 ? 'block' : 'none';
}

function openLightbox(imgSrc) {
  createLightbox();
  // Collect all product images on the page
  lightboxImages = [];
  document.querySelectorAll('.product-img img').forEach(img => {
    lightboxImages.push(img.src);
  });
  lightboxIndex = lightboxImages.indexOf(imgSrc);
  if (lightboxIndex === -1) lightboxIndex = 0;
  showLightboxImage();
  document.getElementById('lightboxOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  const overlay = document.getElementById('lightboxOverlay');
  if (overlay) overlay.classList.remove('open');
  document.body.style.overflow = '';
}

// Keyboard navigation
document.addEventListener('keydown', function(e) {
  const overlay = document.getElementById('lightboxOverlay');
  if (!overlay || !overlay.classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') {
    lightboxIndex = (lightboxIndex - 1 + lightboxImages.length) % lightboxImages.length;
    showLightboxImage();
  }
  if (e.key === 'ArrowRight') {
    lightboxIndex = (lightboxIndex + 1) % lightboxImages.length;
    showLightboxImage();
  }
});

// Attach click to all product images
document.addEventListener('DOMContentLoaded', function() {
  document.querySelectorAll('.product-img img').forEach(img => {
    img.addEventListener('click', function() {
      openLightbox(this.src);
    });
  });
});

// ========================
// CUSTOM TEE MODAL
// ========================
function openCustomModal(e) {
  if (e) e.preventDefault();
  const overlay = document.getElementById('customOverlay');
  const modal = document.getElementById('customModal');
  if (overlay) overlay.classList.add('open');
  if (modal) modal.classList.add('open');
  document.body.style.overflow = 'hidden';
  closeMobile();
}

function closeCustomModal() {
  const overlay = document.getElementById('customOverlay');
  const modal = document.getElementById('customModal');
  if (overlay) overlay.classList.remove('open');
  if (modal) modal.classList.remove('open');
  document.body.style.overflow = '';
}

// ========================
// CUSTOM TEE FORM
// ========================
(function() {
  const form = document.getElementById('customForm');
  if (form) {
    form.addEventListener('submit', async function(e) {
      e.preventDefault();
      const btn = document.getElementById('customSubmitBtn');
      const status = document.getElementById('customFormStatus');
      btn.disabled = true;
      btn.textContent = 'Sending...';
      status.textContent = '';

      const payload = {
        access_key: '1f861764-8b24-4d22-9865-c0311ca75ee0',
        subject: '🎨 Custom Tee Request!',
        from_name: 'Yoki Department Website',
        name: form.querySelector('[name="name"]').value,
        phone: form.querySelector('[name="phone"]').value,
        email: form.querySelector('[name="email"]').value,
        size: form.querySelector('[name="size"]').value,
        quantity: form.querySelector('[name="quantity"]').value,
        colors: form.querySelector('[name="colors"]').value,
        description: form.querySelector('[name="description"]').value
      };

      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.success) {
          status.style.color = '#16a34a';
          status.textContent = '✅ Request sent! We\'ll get back to you soon.';
          form.reset();
          setTimeout(() => closeCustomModal(), 2500);
        } else {
          throw new Error(data.message || 'Something went wrong');
        }
      } catch (err) {
        status.style.color = '#dc2626';
        status.textContent = '❌ ' + err.message + '. Try again or message us on Facebook.';
      }
      btn.disabled = false;
      btn.textContent = 'Submit Custom Request';
    });
  }
})();

// ========================
// MOBILE MENU
// ========================
const menuBtn = document.getElementById('mobileMenu');
const mobileNav = document.getElementById('mobileNav');
if (menuBtn && mobileNav) {
  menuBtn.addEventListener('click', () => mobileNav.classList.toggle('open'));
}
function closeMobile() { if (mobileNav) mobileNav.classList.remove('open'); }

// ========================
// ORDER MODAL
// ========================
const modal = document.getElementById('orderModal');
const modalOverlay = document.getElementById('modalOverlay');
const modalClose = document.getElementById('modalClose');
const designSelect = document.getElementById('designSelect');

function openOrderModal(designName) {
  if (modal) {
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    if (designName && designSelect) {
      for (let opt of designSelect.options) {
        if (opt.value === designName) {
          opt.selected = true;
          break;
        }
      }
    }
  }
}

function closeOrderModal() {
  if (modal) {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }
}

if (modalOverlay) modalOverlay.addEventListener('click', closeOrderModal);
if (modalClose) modalClose.addEventListener('click', closeOrderModal);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeOrderModal(); });

// "Order Now" buttons on product cards
document.querySelectorAll('.btn-order').forEach(btn => {
  btn.addEventListener('click', e => {
    e.preventDefault();
    const card = btn.closest('.product-card');
    if (!card) return;
    const name = card.querySelector('h3')?.textContent || '';
    const cardSize = card.querySelector('.size-select');
    const size = cardSize ? cardSize.value : '';

    // Require size selection
    if (cardSize && !size) {
      cardSize.focus();
      cardSize.classList.add('shake');
      setTimeout(() => cardSize.classList.remove('shake'), 500);
      return;
    }

    openOrderModal(name);

    // Pre-fill size in the modal
    if (size) {
      const modalSize = document.querySelector('#orderForm select[name="size"]');
      if (modalSize) {
        for (let opt of modalSize.options) {
          if (opt.value === size) { opt.selected = true; break; }
        }
      }
    }

    // Update total with the pre-filled selections
    setTimeout(updateTotal, 50);
  });
});

// Nav "Order Now" button only
document.querySelectorAll('.btn-nav').forEach(btn => {
  if (modal) {
    btn.addEventListener('click', e => {
      e.preventDefault();
      openOrderModal('');
    });
  }
});

// ========================
// ORDER FORM SUBMISSION
// ========================
const orderForm = document.getElementById('orderForm');
const formStatus = document.getElementById('formStatus');
const submitBtn = document.getElementById('submitBtn');

if (orderForm) {
  orderForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Show loading state
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
    formStatus.className = 'form-status';
    formStatus.textContent = '';

    const formData = new FormData(this);

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();

      if (data.success) {
        formStatus.className = 'form-status success';
        formStatus.innerHTML = '✅ Order sent! We\'ll reach out to confirm your order shortly.';
        orderForm.reset();
        // Clear cart if it was a cart checkout
        if (typeof clearCart === 'function') clearCart();
        // Reset modal view
        const sif = document.getElementById('singleItemFields');
        const csb = document.getElementById('cartSummaryBlock');
        if (sif) sif.style.display = '';
        if (csb) csb.style.display = 'none';
        // Auto-close modal after 3 seconds
        setTimeout(closeOrderModal, 3000);
      } else {
        throw new Error(data.message || 'Something went wrong');
      }
    } catch (err) {
      formStatus.className = 'form-status error';
      formStatus.innerHTML = '❌ Failed to send. Please try again or message us directly on <a href="https://www.facebook.com/profile.php?id=61578944964066" target="_blank">Facebook</a>.';
    }

    submitBtn.disabled = false;
    submitBtn.textContent = 'Place Order';
  });
}

// ========================
// QUANTITY PRICE UPDATE
// ========================
const xlSizes = ['3XL','4XL','5XL'];

function updateTotal() {
  const td = document.getElementById('totalDisplay');
  const ds = document.getElementById('designSelect');
  const qi = document.getElementById('qtyInput');
  const ss = document.querySelector('#orderForm select[name="size"]');
  if (!td || !ds) return;

  const opt = ds.options[ds.selectedIndex];
  const basePrice = opt ? parseInt(opt.dataset.price) || 0 : 0;
  const size = ss ? ss.value : '';
  const price = (basePrice > 0 && xlSizes.includes(size)) ? basePrice + 30 : basePrice;
  const qty = qi ? (parseInt(qi.value) || 1) : 1;

  if (price > 0) {
    td.textContent = '\u20B1' + (price * qty).toLocaleString();
    td.style.display = 'block';
  } else {
    td.style.display = 'none';
  }
}

// Use event delegation on the order form so it always works
document.addEventListener('change', function(e) {
  const el = e.target;
  if (el.closest && el.closest('#orderForm')) updateTotal();
});
document.addEventListener('input', function(e) {
  const el = e.target;
  if (el.closest && el.closest('#orderForm')) updateTotal();
});

// ========================
// PAYMENT METHOD
// ========================
const paymentSelect = document.getElementById('paymentMethod');
const paymentInfo = document.getElementById('paymentInfo');
const refGroup = document.getElementById('refGroup');

if (paymentSelect) {
  paymentSelect.addEventListener('change', function() {
    const method = this.value;
    
    // Payment instructions
    const instructions = {
      gcash: `<div class="payment-details">
        <p><strong>GCash Number:</strong> 0906 262 3502 / 0961 086 5419</p>
        <p><strong>Account Name:</strong> Kc Mae Denorte</p>
        <p>Send the exact amount, then send your payment screenshot to our email or Facebook.</p>
      </div>`,
      maya: `<div class="payment-details">
        <p><strong>Maya Number:</strong> 0906 262 3502 / 0961 086 5419</p>
        <p><strong>Account Name:</strong> Kc Mae Denorte</p>
        <p>Send the exact amount, then send your payment screenshot to our email or Facebook.</p>
      </div>`,
      bank: `<div class="payment-details">
        <p><strong>Bank Transfer via InstaPay</strong></p>
        <p><strong>Account Name:</strong> KC Mae Denorte</p>
        <p><strong>Bank:</strong> MariBank (****3078)</p>
        <p>Scan the QR code below to pay, then send your payment screenshot to our email or Facebook.</p>
        <div class="qr-code-wrap">
          <img src="qr-bank.jpg" alt="InstaPay QR Code" class="qr-code-img">
        </div>
      </div>`
    };

    if (paymentInfo) {
      paymentInfo.innerHTML = instructions[method] || '';
    }

    // Show/hide proof of payment upload for all payment methods
    if (refGroup) {
      const showUpload = (method === 'gcash' || method === 'maya' || method === 'bank');
      refGroup.style.display = showUpload ? 'block' : 'none';
      const fileInput = refGroup.querySelector('input[type="file"]');
      if (fileInput) {
        fileInput.required = showUpload;
      }
    }
  });
}

// ========================
// SMOOTH SCROLL
// ========================
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const href = a.getAttribute('href');
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
      closeMobile();
    }
  });
});
