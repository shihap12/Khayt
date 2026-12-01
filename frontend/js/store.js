// store.js — صفحة المتجر

document.addEventListener('DOMContentLoaded', async () => {
  initComponents('store');

  const urlParams = new URLSearchParams(window.location.search);
  const qParam = urlParams.get('q') || '';
  const categoryParam = urlParams.get('category') || '';
  const saleParam = urlParams.get('sale') || '';
  const newParam = urlParams.get('new') || '';
  const bestParam = urlParams.get('best') || '';
  const sortParam = urlParams.get('sort') || '';

  // تطبيق قيم الفلاتر من URL
  const searchInput = document.getElementById('searchInput2');
  const sortSelect = document.getElementById('sortSelect');

  if (searchInput && qParam) searchInput.value = qParam;
  if (sortSelect && sortParam) sortSelect.value = sortParam;

  // تحميل التصنيفات في الشريط الجانبي
  await loadCategoryFilters(categoryParam);

  // تفعيل أزرار الفلاتر
  activateFilterButtons(saleParam, newParam, bestParam);

  // تحميل المنتجات
  await loadProducts({ q: qParam, category: categoryParam, sale: saleParam, new: newParam, best: bestParam, sort: sortParam });

  // ربط الأحداث
  bindEvents();
});

async function loadCategoryFilters(activeCategory) {
  const container = document.getElementById('categoryFilters');
  if (!container) return;

  try {
    const data = await ProductsAPI.getAll({});
    // استخراج التصنيفات من المنتجات
    const categories = [
      { id: 'تطريز', name: 'تطريز يدوي' },
      { id: 'ثوب', name: 'الأثواب' },
      { id: 'عباية', name: 'العبايات' },
      { id: 'وشاح', name: 'الأوشحة' },
      { id: 'حقيبة', name: 'الحقائب' },
      { id: 'مجوهرات', name: 'مجوهرات' },
    ];

    container.innerHTML = '';
    categories.forEach(cat => {
      const btn = document.createElement('button');
      btn.className = 'cat-filter-btn' + (activeCategory === cat.id ? ' active' : '');
      btn.textContent = cat.name;
      btn.dataset.category = cat.id;
      btn.addEventListener('click', () => {
        document.querySelectorAll('.cat-filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        applyFilters();
      });
      container.appendChild(btn);
    });
  } catch (err) {
    console.error('خطأ في تحميل التصنيفات', err);
  }
}

function activateFilterButtons(sale, isNew, best) {
  if (sale) {
    const btn = document.querySelector('.tag-filter-btn[data-filter="sale"]');
    if (btn) btn.classList.add('active');
  }
  if (isNew) {
    const btn = document.querySelector('.tag-filter-btn[data-filter="new"]');
    if (btn) btn.classList.add('active');
  }
  if (best) {
    const btn = document.querySelector('.tag-filter-btn[data-filter="best"]');
    if (btn) btn.classList.add('active');
  }
}

async function loadProducts(filters) {
  const container = document.getElementById('productsContainer');
  const countEl = document.getElementById('productsCount');
  if (!container) return;

  container.innerHTML = '<div class="loading-spinner">جاري التحميل...</div>';

  try {
    // تنظيف الفلاتر الفارغة
    const cleanFilters = {};
    Object.keys(filters).forEach(k => { if (filters[k]) cleanFilters[k] = filters[k]; });

    const data = await ProductsAPI.getAll(cleanFilters);
    const products = data.products || [];

    if (countEl) countEl.textContent = products.length + ' منتج';

    if (products.length === 0) {
      container.innerHTML = '<div class="empty-state"><p>لا توجد منتجات تطابق بحثك</p></div>';
      return;
    }

    container.innerHTML = '<div class="products-grid shop-grid" id="shopGrid"></div>';
    const grid = document.getElementById('shopGrid');
    products.forEach(p => {
      grid.innerHTML += productCardHTML(p);
    });
    bindProductCards(grid);
  } catch (err) {
    container.innerHTML = '<div class="empty-state"><p>حدث خطأ في تحميل المنتجات</p></div>';
    console.error(err);
  }
}

function getCurrentFilters() {
  const q = document.getElementById('searchInput2') ? document.getElementById('searchInput2').value.trim() : '';
  const sort = document.getElementById('sortSelect') ? document.getElementById('sortSelect').value : '';
  const activeCategory = document.querySelector('.cat-filter-btn.active');
  const category = activeCategory ? activeCategory.dataset.category : '';
  const saleBtnActive = document.querySelector('.tag-filter-btn[data-filter="sale"].active');
  const newBtnActive = document.querySelector('.tag-filter-btn[data-filter="new"].active');
  const bestBtnActive = document.querySelector('.tag-filter-btn[data-filter="best"].active');

  return {
    q,
    sort,
    category,
    sale: saleBtnActive ? '1' : '',
    new: newBtnActive ? '1' : '',
    best: bestBtnActive ? '1' : ''
  };
}

function applyFilters() {
  const filters = getCurrentFilters();
  loadProducts(filters);
}

function bindEvents() {
  // زر إظهار/إخفاء الفلاتر (موبايل)
  const filterToggle = document.getElementById('filterToggle');
  const sidebar = document.querySelector('.shop-sidebar');
  if (filterToggle && sidebar) {
    filterToggle.addEventListener('click', () => {
      sidebar.classList.toggle('show');
    });
  }

  // أزرار الفلاتر (التخفيض / الجديد / الأكثر مبيعًا)
  document.querySelectorAll('.tag-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('active');
      applyFilters();
    });
  });

  // القائمة المنسدلة للترتيب
  const sortSelect = document.getElementById('sortSelect');
  if (sortSelect) {
    sortSelect.addEventListener('change', applyFilters);
  }

  // البحث (عند الضغط على Enter)
  const searchInput = document.getElementById('searchInput2');
  if (searchInput) {
    let debounceTimer;
    searchInput.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(applyFilters, 500);
    });
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        clearTimeout(debounceTimer);
        applyFilters();
      }
    });
  }

  // زر إعادة ضبط الفلاتر
  const resetBtn = document.getElementById('resetFilters');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      document.querySelectorAll('.cat-filter-btn, .tag-filter-btn').forEach(b => b.classList.remove('active'));
      const si = document.getElementById('searchInput2');
      if (si) si.value = '';
      const ss = document.getElementById('sortSelect');
      if (ss) ss.value = '';
      loadProducts({});
    });
  }
}
