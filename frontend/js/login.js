// frontend/js/login.js — صفحة تسجيل الدخول وإنشاء الحساب

document.addEventListener('DOMContentLoaded', async () => {
  if (typeof initComponents === 'function') {
    initComponents('');
  }

  // إذا كان المستخدم مسجلاً دخوله بالفعل
  try {
    const status = await AuthAPI.check();
    if (status && status.logged_in) {
      window.location.href = '../index.html';
      return;
    }
  } catch (err) {
    // تجاهل في حال عدم توفر الاتصال
  }

  bindLoginForm();
  bindRegisterForm();
});

function switchTab(tab) {
  const loginForm    = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const tabLogin     = document.getElementById('tabLogin');
  const tabRegister  = document.getElementById('tabRegister');

  if (tab === 'login') {
    loginForm.style.display = 'block';
    registerForm.style.display = 'none';
    tabLogin.classList.add('active');
    tabRegister.classList.remove('active');
  } else {
    loginForm.style.display = 'none';
    registerForm.style.display = 'block';
    tabLogin.classList.remove('active');
    tabRegister.classList.add('active');
  }
}

function bindLoginForm() {
  const form = document.getElementById('loginForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn     = document.getElementById('loginBtn');
    const errorEl = document.getElementById('loginError');
    const email   = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    errorEl.style.display = 'none';
    btn.disabled = true;
    btn.textContent = 'جاري الدخول...';

    try {
      const res = await AuthAPI.login({ email, password });
      if (res && res.ok) {
        if (typeof showToast === 'function') showToast('تم تسجيل الدخول بنجاح ✓');
        setTimeout(() => { window.location.href = '../index.html'; }, 600);
      } else {
        errorEl.textContent = (res && res.message) ? res.message : 'بيانات الدخول غير صحيحة';
        errorEl.style.display = 'block';
      }
    } catch (err) {
      errorEl.textContent = 'تعذّر الاتصال بالخادم';
      errorEl.style.display = 'block';
    } finally {
      btn.disabled = false;
      btn.textContent = 'تسجيل الدخول';
    }
  });
}

function bindRegisterForm() {
  const form = document.getElementById('registerForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn      = document.getElementById('registerBtn');
    const errorEl  = document.getElementById('registerError');
    const fname    = document.getElementById('regFname').value.trim();
    const lname    = document.getElementById('regLname').value.trim();
    const email    = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const city     = document.getElementById('regCity').value.trim();
    const street   = document.getElementById('regStreet').value.trim();

    errorEl.style.display = 'none';
    btn.disabled = true;
    btn.textContent = 'جاري إنشاء الحساب...';

    try {
      const res = await AuthAPI.register({ fname, lname, email, password, city, street });
      if (res && res.ok) {
        if (typeof showToast === 'function') showToast('تم إنشاء الحساب بنجاح ✓');
        setTimeout(() => { window.location.href = '../index.html'; }, 600);
      } else {
        errorEl.textContent = (res && res.message) ? res.message : 'حدث خطأ أثناء إنشاء الحساب';
        errorEl.style.display = 'block';
      }
    } catch (err) {
      errorEl.textContent = 'تعذّر الاتصال بالخادم';
      errorEl.style.display = 'block';
    } finally {
      btn.disabled = false;
      btn.textContent = 'إنشاء الحساب';
    }
  });
}
