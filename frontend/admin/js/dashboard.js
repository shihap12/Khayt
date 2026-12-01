// dashboard.js — لوحة التحكم

const API_BASE = '../../../backend/api';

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
  const res = await fetch(API_BASE + url, { credentials: 'include', ...opts });
  return res.json();
}

async function checkAuth() {
  try {
    const data = await apiFetch('/admin/auth.php');
    if (!data.logged_in) {
      window.location.href = 'login.html';
    }
  } catch (err) {
    window.location.href = 'login.html';
  }
}

async function logout() {
  await fetch(API_BASE + '/admin/auth.php?logout=1', { credentials: 'include' });
  window.location.href = 'login.html';
}

document.addEventListener('DOMContentLoaded', async () => {
  await checkAuth();
  await loadStats();
  await loadRecentOrders();
  await loadTopProducts();
});

async function loadStats() {
  try {
    const productsData = await apiFetch('/admin/products.php');
    const products = productsData.products || [];
    const el = document.getElementById('totalProducts');
    if (el) el.textContent = products.length;

    const ordersData = await apiFetch('/admin/orders.php');
    const orders = ordersData.orders || [];

    const totalEl = document.getElementById('totalOrders');
    if (totalEl) totalEl.textContent = orders.length;

    const pendingEl = document.getElementById('pendingOrders');
    const pending = orders.filter(o => o.status === 'pending' || o.status === 'processing').length;
    if (pendingEl) pendingEl.textContent = pending;

    const revenue = orders.reduce((sum, o) => sum + (parseFloat(o.total) || 0), 0);
    const revEl = document.getElementById('totalRevenue');
    if (revEl) revEl.textContent = revenue.toFixed(0);
  } catch (err) {
    console.error('خطأ في تحميل الإحصاء', err);
  }
}

const statusLabels = {
  pending: 'قيد الانتظار',
  processing: 'قيد التجهيز',
  shipped: 'تم الشحن',
  delivered: 'تم التسليم',
  cancelled: 'ملغى',
};

async function loadRecentOrders() {
  const tbody = document.getElementById('recentOrdersBody');
  if (!tbody) return;
  try {
    const data = await apiFetch('/admin/orders.php');
    const orders = (data.orders || []).slice(0, 5);

    if (orders.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="table-loading">لا توجد طلبات</td></tr>';
      return;
    }

    tbody.innerHTML = orders.map(order => `
      <tr>
        <td><strong>${order.id}</strong></td>
        <td>${order.customer_name || '—'}</td>
        <td>${order.date || '—'}</td>
        <td>${order.total || '—'} ₪</td>
        <td><span class="status-badge status-${order.status}">${statusLabels[order.status] || order.status}</span></td>
        <td><a href="orders.html" class="btn-table btn-table-primary">تفاصيل</a></td>
      </tr>
    `).join('');
  } catch (err) {
    tbody.innerHTML = '<tr><td colspan="6" class="table-loading">خطأ في التحميل</td></tr>';
  }
}

async function loadTopProducts() {
  const list = document.getElementById('topProductsList');
  if (!list) return;
  try {
    const data = await apiFetch('/admin/products.php');
    const products = (data.products || []).slice(0, 5);

    if (products.length === 0) {
      list.innerHTML = '<div class="table-loading">لا توجد منتجات</div>';
      return;
    }

    list.innerHTML = products.map((p, i) => `
      <div class="top-product-item">
        <span class="top-product-rank">#${i + 1}</span>
        <div class="top-product-emoji">${p.emoji || '👗'}</div>
        <div class="top-product-info">
          <div class="top-product-name">${p.name}</div>
          <div class="top-product-category">${p.category || '—'}</div>
        </div>
        <span class="top-product-price">${p.price} ₪</span>
      </div>
    `).join('');
  } catch (err) {
    list.innerHTML = '<div class="table-loading">خطأ في التحميل</div>';
  }
}
