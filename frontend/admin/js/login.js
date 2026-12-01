// login.js — تسجيل دخول الأدمن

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

function togglePassword() {
  const input = document.getElementById('password');
  if (!input) return;
  input.type = input.type === 'password' ? 'text' : 'password';
}

document.addEventListener('DOMContentLoaded', async () => {
  // إذا كان مسجلاً دخوله بالفعل، اذهب للداشبورد
  try {
    const res = await fetch(API_BASE + '/admin/auth.php', { credentials: 'include' });
    const data = await res.json();
    if (data.logged_in) {
      window.location.href = 'dashboard.html';
    }
  } catch (err) {
    // غير مسجل — استمر
  }

  const form = document.getElementById('loginForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const btn = document.getElementById('loginBtn');
    const errorEl = document.getElementById('loginError');

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;

    if (!username || !password) {
      if (errorEl) { errorEl.textContent = 'الرجاء إدخال اسم المستخدم وكلمة المرور'; errorEl.style.display = 'block'; }
      return;
    }

    if (btn) { btn.disabled = true; btn.textContent = 'جاري الدخول...'; }
    if (errorEl) errorEl.style.display = 'none';

    try {
      const res = await fetch(API_BASE + '/admin/auth.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (data.ok) {
        window.location.href = 'dashboard.html';
      } else {
        if (errorEl) { errorEl.textContent = data.message || 'بيانات الدخول غير صحيحة'; errorEl.style.display = 'block'; }
      }
    } catch (err) {
      if (errorEl) { errorEl.textContent = 'فشل الاتصال بالخادم'; errorEl.style.display = 'block'; }
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = 'تسجيل الدخول'; }
    }
  });
});
