// ============================================================
// frontend/js/api.js — كل اتصالات الـ backend من مكان واحد
// ============================================================

// المسار يتغير حسب موقع الصفحة:
// frontend/index.html         → ../backend/api
// frontend/pages/*.html       → ../../backend/api
// frontend/admin/pages/*.html → ../../../backend/api
const API = (() => {
  const p = window.location.pathname;
  if (p.includes('/admin/pages/')) return '../../../backend/api';
  if (p.includes('/pages/'))       return '../../backend/api';
  return '../backend/api';
})();

// helper عام للـ fetch
async function apiFetch(url, method = 'GET', body = null) {
  const opts = { method, headers: { 'Content-Type': 'application/json' } };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(url, opts);
  return res.json();
}

// المنتجات
const ProductsAPI = {
  getAll: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return apiFetch(`${API}/products.php${q ? '?' + q : ''}`);
  },
  getOne: (id) => apiFetch(`${API}/products.php?id=${id}`),
};

// السلة
const CartAPI = {
  get:    ()            => apiFetch(`${API}/cart.php`),
  add:    (pid, qty=1)  => apiFetch(`${API}/cart.php`, 'POST', { action:'add',    product_id:pid, qty }),
  update: (pid, qty)    => apiFetch(`${API}/cart.php`, 'POST', { action:'update', product_id:pid, qty }),
  remove: (pid)         => apiFetch(`${API}/cart.php`, 'POST', { action:'remove', product_id:pid }),
  clear:  ()            => apiFetch(`${API}/cart.php`, 'POST', { action:'clear' }),
};

// المفضلة
const WishlistAPI = {
  get:    ()    => apiFetch(`${API}/wishlist.php`),
  add:    (pid) => apiFetch(`${API}/wishlist.php`, 'POST', { action:'add',    product_id:pid }),
  remove: (pid) => apiFetch(`${API}/wishlist.php`, 'POST', { action:'remove', product_id:pid }),
};

// الطلب
const CheckoutAPI = {
  place: (data) => apiFetch(`${API}/checkout.php`, 'POST', data),
};

// تتبع الطلب
const TrackAPI = {
  get: (orderId) => apiFetch(`${API}/track.php?order_id=${encodeURIComponent(orderId)}`),
};

// تواصل
const ContactAPI = {
  send: (data) => apiFetch(`${API}/contact.php`, 'POST', data),
};

// نشرة بريدية
const NewsletterAPI = {
  subscribe: (email) => apiFetch(`${API}/newsletter.php`, 'POST', { email }),
};

// حساب المستخدم
const AuthAPI = {
  check:    ()     => apiFetch(`${API}/auth.php`),
  logout:   ()     => apiFetch(`${API}/auth.php?logout=1`),
  login:    (data) => apiFetch(`${API}/auth.php`, 'POST', { action: 'login', ...data }),
  register: (data) => apiFetch(`${API}/auth.php`, 'POST', { action: 'register', ...data }),
};

// أدمن
const AdminAPI = {
  login:          (u,p)   => apiFetch(`${API}/admin/auth.php`,     'POST', { username:u, password:p }),
  logout:         ()      => apiFetch(`${API}/admin/auth.php?logout=1`),
  checkAuth:      ()      => apiFetch(`${API}/admin/auth.php`),
  getProducts:    ()      => apiFetch(`${API}/admin/products.php`),
  addProduct:     (data)  => apiFetch(`${API}/admin/products.php`,  'POST',   data),
  updateProduct:  (id,d)  => apiFetch(`${API}/admin/products.php?id=${id}`, 'PUT', d),
  deleteProduct:  (id)    => apiFetch(`${API}/admin/products.php?id=${id}`, 'DELETE'),
  getOrders:      (st='') => apiFetch(`${API}/admin/orders.php${st?'?status='+encodeURIComponent(st):''}`),
  updateOrderStatus:(oid,ns)=> apiFetch(`${API}/admin/orders.php`, 'PUT', { order_id:oid, new_status:ns }),
};
