// products.js — إدارة المنتجات

const API_BASE = '../../../backend/api';
let allProducts = [];
let editingId = null;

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
  await loadProducts();

  document.getElementById('productForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    await saveProduct();
  });
});

async function loadProducts() {
  const tbody = document.getElementById('productsTableBody');
  if (!tbody) return;
  tbody.innerHTML = '<tr><td colspan="6" class="table-loading">جاري التحميل...</td></tr>';
  try {
    const data = await apiFetch('/admin/products.php');
    allProducts = data.products || [];
    renderTable(allProducts);
  } catch (err) {
    tbody.innerHTML = '<tr><td colspan="6" class="table-loading">خطأ في التحميل</td></tr>';
  }
}

function renderTable(products) {
  const tbody = document.getElementById('productsTableBody');
  if (!tbody) return;
  if (products.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="table-loading">لا توجد منتجات</td></tr>';
    return;
  }
  tbody.innerHTML = products.map(p => `
    <tr>
      <td>
        <div class="product-cell">
          <div class="product-emoji-sm">${p.emoji || '👗'}</div>
          <div>
            <div class="product-cell-name">${p.name}</div>
            <div class="product-cell-desc">ID: ${p.id}</div>
          </div>
        </div>
      </td>
      <td>${p.category || '—'}</td>
      <td>
        <strong>${p.price} ₪</strong>
        ${p.old_price ? `<br><span style="font-size:12px;color:#9CA39A;text-decoration:line-through;">${p.old_price} ₪</span>` : ''}
      </td>
      <td>⭐ ${p.rating || '—'}</td>
      <td>
        ${p.is_new ? '<span class="badge-pill badge-new-sm">جديد</span>' : ''}
        ${p.is_sale ? '<span class="badge-pill badge-sale-sm">تخفيض</span>' : ''}
        ${p.is_best_seller ? '<span class="badge-pill badge-best-sm">الأكثر مبيعًا</span>' : ''}
      </td>
      <td>
        <div class="action-btns">
          <button class="btn-edit" onclick="openEditModal(${p.id})">✏ تعديل</button>
          <button class="btn-delete" onclick="deleteProduct(${p.id})">🗑 حذف</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function filterTable() {
  const q = document.getElementById('searchProducts').value.toLowerCase();
  const filtered = allProducts.filter(p =>
    p.name.toLowerCase().includes(q) ||
    (p.category || '').toLowerCase().includes(q)
  );
  renderTable(filtered);
}

function openModal(title) {
  editingId = null;
  document.getElementById('modalTitle').textContent = title || 'إضافة منتج جديد';
  document.getElementById('productForm').reset();
  document.getElementById('productId').value = '';
  document.getElementById('modalOverlay').classList.add('show');
}

function openEditModal(id) {
  const product = allProducts.find(p => p.id == id);
  if (!product) return;

  editingId = id;
  document.getElementById('modalTitle').textContent = 'تعديل المنتج';
  document.getElementById('productId').value = id;
  document.getElementById('pName').value = product.name || '';
  document.getElementById('pCategory').value = product.category || 'ثوب';
  document.getElementById('pPrice').value = product.price || '';
  document.getElementById('pOldPrice').value = product.old_price || '';
  document.getElementById('pDescription').value = product.description || '';
  document.getElementById('pEmoji').value = product.emoji || '';
  document.getElementById('pRating').value = product.rating || '';
  document.getElementById('pIsNew').checked = !!product.is_new;
  document.getElementById('pIsSale').checked = !!product.is_sale;
  document.getElementById('pIsBest').checked = !!product.is_best_seller;
  document.getElementById('modalOverlay').classList.add('show');
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('show');
}

function closeModalOnOverlay(e) {
  if (e.target === document.getElementById('modalOverlay')) closeModal();
}

async function saveProduct() {
  const btn = document.getElementById('saveBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'جاري الحفظ...'; }

  const payload = {
    name: document.getElementById('pName').value.trim(),
    category: document.getElementById('pCategory').value,
    price: parseFloat(document.getElementById('pPrice').value) || 0,
    old_price: parseFloat(document.getElementById('pOldPrice').value) || null,
    description: document.getElementById('pDescription').value.trim(),
    emoji: document.getElementById('pEmoji').value.trim() || '👗',
    rating: parseFloat(document.getElementById('pRating').value) || 4.5,
    is_new: document.getElementById('pIsNew').checked ? 1 : 0,
    is_sale: document.getElementById('pIsSale').checked ? 1 : 0,
    is_best_seller: document.getElementById('pIsBest').checked ? 1 : 0,
  };

  if (!payload.name) {
    showToast('الرجاء إدخال اسم المنتج', 'error');
    if (btn) { btn.disabled = false; btn.textContent = 'حفظ المنتج'; }
    return;
  }

  try {
    let data;
    if (editingId) {
      data = await apiFetch('/admin/products.php?id=' + editingId, {
        method: 'PUT',
        body: payload,
      });
    } else {
      data = await apiFetch('/admin/products.php', {
        method: 'POST',
        body: payload,
      });
    }

    if (data && data.ok) {
      showToast(editingId ? 'تم تحديث المنتج ✓' : 'تمت إضافة المنتج ✓', 'success');
      closeModal();
      await loadProducts();
    } else {
      showToast(data.message || 'حدث خطأ في الحفظ', 'error');
    }
  } catch (err) {
    showToast('فشل الاتصال بالخادم', 'error');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'حفظ المنتج'; }
  }
}

async function deleteProduct(id) {
  const product = allProducts.find(p => p.id == id);
  if (!product) return;
  if (!confirm(`هل تريد حذف "${product.name}"؟ لا يمكن التراجع عن هذا الإجراء.`)) return;

  try {
    const data = await apiFetch('/admin/products.php?id=' + id, { method: 'DELETE' });
    if (data && data.ok) {
      showToast('تم حذف المنتج', 'info');
      await loadProducts();
    } else {
      showToast(data.message || 'حدث خطأ في الحذف', 'error');
    }
  } catch (err) {
    showToast('فشل الاتصال بالخادم', 'error');
  }
}
