// categories.js — صفحة التصنيفات

document.addEventListener('DOMContentLoaded', async () => {
  initComponents('categories');
  await loadCategories();
  await loadProducts();
});

const categoriesData = [
  { id: 'ثوب',      name: 'الأثواب الفلسطينية', emoji: '👗', count: 24 },
  { id: 'تطريز',   name: 'التطريز اليدوي',      emoji: '🧵', count: 36 },
  { id: 'عباية',   name: 'العبايات',             emoji: '🧥', count: 18 },
  { id: 'وشاح',    name: 'الأوشحة والحجابات',  emoji: '🧣', count: 15 },
  { id: 'حقيبة',   name: 'الحقائب المطرزة',    emoji: '👜', count: 12 },
  { id: 'مجوهرات', name: 'المجوهرات التراثية',  emoji: '💎', count: 20 },
];

async function loadCategories() {
  const grid = document.getElementById('categoriesGrid');
  if (!grid) return;

  grid.innerHTML = '';
  categoriesData.forEach(cat => {
    const card = document.createElement('a');
    card.href = `store.html?category=${encodeURIComponent(cat.id)}`;
    card.className = 'category-card';
    card.innerHTML = `
      <div class="category-card-img">${cat.emoji}</div>
      <div class="category-card-body">
        <div>
          <div class="category-card-name">${cat.name}</div>
          <div class="category-card-count">${cat.count} منتج</div>
        </div>
        <span class="category-arrow">←</span>
      </div>
    `;
    grid.appendChild(card);
  });
}

async function loadProducts() {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;

  grid.innerHTML = '<div class="loading-spinner">جاري التحميل...</div>';
  try {
    const data = await ProductsAPI.getAll({});
    const products = (data.products || []).slice(0, 8);

    grid.innerHTML = '';
    products.forEach(p => {
      grid.innerHTML += productCardHTML(p);
    });
    bindProductCards(grid);
  } catch (err) {
    grid.innerHTML = '<div class="loading-spinner">تعذّر تحميل المنتجات</div>';
    console.error(err);
  }
}
