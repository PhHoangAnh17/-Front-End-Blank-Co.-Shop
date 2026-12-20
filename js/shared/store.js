export async function loadCatalog() {
  const response = await fetch('data/db.json');
  if (!response.ok) throw new Error('Không đọc được db.json (HTTP ' + response.status + ').');
  const data = await response.json();
  if (!Array.isArray(data?.products) || !Array.isArray(data?.categories)) {
    throw new Error('db.json cần có hai mảng products và categories.');
  }
  return data;
}

const purchaseKey = 'shop.purchase';
const usersKey = 'shop.users';
const sessionKey = 'shop.session';
const demoAdmin = { id: 'demo-admin', name: 'Quản trị demo', email: 'admin@blankco.test', role: 'admin' };

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    throw new Error('Không lưu được dữ liệu trên trình duyệt này.');
  }
}

function withStorageLock(key, action) {
  return navigator.locks ? navigator.locks.request(key, action) : action();
}

function readPurchase() {
  const saved = readStorage(purchaseKey, null);
  const cart = saved === null ? readStorage('shop.cart', []) : saved.cart;
  return {
    cart: Array.isArray(cart) ? cart.filter(line =>
      line && typeof line.productId === 'string' && typeof line.variantId === 'string' &&
      Number.isSafeInteger(line.quantity) && line.quantity > 0
    ) : [],
    orders: Array.isArray(saved?.orders) ? saved.orders : []
  };
}

export function readCart() {
  return readPurchase().cart;
}

export function getCartQuantity(cart, productId, variantId) {
  const line = cart.find(item => item.productId === productId && item.variantId === variantId);
  return line ? line.quantity : 0;
}

export function getAvailableStock(productId, variant, orders = readPurchase().orders) {
  let sold = 0;
  for (const order of orders) {
    for (const line of order.items) {
      if (line.productId === productId && line.variantId === variant.id) sold += line.quantity;
    }
  }
  return Math.max(0, variant.stock - sold);
}

function changeCartQuantity(product, variantId, quantity, add) {
  return withStorageLock(purchaseKey, () => {
    const purchase = readPurchase();
    const variant = product.variants.find(item => item.id === variantId);
    const line = purchase.cart.find(item => item.productId === product.id && item.variantId === variantId);

    if (product.status !== 'active' || !variant || !Number.isSafeInteger(quantity) || quantity < 1) {
      throw new Error('Bạn hãy chọn màu, size và số lượng hợp lệ.');
    }
    if (!add && !line) throw new Error('Sản phẩm này đã được xóa khỏi giỏ.');

    const total = add && line ? line.quantity + quantity : quantity;
    if (total > getAvailableStock(product.id, variant, purchase.orders)) {
      throw new Error('Số lượng trong giỏ vượt quá tồn kho.');
    }

    if (line) {
      line.quantity = total;
    } else {
      purchase.cart.push({ productId: product.id, variantId, quantity });
    }
    writeStorage(purchaseKey, purchase);
    return purchase.cart;
  });
}

export function addToCart(product, variantId, quantity) {
  return changeCartQuantity(product, variantId, quantity, true);
}

export function updateCartQuantity(product, variantId, quantity) {
  return changeCartQuantity(product, variantId, quantity, false);
}

export function removeFromCart(productId, variantId) {
  return withStorageLock(purchaseKey, () => {
    const purchase = readPurchase();
    purchase.cart = purchase.cart.filter(item => item.productId !== productId || item.variantId !== variantId);
    writeStorage(purchaseKey, purchase);
    return purchase.cart;
  });
}

export function resolveCartLines(products, cart = readCart(), orders = readPurchase().orders) {
  return cart.map(line => {
    const product = products.find(item => item.id === line.productId && item.status === 'active');
    const variant = product?.variants.find(item => item.id === line.variantId);
    const available = variant ? getAvailableStock(product.id, variant, orders) : 0;
    const valid = Boolean(variant) && Number.isSafeInteger(line.quantity) &&
      line.quantity > 0 && line.quantity <= available;
    return { ...line, product, variant, available, valid, lineTotal: valid ? product.price * line.quantity : 0 };
  });
}

function readUsers() {
  const users = readStorage(usersKey, []);
  return Array.isArray(users) ? users : [];
}

function publicAccount(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export function getCurrentAccount() {
  const id = readStorage(sessionKey, null);
  if (id === demoAdmin.id) return publicAccount(demoAdmin);
  const user = readUsers().find(item => item.id === id);
  return user ? publicAccount(user) : null;
}

export function signOut() {
  localStorage.removeItem(sessionKey);
}

async function passwordHash(password, salt) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({
    name: 'PBKDF2', salt: encoder.encode(salt), iterations: 100000, hash: 'SHA-256'
  }, key, 256);
  return Array.from(new Uint8Array(bits), value => value.toString(16).padStart(2, '0')).join('');
}

export async function registerAccount(name, email, password) {
  const address = email.trim().toLowerCase();
  if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address) || password.length < 6) {
    throw new Error('Nhập họ tên, email hợp lệ và mật khẩu từ 6 ký tự.');
  }

  const salt = crypto.randomUUID();
  const hash = await passwordHash(password, salt);
  return withStorageLock(usersKey, () => {
    const users = readUsers();
    if (address === demoAdmin.email || users.some(user => user.email === address)) {
      throw new Error('Email này đã có tài khoản.');
    }
    const user = { id: crypto.randomUUID(), name: name.trim(), email: address, role: 'customer', salt, hash };
    users.push(user);
    writeStorage(usersKey, users);
    return publicAccount(user);
  });
}

export async function signIn(email, password) {
  const address = email.trim().toLowerCase();
  // Tài khoản công khai cho ca kiểm thử vai trò của đồ án.
  if (address === demoAdmin.email && password === 'BlankCoDemo26') {
    writeStorage(sessionKey, demoAdmin.id);
    return publicAccount(demoAdmin);
  }
  const user = readUsers().find(item => item.email === address);
  if (!user || await passwordHash(password, user.salt) !== user.hash) {
    throw new Error('Email hoặc mật khẩu chưa đúng.');
  }
  writeStorage(sessionKey, user.id);
  return publicAccount(user);
}

export function validateShipping(shipping) {
  const errors = {};
  if (!shipping.name.trim()) errors.name = 'Nhập họ tên người nhận.';
  const phone = shipping.phone.replace(/[\s.-]/g, '');
  if (!/^(?:0\d{9,10}|\+84\d{9,10})$/.test(phone)) {
    errors.phone = 'Nhập số điện thoại hợp lệ, ví dụ 0912 345 678.';
  }
  if (!shipping.address.trim()) errors.address = 'Nhập địa chỉ nhận hàng.';
  return errors;
}

export function placeOrder(products, shipping, payment, expectedCart) {
  return withStorageLock(purchaseKey, () => {
    const account = getCurrentAccount();
    if (account?.role !== 'customer') {
      throw new Error('Đăng nhập bằng tài khoản khách hàng để đặt đơn.');
    }
    if (Object.keys(validateShipping(shipping)).length || payment !== 'cod') {
      throw new Error('Kiểm tra thông tin giao hàng và phương thức thanh toán.');
    }

    const purchase = readPurchase();
    if (JSON.stringify(purchase.cart) !== JSON.stringify(expectedCart)) {
      throw new Error('Giỏ hàng đã thay đổi. Hãy xem lại đơn trước khi đặt.');
    }
    const lines = resolveCartLines(products, purchase.cart, purchase.orders);
    if (lines.length === 0 || lines.some(line => !line.valid)) {
      throw new Error('Giỏ hàng trống hoặc có món không còn đủ tồn kho.');
    }

    const items = lines.map(line => ({
      productId: line.productId, variantId: line.variantId, name: line.product.name,
      color: line.variant.color, size: line.variant.size, unitPrice: line.product.price,
      quantity: line.quantity, lineTotal: line.lineTotal
    }));
    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
    let id;
    do {
      id = 'DH-' + crypto.randomUUID().slice(0, 8).toUpperCase();
    } while (purchase.orders.some(order => order.id === id));

    const order = {
      id, accountId: account.id, createdAt: new Date().toISOString(),
      shipping: { name: shipping.name.trim(), phone: shipping.phone.trim(), address: shipping.address.trim() },
      payment, shippingFee: 0, subtotal, total: subtotal, items
    };
    writeStorage(purchaseKey, { cart: [], orders: [...purchase.orders, order] });
    return order;
  });
}

export function getAccountOrders() {
  const account = getCurrentAccount();
  if (account?.role !== 'customer') return [];
  return readPurchase().orders.filter(order => order.accountId === account.id).reverse();
}
