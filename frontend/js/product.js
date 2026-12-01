// product.js — صفحة تفاصيل المنتج

let currentProduct = null;
let selectedSize = null;
let selectedColor = null;
let qty = 1;

document.addEventListener('DOMContentLoaded', async () => {
  initComponents('store');

  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id');

  if (!productId) {
    document.getElementById('productContent').innerHTML =
      '<div class="loading-spinner">معرّف المنتج غير موجود</div>';
    return;
  }

  await loadProduct(productId);
});

async function loadProduct(id) {
  const container = document.getElementById('productContent');
  try {
    const data = await ProductsAPI.getOne(id);
    if (!data || !data.product) throw new Error('المنتج غير موجود');
    currentProduct = data.product;
    renderProduct(currentProduct);
    await loadRelated(currentProduct.category, currentProduct.id);
  } catch (err) {
    container.innerHTML = '<div class="loading-spinner">تعذّر تحميل المنتج</div>';
    console.error(err);
  }
}

function renderProduct(p) {
  const container = document.getElementById('productContent');
  const breadcrumb = document.getElementById('breadcrumbProduct');
  if (breadcrumb) breadcrumb.textContent = p.name;

  const hasDiscount = p.old_price && p.old_price > p.price;
  const discountPct = hasDiscount ? Math.round((1 - p.price / p.old_price) * 100) : 0;
  const stars = '★'.repeat(Math.round(p.rating || 4)) + '☆'.repeat(5 - Math.round(p.rating || 4));

  const colors = ['#1C1F1C', '#354536', '#8B4513', '#DC143C', '#4169E1'];
  const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

  container.innerHTML = `
    <div class="product-detail-grid">
      <!-- المعرض -->
      <div class="product-gallery">
        <div class="gallery-main" id="galleryMain">${p.emoji || '👗'}</div>
        <div class="gallery-thumbs">
          ${[p.emoji || '👗', p.emoji || '👗', p.emoji || '👗', p.emoji || '👗'].map((e, i) => `
            <div class="gallery-thumb ${i === 0 ? 'active' : ''}" data-idx="${i}" onclick="selectThumb(this, '${e}')">
              ${e}
            </div>
          `).join('')}
        </div>
      </div>

      <!-- المعلومات -->
      <div class="product-detail-info">
        <span class="product-category-tag">${p.category || 'تراثي'}</span>
        <h1 class="product-detail-name">${p.name}</h1>

        <div class="product-rating-row">
          <span class="stars">${stars}</span>
          <span class="rating-count">${p.rating || 4.5} (${p.reviews_count || 24} تقييم)</span>
        </div>

        <div class="product-detail-price">
          <span class="price-current">${p.price} ₪</span>
          ${hasDiscount ? `<span class="price-old">${p.old_price} ₪</span>` : ''}
          ${hasDiscount ? `<span class="price-badge">خصم ${discountPct}%</span>` : ''}
        </div>

        <hr class="product-divider" />

        <!-- الألوان -->
        <div class="option-label">اللون:</div>
        <div class="color-swatches" id="colorSwatches">
          ${colors.map((c, i) => `
            <div class="color-swatch ${i === 0 ? 'active' : ''}"
              style="background-color:${c}"
              data-color="${c}"
              onclick="selectColor(this, '${c}')">
            </div>
          `).join('')}
        </div>

        <!-- المقاسات -->
        <div class="option-label">المقاس:</div>
        <div class="size-buttons" id="sizeButtons">
          ${sizes.map((s, i) => `
            <button class="size-btn ${i === 2 ? 'active' : ''}"
              data-size="${s}"
              onclick="selectSize(this, '${s}')">
              ${s}
            </button>
          `).join('')}
        </div>

        <!-- الكمية -->
        <div class="qty-row">
          <span class="option-label">الكمية:</span>
          <div class="qty-control">
            <button class="qty-btn" onclick="changeQty(-1)">−</button>
            <input class="qty-value" id="qtyValue" type="number" value="1" min="1" max="10" readonly />
            <button class="qty-btn" onclick="changeQty(1)">+</button>
          </div>
        </div>

        <!-- أزرار الإجراء -->
        <div class="action-buttons">
          <button class="btn-add-cart" id="addToCartBtn" onclick="addToCart()">
            🛒 أضف إلى السلة
          </button>
          <button class="btn-wishlist" id="wishlistBtn" onclick="toggleWishlist()">🤍</button>
        </div>

        <hr class="product-divider" />

        <!-- مميزات -->
        <div class="product-features">
          <div class="feature-item">
            <span class="feature-icon">🚚</span>
            <span>شحن مجاني للطلبات فوق 150₪</span>
          </div>
          <div class="feature-item">
            <span class="feature-icon">↩️</span>
            <span>إمكانية الإرجاع خلال 14 يومًا</span>
          </div>
          <div class="feature-item">
            <span class="feature-icon">🤝</span>
            <span>منتج أصيل مصنوع يدويًا</span>
          </div>
        </div>

        <!-- التبويبات -->
        <div class="product-tabs">
          <div class="tab-buttons">
            <button class="tab-btn active" onclick="showTab(this, 'desc')">الوصف</button>
            <button class="tab-btn" onclick="showTab(this, 'materials')">المواد</button>
            <button class="tab-btn" onclick="showTab(this, 'shipping')">الشحن</button>
          </div>
          <div class="tab-content active" id="tab-desc">
            ${p.description || 'قطعة تراثية فلسطينية مصنوعة بأيدي حرفيات ماهرات، تجمع بين الأصالة والأناقة. كل قطعة فريدة من نوعها وتعكس غنى التراث الفلسطيني.'}
          </div>
          <div class="tab-content" id="tab-materials">
            <ul style="padding-right: 20px; line-height: 2;">
              <li>قماش مطرّز بخيوط حريرية عالية الجودة</li>
              <li>ألوان طبيعية مستخرجة من النباتات</li>
              <li>قاعدة من القطن المصري 100%</li>
              <li>غسيل يدوي موصى به للحفاظ على التطريز</li>
            </ul>
          </div>
          <div class="tab-content" id="tab-shipping">
            <ul style="padding-right: 20px; line-height: 2;">
              <li>الشحن الداخلي: 2-4 أيام عمل</li>
              <li>الشحن الدولي: 7-14 يوم عمل</li>
              <li>شحن مجاني للطلبات فوق 150₪</li>
              <li>يمكن تتبع طلبك عبر رقم الطلب</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  `;

  // تعيين القيم الأفتراضية
  selectedSize = sizes[2];
  selectedColor = colors[0];
  qty = 1;
}

function selectThumb(el, emoji) {
  document.querySelectorAll('.gallery-thumb').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  const main = document.getElementById('galleryMain');
  if (main) main.textContent = emoji;
}

function selectSize(el, size) {
  document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  selectedSize = size;
}

function selectColor(el, color) {
  document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
  el.classList.add('active');
  selectedColor = color;
}

function changeQty(delta) {
  qty = Math.max(1, Math.min(10, qty + delta));
  const el = document.getElementById('qtyValue');
  if (el) el.value = qty;
}

function showTab(btn, tabId) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  const tab = document.getElementById('tab-' + tabId);
  if (tab) tab.classList.add('active');
}

async function addToCart() {
  if (!currentProduct) return;
  const btn = document.getElementById('addToCartBtn');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'جاري الإضافة...';
  }
  try {
    await CartAPI.add(currentProduct.id, qty);
    showToast('تمت إضافة المنتج إلى السلة ✓', 'success');
    refreshCounts();
  } catch (err) {
    showToast('حدث خطأ، حاول مجددًا', 'error');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = '🛒 أضف إلى السلة';
    }
  }
}

async function toggleWishlist() {
  if (!currentProduct) return;
  const btn = document.getElementById('wishlistBtn');
  try {
    const data = await WishlistAPI.get();
    const inList = (data.wishlist || []).some(p => p.id == currentProduct.id);
    if (inList) {
      await WishlistAPI.remove(currentProduct.id);
      if (btn) { btn.textContent = '🤍'; btn.classList.remove('active'); }
      showToast('تمت الإزالة من المفضلة', 'info');
    } else {
      await WishlistAPI.add(currentProduct.id);
      if (btn) { btn.textContent = '❤️'; btn.classList.add('active'); }
      showToast('تمت الإضافة إلى المفضلة ♥', 'success');
    }
    refreshCounts();
  } catch (err) {
    showToast('حدث خطأ', 'error');
  }
}

async function loadRelated(category, currentId) {
  const grid = document.getElementById('relatedProducts');
  if (!grid) return;
  try {
    const data = await ProductsAPI.getAll({ category });
    const products = (data.products || []).filter(p => p.id != currentId).slice(0, 4);
    if (products.length === 0) {
      grid.innerHTML = '<p style="text-align:center; color:#9CA39A; padding: 24px;">لا توجد منتجات مشابهة</p>';
      return;
    }
    grid.innerHTML = '';
    products.forEach(p => {
      grid.innerHTML += productCardHTML(p);
    });
    bindProductCards(grid);
  } catch (err) {
    console.error('خطأ في تحميل المنتجات المشابهة', err);
  }
}
