import { getAccountOrders, getCurrentAccount } from '../shared/store.js';
import { formatProductPrice } from '../shared/ui.js';

const code = new URLSearchParams(location.search).get('id');
const order = getAccountOrders().find(item => item.id === code);

if (order) {
  document.querySelector('#confirmation-empty').hidden = true;
  document.querySelector('#confirmation-details').hidden = false;
  document.querySelector('#confirmation-order-id').textContent = order.id;
  document.querySelector('#confirmation-shipping').textContent = formatProductPrice(order.shippingFee);
  document.querySelector('#confirmation-payment').textContent = 'Thanh toán khi nhận hàng (COD)';
  document.querySelector('#confirmation-total').textContent = formatProductPrice(order.total);
  const rows = order.items.map(item => {
    const row = document.createElement('tr');
    const product = document.createElement('th');
    product.scope = 'row';
    product.textContent = item.name + ' · ' + item.color + ' · ' + item.size;
    const quantity = document.createElement('td');
    quantity.className = 'confirmation-quantity';
    quantity.textContent = item.quantity;
    const amount = document.createElement('td');
    amount.className = 'confirmation-amount';
    amount.textContent = formatProductPrice(item.lineTotal);
    row.append(product, quantity, amount);
    return row;
  });
  document.querySelector('#confirmation-items').replaceChildren(...rows);
} else if (code) {
  const message = document.querySelector('#confirmation-empty-title');
  message.textContent = getCurrentAccount()
    ? 'Không tìm thấy đơn hàng của bạn.'
    : 'Đăng nhập để xem đơn hàng của bạn.';
}
