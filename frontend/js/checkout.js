// checkout.js — صفحة إتمام الشراء

let selectedPaymentMethod = 'cod';

document.addEventListener('DOMContentLoaded', async () => {
  initComponents('');
  await loadOrderSummary();
  bindForm();
});

async function loadOrderSummary() {
  const container = document.getElementById('orderSummaryItems');
  if (!container) return;

  try {
    const data = await CartAPI.get();
    const items = data.cart || [];

    if (items.length === 0) {
      window.location.href = 'cart.html';
      return;
    }

    const subtotal = items.reduce((sum, i) => sum + (i.price * i.qty), 0);
    const shipping = subtotal >= 150 ? 0 : 25;
    const total = subtotal + shipping;

    container.innerHTML = `
      ${items.map(item => `
        <div class="summary-item">
          <div class="summary-item-img">${item.emoji || '👗'}</div>
          <div class="summary-item-info">
            <div class="summary-item-name">${item.name}</div>
            <div class="summary-item-qty">الكمية: ${item.qty}</div>
          </div>
          <span class="summary-item-price">${(item.price * item.qty).toFixed(0)} ₪</span>
        </div>
      `).join('')}
      <div class="summary-totals">
        <div class="summary-row">
          <span>المجموع الفرعي</span>
          <span>${subtotal.toFixed(0)} ₪</span>
        </div>
        <div class="summary-row">
          <span>الشحن</span>
          <span class="${shipping === 0 ? 'free' : ''}">${shipping === 0 ? 'مجاني 🎉' : shipping + ' ₪'}</span>
        </div>
        <div class="summary-row total">
          <span>الإجمالي</span>
          <span>${total.toFixed(0)} ₪</span>
        </div>
      </div>
    `;
  } catch (err) {
    container.innerHTML = '<div style="color:#DC2626; font-size:14px;">خطأ في تحميل الملخص</div>';
    console.error(err);
  }
}

function selectPayment(el, method) {
  document.querySelectorAll('.payment-option').forEach(opt => {
    opt.classList.remove('active');
    opt.querySelector('.payment-radio').textContent = '○';
  });
  el.classList.add('active');
  el.querySelector('.payment-radio').textContent = '●';
  selectedPaymentMethod = method;
  const input = document.getElementById('paymentMethodInput');
  if (input) input.value = method;
}

function bindForm() {
  const form = document.getElementById('checkoutForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const btn = document.getElementById('placeOrderBtn');
    if (btn) { btn.disabled = true; btn.textContent = 'جاري تأكيد الطلب...'; }

    const formData = new FormData(form);
    const orderData = {
      first_name: formData.get('first_name'),
      last_name: formData.get('last_name'),
      email: formData.get('email'),
      phone: formData.get('phone'),
      country: formData.get('country'),
      city: formData.get('city'),
      address: formData.get('address'),
      postal_code: formData.get('postal_code'),
      payment_method: selectedPaymentMethod,
    };

    // التحقق من الحقول
    if (!orderData.first_name || !orderData.last_name || !orderData.email || !orderData.phone) {
      showToast('الرجاء ملء جميع الحقول المطلوبة', 'error');
      if (btn) { btn.disabled = false; btn.textContent = 'تأكيد الطلب 🎉'; }
      return;
    }
    if (!orderData.country || !orderData.city || !orderData.address) {
      showToast('الرجاء إدخال عنوان الشحن', 'error');
      if (btn) { btn.disabled = false; btn.textContent = 'تأكيد الطلب 🎉'; }
      return;
    }

    try {
      const result = await CheckoutAPI.place(orderData);
      if (result && result.ok) {
        // حفظ رقم الطلب
        localStorage.setItem('khayt_last_order', result.order_id || 'ORD-' + Date.now());
        window.location.href = 'order-confirmation.html';
      } else {
        showToast(result.message || 'حدث خطأ في تأكيد الطلب', 'error');
        if (btn) { btn.disabled = false; btn.textContent = 'تأكيد الطلب 🎉'; }
      }
    } catch (err) {
      showToast('فشل الاتصال بالخادم، حاول مرة أخرى', 'error');
      if (btn) { btn.disabled = false; btn.textContent = 'تأكيد الطلب 🎉'; }
      console.error(err);
    }
  });
}
