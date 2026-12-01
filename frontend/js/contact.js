// contact.js — صفحة التواصل

document.addEventListener('DOMContentLoaded', () => {
  initComponents('contact');
  bindContactForm();
});

function bindContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const btn = document.getElementById('sendBtn');
    if (btn) { btn.disabled = true; btn.textContent = 'جاري الإرسال...'; }

    const formData = new FormData(form);
    const payload = {
      name: formData.get('name'),
      email: formData.get('email'),
      subject: formData.get('subject'),
      message: formData.get('message'),
    };

    if (!payload.name || !payload.email || !payload.message) {
      showToast('الرجاء ملء جميع الحقول المطلوبة', 'error');
      if (btn) { btn.disabled = false; btn.textContent = 'إرسال الرسالة ✉'; }
      return;
    }

    try {
      const result = await ContactAPI.send(payload);
      if (result && result.ok) {
        showToast('تم إرسال رسالتك بنجاح! سنرد عليك قريبًا ✓', 'success');
        form.reset();
      } else {
        showToast(result.message || 'حدث خطأ في الإرسال', 'error');
      }
    } catch (err) {
      showToast('فشل الاتصال، الرجاء المحاولة مجددًا', 'error');
      console.error(err);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = 'إرسال الرسالة ✉'; }
    }
  });
}

function toggleFaq(item) {
  const isOpen = item.classList.contains('open');
  document.querySelectorAll('.faq-item').forEach(el => el.classList.remove('open'));
  if (!isOpen) item.classList.add('open');
}
