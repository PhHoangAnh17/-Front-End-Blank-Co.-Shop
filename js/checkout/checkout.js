import { getCurrentAccount, loadCatalog, placeOrder, readCart, resolveCartLines, validateShipping } from '../shared/store.js';
import { formatProductPrice, updateCartCount } from '../shared/ui.js';

const form = document.querySelector('#checkout-form');
const submit = document.querySelector('.checkout-submit');
const status = document.querySelector('#checkout-status');
const items = document.querySelector('#checkout-items');
const totals = document.querySelector('#checkout-totals');
const account = getCurrentAccount();
const fieldIds = { name: 'ship-name', phone: 'ship-phone', address: 'ship-address' };

let products;
let shownCart;

function showFieldErrors(errors) {
  for (const [key, id] of Object.entries(fieldIds)) {
    const field = document.getElementById(id);
    const message = document.getElementById(id + '-error');
    message.textContent = errors[key] || '';
    message.hidden = !errors[key];
    if (errors[key]) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
  }
}

function renderSummary() {
  shownCart = readCart();
  const lines = resolveCartLines(products, shownCart);
  const invalid = lines.some(line => !line.valid);
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const rows = lines.map(line => {
    const item = document.createElement('li');
    item.textContent = line.product && line.variant
      ? line.product.name + ' · ' + line.variant.color + ' · ' + line.variant.size + ' × ' + line.quantity +
        ' — ' + (line.valid ? formatProductPrice(line.lineTotal) : 'Không đủ hàng')
      : 'Sản phẩm không còn khả dụng';
    return item;
  });

  items.replaceChildren(...rows);
  totals.hidden = lines.length === 0;
  document.querySelector('#checkout-subtotal').textContent = formatProductPrice(subtotal);
  document.querySelector('#checkout-total').textContent = formatProductPrice(subtotal);
  status.textContent = lines.length === 0
    ? 'Chưa có sản phẩm để thanh toán.'
    : invalid ? 'Một số món không còn đủ hàng. Hãy chỉnh lại giỏ hàng.' : '';
  submit.disabled = lines.length === 0 || invalid;
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;

  const fields = new FormData(form);
  const shipping = {
    name: fields.get('ship-name'),
    phone: fields.get('ship-phone'),
    address: fields.get('ship-address')
  };
  const errors = validateShipping(shipping);
  showFieldErrors(errors);
  const firstError = Object.keys(errors)[0];
  if (firstError) {
    document.getElementById(fieldIds[firstError]).focus();
    return;
  }

  submit.disabled = true;
  try {
    const order = await placeOrder(products, shipping, fields.get('payment'), shownCart);
    updateCartCount([]);
    location.assign('confirmation.html?id=' + encodeURIComponent(order.id));
  } catch (error) {
    renderSummary();
    status.textContent = error.message;
  }
});

async function initializeCheckout() {
  if (!account) {
    location.replace('account.html?next=checkout');
    return;
  }
  if (account.role !== 'customer') {
    status.textContent = 'Đăng nhập bằng tài khoản khách hàng để đặt đơn.';
    for (const fieldset of form.querySelectorAll('fieldset')) fieldset.disabled = true;
    return;
  }

  status.textContent = 'Đang tải thông tin đơn…';
  try {
    const data = await loadCatalog();
    products = data.products;
    form.elements['ship-name'].value = account.name;
    renderSummary();
  } catch (error) {
    status.textContent = 'Không tải được thông tin để thanh toán.';
    console.error(error);
  }
}

initializeCheckout();
