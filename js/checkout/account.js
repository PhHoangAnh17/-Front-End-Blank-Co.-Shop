import { getCurrentAccount, registerAccount, signIn } from '../shared/store.js';

const login = document.querySelector('#login-form');
const register = document.querySelector('#register-form');
const loginMessage = document.querySelector('#login-feedback');
const registerMessage = document.querySelector('#register-feedback');
const signedIn = document.querySelector('#account-signed-in');
const routes = { checkout: 'checkout.html', orders: 'orders.html', admin: 'admin.html' };
const next = new URLSearchParams(location.search).get('next');

function showMessage(element, message, isError) {
  element.textContent = message;
  element.classList.toggle('form-error', isError);
}

register.addEventListener('submit', async event => {
  event.preventDefault();
  const fields = new FormData(register);
  const button = register.querySelector('button');
  const password = fields.get('register-password');

  if (password !== fields.get('register-confirm')) {
    showMessage(registerMessage, 'Hai mật khẩu chưa khớp.', true);
    register.elements['register-confirm'].focus();
    return;
  }

  button.disabled = true;
  try {
    const account = await registerAccount(fields.get('register-name'), fields.get('register-email'), password);
    register.reset();
    showMessage(registerMessage, '', false);
    login.elements['login-email'].value = account.email;
    showMessage(loginMessage, 'Đã tạo tài khoản. Bạn có thể đăng nhập.', false);
    location.hash = 'login-panel';
    login.elements['login-password'].focus();
  } catch (error) {
    showMessage(registerMessage, error.message, true);
  } finally {
    button.disabled = false;
  }
});

login.addEventListener('submit', async event => {
  event.preventDefault();
  const fields = new FormData(login);
  const button = login.querySelector('button');

  button.disabled = true;
  try {
    const account = await signIn(fields.get('login-email'), fields.get('login-password'));
    const destination = Object.hasOwn(routes, next) ? routes[next] : 'index.html';
    location.assign(account.role === 'admin' && !next ? 'admin.html' : destination);
  } catch (error) {
    showMessage(loginMessage, error.message, true);
    button.disabled = false;
  }
});

const account = getCurrentAccount();
if (account) {
  document.querySelector('.account-tabs').hidden = true;
  document.querySelector('.account-forms').hidden = true;
  document.querySelector('#signed-in-name').textContent = account.name;
  document.querySelector('#signed-in-email').textContent = account.email;

  const destination = document.querySelector('#signed-in-link');
  if (account.role === 'admin') {
    destination.href = 'admin.html';
    destination.textContent = 'Quản trị';
  } else if (Object.hasOwn(routes, next) && next !== 'admin') {
    destination.href = routes[next];
    destination.textContent = next === 'checkout' ? 'Tiếp tục thanh toán' : 'Lịch sử đơn hàng';
  }
  signedIn.hidden = false;
} else {
  login.querySelector('button').disabled = false;
  register.querySelector('button').disabled = false;
}
