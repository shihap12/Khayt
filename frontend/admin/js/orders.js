// orders.js — إدارة الطلبات

const API_BASE = '../../../backend/api';
let currentStatus = '';

function showToast(msg, type) {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const t = document.createElement('div');
  t.className = 'toast' + (type ? ' ' + type : '');
  t.textContent = msg;
  container.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

async function apiFetch(url, opts = {}) {
  const defaults = { credentials: 'include' };
  if (opts.body && typeof opts.body === 'object') {
    defaults.headers = { 'Content-Type': 'application/json' };
    opts.body = JSON.stringify(opts.body);
  }
  const res = await fetch(API_BASE + url, { ...defaults, ...opts });
  return res.json();
}

async function checkAuth() {
  const data = await apiFetch('/admin/auth.php');
  if (!data.logged_in) window.location.href = 'login.html';
}

function logout() {
  fetch(API_BASE + '/admin/auth.php?logout=1', { credentials: 'include' })
    .then(() => window.location.href = 'login.html');
}

document.addEventListener('DOMContentLoaded', async () => {
  await checkAuth();
  await loadOrders('');
});

function filterByStatus(btn, status) {
  document.querySelectorAll('.status-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentStatus = status;
  loadOrders(status);
}

const statusLabels = {
  pending: 'قيد الانتظار',
  processing: 'قيد التجهيز',
  shipped: 'تم الشحن',
  delivered: 'تم التسليم',
  cancelled: 'ملغى',
};

const allStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

async function loadOrders(status) {
  const tbody = document.getElementById('ordersTableBody');
  const countEl = document.getElementById('ordersCount');
  if (!tbody) return;

  tbody.innerHTML = '<tr><td colspan="8" class="table-loading">جاري التحميل...</td></tr>';

  try {
    const url = '/admin/orders.php' + (status ? '?status=' + status : '');
    const data = await apiFetch(url);
    const orders = data.orders || [];

    if (countEl) countEl.textContent = orders.length + ' طلب';

    if (orders.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" class="table-loading">لا توجد طلبات بهذه الحالة</td></tr>';
      return;
    }

    tbody.innerHTML = orders.map(order => {
      const items = order.items || [];
      const itemsSummary = items.map(i => `${i.name} ×${i.qty}`).join('، ') || '—';

      return `
        <tr>
          <td class="order-id-cell">${order.id}</td>
          <td class="customer-cell">
            <div class="customer-name">${order.customer_name || '—'}</div>
            <div class="customer-contact">${order.customer_email || ''}</div>
          </td>
          <td>${order.date || '—'}</td>
          <td class="items-cell" title="${itemsSummary}">
            ${items.length} منتج
          </td>
          <td class="total-cell">${order.total || '—'} ₪</td>
          <td>${order.payment_method || 'الدفع عند الاستلام'}</td>
          <td>
            <span class="status-badge status-${order.status || 'pending'}">
              ${statusLabels[order.status] || order.status}
            </span>
          </td>
          <td>
            <select class="status-select" id="sel-${order.id}">
              ${allStatuses.map(s => `
                <option value="${s}" ${s === order.status ? 'selected' : ''}>${statusLabels[s]}</option>
              `).join('')}
            </select>
            <button class="btn-update-status" onclick="updateStatus('${order.id}')">تحديث</button>
          </td>
        </tr>
      `;
    }).join('');
  } catch (err) {
    tbody.innerHTML = '<tr><td colspan="8" class="table-loading">خطأ في التحميل</td></tr>';
    console.error(err);
  }
}

async function updateStatus(orderId) {
  const sel = document.getElementById('sel-' + orderId);
  if (!sel) return;
  const newStatus = sel.value;

  try {
    const data = await apiFetch('/admin/orders.php?id=' + orderId, {
      method: 'PUT',
      body: { status: newStatus },
    });

    if (data && data.ok) {
      showToast('تم تحديث حالة الطلب ✓', 'success');
      await loadOrders(currentStatus);
    } else {
      showToast(data.message || 'حدث خطأ في التحديث', 'error');
    }
  } catch (err) {
    showToast('فشل الاتصال بالخادم', 'error');
    console.error(err);
  }
}
