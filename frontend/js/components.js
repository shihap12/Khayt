// ============================================================
// frontend/js/components.js
// Navbar + Footer + Toast — مشتركة بكل الصفحات
// ============================================================

// ── كشف موقع الصفحة الحالية ──────────────────────────────────
function _pagePath(name) {
  // من index.html (frontend/) → pages/page.html
  // من pages/*.html           → page.html  (نفس المجلد)
  const p = window.location.pathname;
  const inPages = p.includes('/pages/');
  if (name === 'index') return inPages ? '../index.html' : 'index.html';
  return inPages ? name + '.html' : 'pages/' + name + '.html';
}

// ── Navbar HTML ──────────────────────────────────────────────
function buildNavbar(activePage) {
  const links = [
    { href: _pagePath('index'),      label: 'الرئيسية',    key: 'home' },
    { href: _pagePath('store'),      label: 'المتجر',      key: 'store' },
    { href: _pagePath('categories'), label: 'التصنيفات',   key: 'categories' },
    { href: _pagePath('about'),      label: 'قصتنا',       key: 'about' },
    { href: _pagePath('contact'),    label: 'تواصل معنا',  key: 'contact' },
  ];

  const navLinks = links.map(l =>
    `<a href="${l.href}" class="nav-link${activePage === l.key ? ' active' : ''}">${l.label}</a>`
  ).join('');

  return `
    <div class="announce-bar">
      <span>قطع مطرزة بعناية وبأيدي ماهرة</span>
      <span class="dot">✦</span>
      <span>شحن لكل المحافظات</span>
    </div>
    <nav class="navbar">
      <div class="navbar-inner">
        <a href="${_pagePath('index')}" class="logo">
          <span class="logo-ar">خيط</span>
          <span class="logo-en">KHAYT</span>
        </a>
        <div class="nav-links" id="navLinks">${navLinks}
          <a href="${_pagePath('store')}" class="nav-btn-shop">تسوّق الآن</a>
        </div>
        <div class="nav-actions">
          <button class="icon-btn" id="searchBtn" title="بحث">
            <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"/></svg>
          </button>
          <a href="${_pagePath('wishlist')}" class="icon-btn" id="wishBtn" title="المفضلة">
            <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"/></svg>
            <span class="badge" id="wishCount" style="display:none">0</span>
          </a>
          <a href="${_pagePath('cart')}" class="icon-btn" id="cartBtn" title="السلة">
            <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z"/></svg>
            <span class="badge" id="cartCount" style="display:none">0</span>
          </a>
          <a href="${_pagePath('login')}" class="icon-btn" id="loginNavBtn" title="تسجيل الدخول">
            <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"/></svg>
          </a>
          <button class="burger-btn" id="burgerBtn">
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>
    </nav>
    <!-- Mobile menu -->
    <div class="mobile-menu" id="mobileMenu">
      <button class="mobile-close" id="mobileClose">✕</button>
      ${links.map(l=>`<a href="${l.href}">${l.label}</a>`).join('')}
      <a href="${_pagePath('login')}">👤 تسجيل الدخول</a>
      <a href="${_pagePath('store')}" style="color:#354536;font-weight:700;">🛍️ تسوّق الآن</a>
    </div>
    <!-- Search overlay -->
    <div class="search-overlay" id="searchOverlay">
      <div class="search-box">
        <input type="text" id="searchInput" placeholder="ابحث عن ثوب، تطريز، إكسسوار..." />
        <p style="margin-top:10px;font-size:12px;color:#9CA39A;">اضغط Enter للبحث · Escape للإغلاق</p>
      </div>
    </div>`;
}

// ── Footer HTML ──────────────────────────────────────────────
function buildFooter() {
  return `
    <footer class="footer">
      <div class="footer-main">
        <div class="footer-brand">
          <a href="${_pagePath('index')}" class="logo" style="text-decoration:none;">
            <span class="logo-ar">خيط</span>
            <span class="logo-en">KHAYT</span>
          </a>
          <p>متجر الأزياء الفلسطينية التراثية — نحيك الموروث بأيدي فلسطينية أصيلة ونقدمه للعالم بأسلوب عصري.</p>
          <div class="social-row">
            <a href="#" class="social-btn" title="Instagram">📷</a>
            <a href="#" class="social-btn" title="Facebook">👍</a>
            <a href="#" class="social-btn" title="WhatsApp">📱</a>
            <a href="#" class="social-btn" title="TikTok">🎵</a>
          </div>
        </div>
        <div class="footer-col">
          <h4>المتجر</h4>
          <ul>
            <li><a href="${_pagePath('store')}">جميع المنتجات</a></li>
            <li><a href="${_pagePath('categories')}">التصنيفات</a></li>
            <li><a href="${_pagePath('store')}?sale=1">العروض</a></li>
            <li><a href="${_pagePath('store')}?new=1">وصل حديثاً</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>حسابي</h4>
          <ul>
            <li><a href="${_pagePath('wishlist')}">المفضلة</a></li>
            <li><a href="${_pagePath('cart')}">سلة التسوق</a></li>
            <li><a href="${_pagePath('track-order')}">تتبّع طلبي</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>معلومات</h4>
          <ul>
            <li><a href="${_pagePath('about')}">قصتنا</a></li>
            <li><a href="${_pagePath('contact')}">تواصل معنا</a></li>
            <li><a href="#">سياسة الإرجاع</a></li>
            <li><a href="#">الخصوصية</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <p>© 2025 خيط KHAYT. جميع الحقوق محفوظة. صُنعت بحب وفخر في فلسطين 🇵🇸</p>
        <div class="payment-badges">
          <span>Visa</span><span>Mastercard</span><span>PayPal</span><span>دفع عند الاستلام</span>
        </div>
      </div>
    </footer>`;
}

// ── Inject into page ─────────────────────────────────────────
function initComponents(activePage = '') {
  const navEl = document.getElementById('navbar');
  const footEl = document.getElementById('footer');
  if (navEl)  navEl.innerHTML  = buildNavbar(activePage);
  if (footEl) footEl.innerHTML = buildFooter();

  // Search toggle
  const searchBtn     = document.getElementById('searchBtn');
  const searchOverlay = document.getElementById('searchOverlay');
  const searchInput   = document.getElementById('searchInput');
  const burgerBtn     = document.getElementById('burgerBtn');
  const mobileMenu    = document.getElementById('mobileMenu');
  const mobileClose   = document.getElementById('mobileClose');

  if (searchBtn) {
    searchBtn.addEventListener('click', () => {
      searchOverlay.style.display = 'flex';
      searchInput.focus();
    });
    searchOverlay.addEventListener('click', e => {
      if (e.target === searchOverlay) searchOverlay.style.display = 'none';
    });
    searchInput.addEventListener('keydown', e => {
      if (e.key === 'Enter' && searchInput.value.trim()) {
        window.location.href = `${_pagePath('store')}?q=${encodeURIComponent(searchInput.value.trim())}`;
      }
      if (e.key === 'Escape') searchOverlay.style.display = 'none';
    });
  }

  if (burgerBtn) {
    burgerBtn.addEventListener('click', () => mobileMenu.classList.add('open'));
    mobileClose.addEventListener('click', () => mobileMenu.classList.remove('open'));
  }

  // Update cart + wishlist counts
  refreshCounts();
}

async function refreshCounts() {
  try {
    const cart = await CartAPI.get();
    const wish = await WishlistAPI.get();
    const cc   = document.getElementById('cartCount');
    const wc   = document.getElementById('wishCount');
    if (cc && cart.count > 0)  { cc.textContent = cart.count;  cc.style.display = 'flex'; }
    if (wc && wish.count > 0)  { wc.textContent = wish.count;  wc.style.display = 'flex'; }
  } catch {}
}

// ── Toast ────────────────────────────────────────────────────
function showToast(msg, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.style.cssText = 'position:fixed;bottom:24px;left:24px;z-index:9999;display:flex;flex-direction:column;gap:10px;';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.style.cssText = `
    padding:14px 20px;
    background:${type === 'error' ? '#DC2626' : '#1F2F21'};
    color:white;
    border-radius:12px;
    font-size:14px;
    font-weight:500;
    box-shadow:0 8px 24px rgba(0,0,0,.2);
    animation:slideUp .3s ease;
    min-width:240px;
    font-family:'IBM Plex Sans Arabic',sans-serif;
    direction:rtl;
  `;
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity='0'; toast.style.transition='opacity .3s'; setTimeout(()=>toast.remove(),300); }, 3000);
}

// ── Product Card HTML ─────────────────────────────────────────
function productCardHTML(p) {
  const emojis = ['👗','🧣','👔','👜','📿','🧥'];
  const emoji  = emojis[(p.id - 1) % 6];
  const badge  = p.badge ? `<span class="product-badge ${p.badge==='جديد'?'badge-new':p.badge==='تخفيض'?'badge-sale':'badge-featured'}">${p.badge}</span>` : '';
  const oldPrice = p.old_price ? `<span class="price-old">₪${p.old_price}</span>` : '';
  const stars  = '★'.repeat(p.rating) + '☆'.repeat(5 - p.rating);
  return `
    <div class="product-card" data-id="${p.id}">
      <div class="product-img">
        <div class="product-emoji">${emoji}</div>
        ${badge}
        <div class="product-actions">
          <button class="action-btn wish-btn" data-id="${p.id}" title="أضف للمفضلة">♡</button>
          <a href="${_pagePath('product')}?id=${p.id}" class="action-btn" title="عرض">👁</a>
        </div>
      </div>
      <div class="product-info">
        <div class="product-cat">${p.category}</div>
        <a href="${_pagePath('product')}?id=${p.id}" class="product-name">${p.name}</a>
        <div class="product-stars">${stars}</div>
        <div class="product-price-row">
          <div>${oldPrice}<span class="price-now">₪${p.price}</span></div>
          <button class="add-btn" data-id="${p.id}" title="أضف للسلة">+</button>
        </div>
      </div>
    </div>`;
}

// bind add-to-cart and wishlist buttons inside a container
function bindProductCards(container) {
  container.querySelectorAll('.add-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = parseInt(btn.dataset.id);
      const res = await CartAPI.add(id, 1);
      if (res.ok) {
        showToast('✓ أُضيفت للسلة!');
        refreshCounts();
      }
    });
  });
  container.querySelectorAll('.wish-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id  = parseInt(btn.dataset.id);
      const res = await WishlistAPI.add(id);
      if (res.ok) {
        btn.textContent = '❤';
        showToast('❤ أُضيفت للمفضلة!');
        refreshCounts();
      }
    });
  });
}

// CSS animation
const style = document.createElement('style');
style.textContent = `@keyframes slideUp{from{transform:translateY(16px);opacity:0}to{transform:translateY(0);opacity:1}}`;
document.head.appendChild(style);
