// frontend/js/index.js — منطق الصفحة الرئيسية

document.addEventListener('DOMContentLoaded', async () => {

  // تهيئة Navbar + Footer
  initComponents('home');

  // تحميل التصنيفات
  loadCategories();

  // تحميل الأكثر طلباً
  loadBestSellers();

  // تحميل وصل حديثاً
  loadNewArrivals();

  // تحميل التقييمات
  loadReviews();

  // زر النشرة البريدية
  document.getElementById('newsletterBtn').addEventListener('click', async () => {
    const email = document.getElementById('newsletterEmail').value.trim();
    if (!email) { showToast('الرجاء إدخال البريد الإلكتروني', 'error'); return; }
    const res = await NewsletterAPI.subscribe(email);
    if (res.ok) {
      showToast('✅ تم الاشتراك في النشرة البريدية!');
      document.getElementById('newsletterEmail').value = '';
    } else {
      showToast(res.error || 'حدث خطأ', 'error');
    }
  });
});

// ── تحميل التصنيفات ───────────────────────────────────────
async function loadCategories() {
  const grid = document.getElementById('categoriesGrid');
  const bgClasses = ['cat-bg-1','cat-bg-2','cat-bg-3','cat-bg-4','cat-bg-5','cat-bg-6'];
  try {
    const data = await ProductsAPI.getAll();
    const cats = data.categories || [];
    grid.innerHTML = cats.map((cat, i) => `
      <a href="store.html?category=${encodeURIComponent(cat.name)}" class="cat-card">
        <div class="cat-bg ${bgClasses[i % 6]}">${cat.emoji}</div>
        <div class="cat-overlay">
          <div>
            <span class="cat-name">${cat.name}</span>
            <span class="cat-count">${cat.count} قطعة</span>
          </div>
        </div>
      </a>
    `).join('');
  } catch {
    grid.innerHTML = '<p style="color:#9CA39A;text-align:center;grid-column:span 3;padding:40px;">تعذّر تحميل التصنيفات</p>';
  }
}

// ── تحميل الأكثر طلباً ───────────────────────────────────
async function loadBestSellers() {
  const grid = document.getElementById('bestSellersGrid');
  try {
    const data = await ProductsAPI.getAll({ best: 1 });
    const products = (data.products || []).slice(0, 4);
    grid.innerHTML = products.map(p => productCardHTML(p)).join('');
    bindProductCards(grid);
  } catch {
    grid.innerHTML = '<p style="color:#9CA39A;padding:40px;grid-column:span 4;text-align:center;">تعذّر التحميل</p>';
  }
}

// ── تحميل وصل حديثاً ─────────────────────────────────────
async function loadNewArrivals() {
  const grid = document.getElementById('newArrivalsGrid');
  try {
    const data = await ProductsAPI.getAll({ new: 1 });
    const products = (data.products || []).slice(0, 4);
    if (!products.length) {
      // fallback: آخر 4 منتجات
      const all = await ProductsAPI.getAll();
      const fallback = (all.products || []).slice(-4).reverse();
      grid.innerHTML = fallback.map(p => productCardHTML(p)).join('');
    } else {
      grid.innerHTML = products.map(p => productCardHTML(p)).join('');
    }
    bindProductCards(grid);
  } catch {
    grid.innerHTML = '<p style="color:#9CA39A;padding:40px;grid-column:span 4;text-align:center;">تعذّر التحميل</p>';
  }
}

// ── تحميل التقييمات ───────────────────────────────────────
async function loadReviews() {
  const grid = document.getElementById('reviewsGrid');
  // بيانات التقييمات ثابتة (لا API لها حالياً)
  const reviews = [
    { name:'سارة أبو حمد', city:'رام الله', rating:5, text:'اشتريت الثوب المجدلي وكان خيالياً! الجودة تفوق الوصف والتطريز يدوي بشكل واضح.', emoji:'👩' },
    { name:'ريم الحموري',  city:'نابلس',   rating:5, text:'خيط متجر يستحق كل شيء. الشحن سريع والتغليف جميل جداً.', emoji:'👩🏻' },
    { name:'ميسون سلامة', city:'الخليل',  rating:5, text:'أخيراً وجدت متجراً يحترم التراث الفلسطيني ويقدمه بأسلوب عصري.', emoji:'🧕' },
    { name:'دانا عرار',    city:'القدس',   rating:5, text:'الوشاح الحريري رائع! يبدو فاخراً جداً وسعره معقول.', emoji:'👩🏽' },
  ];
  grid.innerHTML = reviews.map(r => `
    <div class="review-card">
      <div class="review-stars">${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</div>
      <p class="review-text">"${r.text}"</p>
      <div class="review-author">
        <div class="review-avatar">${r.emoji}</div>
        <div>
          <div class="review-name">${r.name}</div>
          <div class="review-city">${r.city}</div>
        </div>
      </div>
    </div>
  `).join('');
}
