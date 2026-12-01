// order-confirmation.js — صفحة تأكيد الطلب

document.addEventListener('DOMContentLoaded', async () => {
  initComponents('');

  const orderId = localStorage.getItem('khayt_last_order') || 'ORD-' + Date.now();
  const trackBtn = document.getElementById('trackBtn');
  if (trackBtn) {
    trackBtn.href = `track-order.html?order=${orderId}`;
  }

  await loadOrderDetails(orderId);
});

async function loadOrderDetails(orderId) {
  const card = document.getElementById('orderInfoCard');
  if (!card) return;

  try {
    const data = await TrackAPI.get(orderId);
    const order = data.order;

    if (!order) {
      renderFallback(card, orderId);
      return;
    }

    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 5);
    const deliveryStr = deliveryDate.toLocaleDateString('ar-SA', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });

    const items = order.items || [];

    card.innerHTML = `
      <div class="order-info-row">
        <span class="order-info-label">رقم الطلب</span>
        <span class="order-info-value order-id">${order.id || orderId}</span>
      </div>
      <div class="order-info-row">
        <span class="order-info-label">تاريخ الطلب</span>
        <span class="order-info-value">${order.date || new Date().toLocaleDateString('ar-SA')}</span>
      </div>
      <div class="order-info-row">
        <span class="order-info-label">حالة الطلب</span>
        <span class="order-info-value" style="color:#354536;">
          ${getStatusLabel(order.status || 'pending')}
        </span>
      </div>
      <div class="order-info-row">
        <span class="order-info-label">إجمالي الطلب</span>
        <span class="order-info-value">${order.total || '—'} ₪</span>
      </div>
      <div class="order-info-row">
        <span class="order-info-label">التوصيل المتوقع</span>
        <span class="order-info-value">${deliveryStr}</span>
      </div>
      ${items.length > 0 ? `
        <div class="order-items-section">
          <div class="order-items-title">المنتجات (${items.length})</div>
          ${items.map(item => `
            <div class="order-item-mini">
              <span class="order-item-emoji">${item.emoji || '👗'}</span>
              <span class="order-item-mini-name">${item.name}</span>
              <span class="order-item-mini-qty">x${item.qty}</span>
              <span class="order-item-mini-price">${(item.price * item.qty).toFixed(0)} ₪</span>
            </div>
          `).join('')}
        </div>
      ` : ''}
    `;
  } catch (err) {
    renderFallback(card, orderId);
  }
}

function renderFallback(card, orderId) {
  const deliveryDate = new Date();
  deliveryDate.setDate(deliveryDate.getDate() + 5);
  const deliveryStr = deliveryDate.toLocaleDateString('ar-SA', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  card.innerHTML = `
    <div class="order-info-row">
      <span class="order-info-label">رقم الطلب</span>
      <span class="order-info-value order-id">${orderId}</span>
    </div>
    <div class="order-info-row">
      <span class="order-info-label">تاريخ الطلب</span>
      <span class="order-info-value">${new Date().toLocaleDateString('ar-SA')}</span>
    </div>
    <div class="order-info-row">
      <span class="order-info-label">حالة الطلب</span>
      <span class="order-info-value" style="color:#354536;">قيد المعالجة ⏳</span>
    </div>
    <div class="order-info-row">
      <span class="order-info-label">التوصيل المتوقع</span>
      <span class="order-info-value">${deliveryStr}</span>
    </div>
  `;
}

function getStatusLabel(status) {
  const labels = {
    pending: 'قيد الانتظار ⏳',
    processing: 'قيد المعالجة 🔄',
    shipped: 'تم الشحن 🚚',
    delivered: 'تم التسليم ✓',
    cancelled: 'ملغى ✕',
  };
  return labels[status] || status;
}
