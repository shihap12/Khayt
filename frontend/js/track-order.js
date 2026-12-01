// track-order.js — تتبع الطلب

document.addEventListener('DOMContentLoaded', () => {
  initComponents('');

  // فحص URL param
  const urlParams = new URLSearchParams(window.location.search);
  const orderParam = urlParams.get('order');
  if (orderParam) {
    const input = document.getElementById('orderInput');
    if (input) input.value = orderParam;
    searchOrder();
  }

  // Enter key
  const input = document.getElementById('orderInput');
  if (input) {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') searchOrder();
    });
  }
});

function tryOrder(id) {
  const input = document.getElementById('orderInput');
  if (input) input.value = id;
  searchOrder();
}

async function searchOrder() {
  const input = document.getElementById('orderInput');
  const result = document.getElementById('trackResult');
  const btn = document.getElementById('trackBtn');

  if (!input || !result) return;

  const orderId = input.value.trim();
  if (!orderId) {
    showToast('الرجاء إدخال رقم الطلب', 'error');
    return;
  }

  if (btn) { btn.disabled = true; btn.textContent = 'جاري البحث...'; }
  result.innerHTML = '<div class="loading-spinner">جاري البحث...</div>';

  try {
    const data = await TrackAPI.get(orderId);
    const order = data.order;

    if (!order) {
      result.innerHTML = renderError(orderId);
      return;
    }

    result.innerHTML = renderTrackResult(order);
  } catch (err) {
    result.innerHTML = renderError(orderId);
    console.error(err);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'تتبع'; }
  }
}

function renderTrackResult(order) {
  const statusSteps = [
    { key: 'pending',    label: 'استلام الطلب',   desc: 'تم استلام طلبك بنجاح',         icon: '📦' },
    { key: 'processing', label: 'تجهيز الطلب',    desc: 'يتم تجهيز وتغليف منتجاتك',     icon: '🏭' },
    { key: 'shipped',    label: 'الشحن والتوصيل',  desc: 'طلبك في الطريق إليك',          icon: '🚚' },
    { key: 'delivered',  label: 'تم التسليم',      desc: 'وصل طلبك بأمان',              icon: '✓'  },
  ];

  const statusOrder = ['pending', 'processing', 'shipped', 'delivered'];
  const currentIdx = statusOrder.indexOf(order.status || 'pending');

  const statusLabels = {
    pending: 'قيد الانتظار',
    processing: 'قيد التجهيز',
    shipped: 'تم الشحن',
    delivered: 'تم التسليم',
    cancelled: 'ملغى',
  };

  const statusClasses = {
    pending: 'status-pending',
    processing: 'status-processing',
    shipped: 'status-shipped',
    delivered: 'status-delivered',
    cancelled: 'status-cancelled',
  };

  return `
    <div class="track-result-card">
      <div class="result-header">
        <div>
          <div class="result-order-id">${order.id}</div>
          <div class="result-date">تاريخ الطلب: ${order.date || '—'}</div>
        </div>
        <span class="status-badge-large ${statusClasses[order.status] || 'status-pending'}">
          ${statusLabels[order.status] || order.status}
        </span>
      </div>

      <div class="timeline">
        ${statusSteps.map((step, i) => {
          const isDone = i < currentIdx || order.status === 'delivered';
          const isActive = i === currentIdx && order.status !== 'delivered' && order.status !== 'cancelled';
          return `
            <div class="timeline-step ${isDone ? 'done' : ''} ${isActive ? 'active' : ''}">
              <div class="timeline-dot">${isDone ? '✓' : (isActive ? step.icon : i + 1)}</div>
              <div class="timeline-body">
                <div class="timeline-title">${step.label}</div>
                <div class="timeline-desc">${step.desc}</div>
                ${isDone || isActive ? `<div class="timeline-time">${order.date || new Date().toLocaleDateString('ar-SA')}</div>` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <div class="order-details-grid">
        <div class="detail-item">
          <span class="detail-label">طريقة الدفع</span>
          <span class="detail-value">${order.payment_method || 'الدفع عند الاستلام'}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">إجمالي الطلب</span>
          <span class="detail-value">${order.total || '—'} ₪</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">عدد المنتجات</span>
          <span class="detail-value">${(order.items || []).length} منتج</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">التوصيل المتوقع</span>
          <span class="detail-value">2-5 أيام عمل</span>
        </div>
      </div>
    </div>
  `;
}

function renderError(orderId) {
  return `
    <div class="track-error">
      <div class="track-error-icon">❌</div>
      <div class="track-error-title">لم يتم العثور على الطلب</div>
      <div class="track-error-msg">لم نجد طلبًا برقم "${orderId}"، تأكدي من الرقم وحاولي مجددًا.</div>
    </div>
  `;
}
