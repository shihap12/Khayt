// cart.js — صفحة سلة التسوق

document.addEventListener('DOMContentLoaded', async () => {
  initComponents('');
  await renderCart();
});

async function renderCart() {
  const container = document.getElementById('cartContent');
  if (!container) return;

  container.innerHTML = '<div class="loading-spinner">جاري التحميل...</div>';

  try {
    const data = await CartAPI.get();
    const items = data.cart || [];

    if (items.length === 0) {
      container.innerHTML = renderEmptyCart();
      return;
    }

    const subtotal = items.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const shipping = subtotal >= 150 ? 0 : 25;
    const total = subtotal + shipping;

    container.innerHTML = `
      <div class="cart-layout">
        <!-- قائمة المنتجات -->
        <div class="cart-items-container">
          <div class="cart-items-header">
            <span class="cart-items-title">المنتجات (${items.length})</span>
            <button class="cart-clear-btn" onclick="clearCart()">🗑 إفراغ السلة</button>
          </div>
          <div id="cartItemsList">
            ${items.map(item => renderCartItem(item)).join('')}
          </div>
        </div>

        <!-- ملخص الطلب -->
        <div class="cart-summary-card">
          <h2 class="summary-title">ملخص الطلب</h2>

          <div class="summary-row">
            <span>المجموع الفرعي</span>
            <span>${subtotal.toFixed(0)} ₪</span>
          </div>
          <div class="summary-row">
            <span>الشحن</span>
            <span class="${shipping === 0 ? 'free' : ''}">${shipping === 0 ? 'مجاني 🎉' : shipping + ' ₪'}</span>
          </div>
          ${shipping > 0 ? `<div class="summary-row" style="font-size:12px; color:#9CA39A;">أضيفي ${(150 - subtotal).toFixed(0)}₪ للحصول على شحن مجاني</div>` : ''}

          <div class="summary-row total">
            <span>الإجمالي</span>
            <span>${total.toFixed(0)} ₪</span>
          </div>

          <!-- كوبون -->
          <div class="coupon-row">
            <input class="coupon-input" id="couponInput" type="text" placeholder="كود الخصم" />
            <button class="coupon-btn" onclick="applyCoupon()">تطبيق</button>
          </div>

          <a href="checkout.html" class="btn-checkout">إتمام الشراء →</a>
          <a href="store.html" class="btn-continue-shopping">← متابعة التسوق</a>

          <div class="summary-secure">🔒 دفع آمن ومشفر</div>
        </div>
      </div>
    `;
  } catch (err) {
    container.innerHTML = '<div class="loading-spinner">حدث خطأ في تحميل السلة</div>';
    console.error(err);
  }
}

function renderCartItem(item) {
  const total = (item.price * item.qty).toFixed(0);
  return `
    <div class="cart-item" data-id="${item.id}">
      <div class="cart-item-img" onclick="window.location.href='product.html?id=${item.id}'">${item.emoji || '👗'}</div>
      <div class="cart-item-info">
        <div class="cart-item-category">${item.category || 'تراثي'}</div>
        <a class="cart-item-name" href="product.html?id=${item.id}">${item.name}</a>
        <div class="cart-item-meta">
          <span>المقاس: M</span>
          <span>اللون: كلاسيكي</span>
        </div>
        <div class="cart-item-qty">
          <button class="qty-btn-sm" onclick="updateQty(${item.id}, ${item.qty - 1})">−</button>
          <span class="qty-num">${item.qty}</span>
          <button class="qty-btn-sm" onclick="updateQty(${item.id}, ${item.qty + 1})">+</button>
        </div>
      </div>
      <div class="cart-item-price-col">
        <span class="cart-item-total">${total} ₪</span>
        <button class="cart-remove-btn" onclick="removeItem(${item.id})" title="إزالة">✕</button>
      </div>
    </div>
  `;
}

function renderEmptyCart() {
  return `
    <div class="empty-state">
      <div class="empty-state-icon">🛒</div>
      <h2>سلتك فارغة!</h2>
      <p>لم تقومي بإضافة أي منتجات بعد، تصفحي متجرنا واكتشفي الأثواب التراثية الجميلة.</p>
      <a href="store.html" class="btn-shop-now">تسوقي الآن</a>
    </div>
  `;
}

async function updateQty(id, newQty) {
  if (newQty < 1) {
    removeItem(id);
    return;
  }
  if (newQty > 10) return;
  try {
    await CartAPI.update(id, newQty);
    await renderCart();
    refreshCounts();
  } catch (err) {
    showToast('حدث خطأ في التحديث', 'error');
  }
}

async function removeItem(id) {
  try {
    await CartAPI.remove(id);
    showToast('تمت إزالة المنتج من السلة', 'info');
    await renderCart();
    refreshCounts();
  } catch (err) {
    showToast('حدث خطأ في الإزالة', 'error');
  }
}

async function clearCart() {
  if (!confirm('هل تريدين إفراغ السلة بالكامل؟')) return;
  try {
    await CartAPI.clear();
    showToast('تم إفراغ السلة', 'info');
    await renderCart();
    refreshCounts();
  } catch (err) {
    showToast('حدث خطأ', 'error');
  }
}

function applyCoupon() {
  const code = document.getElementById('couponInput');
  if (code && code.value.trim()) {
    showToast('كود الخصم غير صالح أو منتهي الصلاحية', 'error');
  } else {
    showToast('الرجاء إدخال كود الخصم', 'error');
  }
}
