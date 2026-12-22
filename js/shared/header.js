import { getCurrentAccount, signOut } from './store.js';
import { updateCartCount } from './ui.js';

function accountLinks(account) {
  if (!account) return [{ href: 'account.html', text: 'Đăng nhập hoặc đăng ký' }];

  const primary = account.role === 'admin'
    ? { href: 'admin.html', text: 'Quản trị' }
    : { href: 'orders.html', text: 'Lịch sử đơn hàng' };
  return [primary, { href: 'account.html', text: 'Tài khoản' }, { text: 'Đăng xuất' }];
}

function createAccountControl(entry) {
  if (entry.href) {
    const link = document.createElement('a');
    link.href = entry.href;
    link.textContent = entry.text;
    if (new URL(link.href).pathname === location.pathname) link.setAttribute('aria-current', 'page');
    return link;
  }

  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = entry.text;
  button.dataset.signOut = '';
  return button;
}

const desktop = document.querySelector('.account-menu ul');
const mobile = document.querySelector('.mobile-menu nav');
const links = accountLinks(getCurrentAccount());

if (desktop) {
  desktop.replaceChildren();
  for (const entry of links) {
    const item = document.createElement('li');
    item.append(createAccountControl(entry));
    desktop.append(item);
  }
}
if (mobile) {
  for (const entry of links) mobile.append(createAccountControl(entry));
}

document.addEventListener('click', event => {
  if (event.target.closest('[data-sign-out]')) {
    signOut();
    location.assign('index.html');
  }
});

updateCartCount();
window.addEventListener('storage', event => {
  if (event.key === 'shop.session') {
    location.reload();
  } else if (event.key === 'shop.purchase') {
    updateCartCount();
  }
});
window.addEventListener('pageshow', event => {
  if (event.persisted) location.reload();
});
