// wishlist.js — صفحة المفضلة

document.addEventListener('DOMContentLoaded', async () => {
  initComponents('');
  await renderWishlist();
});

async function renderWishlist() {
  const container = document.getElementById('wishlistContent');
  if (!container) return;

  container.innerHTML = '<div class="loading-spinner">جاري التحميل...</div>';

  try {
    const data = await WishlistAPI.get();
    const items = data.wishlist || [];

    if (items.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🤍</div>
          <h2>قائمة المفضلة فارغة</h2>
          <p>لم تقومي بإضافة أي منتجات إلى المفضلة بعد، تصفحي المتجر واحفظي ما يعجبك.</p>
          <a href="store.html" class="btn-shop-now">تصفح المتجر</a>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="wishlist-header">
        <span class="wishlist-count">${items.length} منتج في المفضلة</span>
        <button class="btn-add-all" onclick="addAllToCart()">🛒 إضافة الكل للسلة</button>
      </div>
      <div class="wishlist-grid" id="wishlistGrid">
        ${items.map(p => renderWishlistCard(p)).join('')}
      </div>
    `;
  } catch (err) {
    container.innerHTML = '<div class="loading-spinner">حدث خطأ في تحميل المفضلة</div>';
    console.error(err);
  }
}

function renderWishlistCard(p) {
  const hasDiscount = p.old_price && p.old_price > p.price;
  const stars = '★'.repeat(Math.round(p.rating || 4)) + '☆'.repeat(5 - Math.round(p.rating || 4));

  return `
    <div class="wishlist-card" data-id="${p.id}">
      <div class="wishlist-card-img" onclick="window.location.href='product.html?id=${p.id}'">
        ${p.emoji || '👗'}
        <div class="card-badges">
          ${p.is_sale ? '<span class="badge-sale">تخفيض</span>' : ''}
          ${p.is_new ? '<span class="badge-new">جديد</span>' : ''}
        </div>
        <button class="remove-wishlist-btn" onclick="event.stopPropagation(); removeFromWishlist(${p.id})" title="إزالة من المفضلة">❤</button>
      </div>
      <div class="wishlist-card-body">
        <div class="card-category">${p.category || 'تراثي'}</div>
        <a class="card-name" href="product.html?id=${p.id}">${p.name}</a>
        <div class="card-stars">${stars}</div>
        <div class="card-price">
          <span class="card-price-current">${p.price} ₪</span>
          ${hasDiscount ? `<span class="card-price-old">${p.old_price} ₪</span>` : ''}
        </div>
        <div class="card-actions">
          <button class="card-add-btn" onclick="addToCart(${p.id})">🛒 أضف للسلة</button>
          <a class="card-view-btn" href="product.html?id=${p.id}" title="عرض المنتج">👁</a>
        </div>
      </div>
    </div>
  `;
}

async function removeFromWishlist(id) {
  try {
    await WishlistAPI.remove(id);
    showToast('تمت الإزالة من المفضلة', 'info');
    await renderWishlist();
    refreshCounts();
  } catch (err) {
    showToast('حدث خطأ في الإزالة', 'error');
  }
}

async function addToCart(id) {
  try {
    await CartAPI.add(id, 1);
    showToast('تمت إضافة المنتج إلى السلة ✓', 'success');
    refreshCounts();
  } catch (err) {
    showToast('حدث خطأ في الإضافة', 'error');
  }
}

async function addAllToCart() {
  try {
    const data = await WishlistAPI.get();
    const items = data.wishlist || [];
    if (items.length === 0) return;

    for (const item of items) {
      await CartAPI.add(item.id, 1);
    }
    showToast(`تمت إضافة ${items.length} منتجات إلى السلة ✓`, 'success');
    refreshCounts();
  } catch (err) {
    showToast('حدث خطأ في الإضافة', 'error');
  }
}
