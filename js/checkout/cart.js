import { getCurrentAccount, loadCatalog, readCart, removeFromCart, resolveCartLines, updateCartQuantity } from '../shared/store.js';
import { createProductImage, formatProductPrice, updateCartCount } from '../shared/ui.js';

const emptyCart = document.querySelector('.cart-empty');
const layout = document.querySelector('.cart-layout');
const status = document.querySelector('#cart-status');
const items = document.querySelector('#cart-products');
const rowTemplate = document.querySelector('#cart-row-template');
const subtotalValue = document.querySelector('#cart-subtotal');
const totalValue = document.querySelector('#cart-total');
const checkout = document.querySelector('#cart-checkout');

let products;

function createCartRow(line) {
  const row = rowTemplate.content.cloneNode(true);
  const link = row.querySelector('.cart-product-link');
  const input = row.querySelector('.cart-quantity-value');
  const update = row.querySelector('.cart-update');
  const remove = row.querySelector('.cart-remove button');

  if (line.product && line.variant) {
    link.href = 'product.html?id=' + encodeURIComponent(line.productId)
      + '&color=' + encodeURIComponent(line.variant.color);
    link.prepend(createProductImage(line.product, line.variant.color));
    row.querySelector('.cart-product-name').textContent = line.product.name;
    row.querySelector('.cart-variant').textContent = line.variant.color + ' · ' + line.variant.size;
    row.querySelector('.cart-unit-value').textContent = formatProductPrice(line.product.price);
  } else {
    row.querySelector('.cart-product-name').textContent = 'Sản phẩm không còn khả dụng';
    row.querySelector('.cart-unit-value').textContent = '—';
  }

  const description = link.textContent.trim().replace(/\s+/g, ' ');
  input.id = 'cart-qty-' + line.productId + '-' + line.variantId;
  input.setAttribute('aria-label', 'Số lượng ' + description);
  input.value = line.quantity;
  input.max = line.available;
  input.disabled = line.available === 0;
  update.disabled = input.disabled;
  remove.setAttribute('aria-label', 'Xóa ' + description);
  row.querySelector('.cart-line-value').textContent = line.valid ? formatProductPrice(line.lineTotal) : 'Không đủ hàng';

  async function changeLine(action, message, focusId) {
    update.disabled = true;
    remove.disabled = true;
    try {
      await action();
      renderCart();
      status.textContent = message;
      if (focusId) document.getElementById(focusId)?.focus();
      else status.focus();
    } catch (error) {
      status.textContent = error.message;
      update.disabled = input.disabled;
      remove.disabled = false;
    }
  }

  function saveQuantity() {
    if (!input.reportValidity()) return;
    changeLine(() => updateCartQuantity(line.product, line.variantId, input.valueAsNumber),
      'Đã cập nhật số lượng.', input.id);
  }

  update.addEventListener('click', saveQuantity);
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter') saveQuantity();
  });
  remove.addEventListener('click', () => {
    changeLine(() => removeFromCart(line.productId, line.variantId), 'Đã xóa sản phẩm.');
  });

  return row;
}

function renderCart() {
  const cart = readCart();
  updateCartCount(cart);
  emptyCart.hidden = cart.length > 0;
  layout.hidden = cart.length === 0;
  status.textContent = '';

  const lines = resolveCartLines(products, cart);
  const invalid = lines.some(line => !line.valid);
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  items.replaceChildren(...lines.map(createCartRow));
  subtotalValue.textContent = formatProductPrice(subtotal);
  totalValue.textContent = formatProductPrice(subtotal);
  checkout.href = getCurrentAccount() ? 'checkout.html' : 'account.html?next=checkout';
  checkout.hidden = invalid;

  if (invalid) status.textContent = 'Kiểm tra số lượng hoặc xóa sản phẩm không khả dụng trước khi thanh toán.';
}

async function showCart() {
  if (readCart().length === 0) return;

  emptyCart.hidden = true;
  status.textContent = 'Đang tải sản phẩm trong giỏ…';
  try {
    const data = await loadCatalog();
    products = data.products;
    renderCart();
  } catch (error) {
    status.textContent = 'Không tải được sản phẩm trong giỏ hàng.';
    console.error(error);
  }
}

window.addEventListener('storage', event => {
  if (event.key === 'shop.purchase') {
    if (products) renderCart();
    else showCart();
  }
});
showCart();
