import { getCurrentAccount } from '../shared/store.js';

const account = getCurrentAccount();
const status = document.querySelector('#admin-access-status');
const link = document.querySelector('#admin-account');

if (account?.role === 'admin') {
  document.querySelector('#admin-access').hidden = true;
  document.querySelector('#admin-content').hidden = false;
  document.querySelector('.admin-user').hidden = false;
} else if (account) {
  status.textContent = 'Trang này dành cho tài khoản quản trị viên.';
} else {
  status.textContent = 'Đăng nhập bằng tài khoản quản trị viên để tiếp tục.';
  link.textContent = 'Đăng nhập';
}
