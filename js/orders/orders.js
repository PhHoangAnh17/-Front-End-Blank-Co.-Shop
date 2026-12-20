import { getAccountOrders, getCurrentAccount } from '../shared/store.js';
import { formatProductPrice } from '../shared/ui.js';

const guest = document.querySelector('#orders-guest');
const emptyOrders = document.querySelector('#orders-empty');
const history = document.querySelector('#orders-history');
const rowTemplate = document.querySelector('#order-row-template');
const tableBody = document.querySelector('#orders-list');
const details = document.querySelector('#order-details');
const detailTitle = document.querySelector('#order-details-title');
const closeButton = document.querySelector('#order-details-close');
let expandedButton = null;

function closeDetails() {
  details.hidden = true;
  if (expandedButton) {
    expandedButton.setAttribute('aria-expanded', 'false');
    expandedButton.focus();
    expandedButton = null;
  }
}

function showOrder(order, button) {
  if (expandedButton === button) {
    closeDetails();
    return;
  }
  expandedButton?.setAttribute('aria-expanded', 'false');
  expandedButton = button;
  button.setAttribute('aria-expanded', 'true');

  detailTitle.textContent = 'Chi tiết ' + order.id;
  const lines = order.items.map(item => {
    const line = document.createElement('li');
    line.textContent = item.name + ' · ' + item.color + ' · ' + item.size + ' × ' + item.quantity;
    return line;
  });
  document.querySelector('#order-detail-items').replaceChildren(...lines);
  document.querySelector('#order-detail-total').textContent = formatProductPrice(order.total);
  details.hidden = false;
  detailTitle.focus();
}

function createRow(order) {
  const row = rowTemplate.content.cloneNode(true);
  row.querySelector('.order-number').textContent = order.id;
  const date = row.querySelector('.order-date');
  date.dateTime = order.createdAt;
  date.textContent = new Date(order.createdAt).toLocaleDateString('vi-VN');
  row.querySelector('.order-total').textContent = formatProductPrice(order.total);
  const button = row.querySelector('.orders-detail-button');
  button.setAttribute('aria-label', 'Xem chi tiết ' + order.id);
  button.addEventListener('click', () => showOrder(order, button));
  return row;
}

const account = getCurrentAccount();
if (account?.role === 'customer') {
  const orders = getAccountOrders();
  guest.hidden = true;
  emptyOrders.hidden = orders.length > 0;
  history.hidden = orders.length === 0;
  tableBody.replaceChildren(...orders.map(createRow));
} else if (account) {
  document.querySelector('#orders-guest-title').textContent = 'Lịch sử đơn hàng dành cho tài khoản khách hàng.';
  guest.querySelector('a').textContent = 'Về Tài khoản';
}
closeButton.addEventListener('click', closeDetails);
