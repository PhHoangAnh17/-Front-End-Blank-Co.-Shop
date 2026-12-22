import { addToCart, getAvailableStock, getCartQuantity, loadCatalog, readCart } from '../shared/store.js';
import { createProductImage, formatProductPrice, updateCartCount } from '../shared/ui.js';

const layout = document.querySelector('.product-layout');
const statusPanel = document.querySelector('.product-status');
const status = document.querySelector('#product-status');
const retry = document.querySelector('#product-retry');
const title = document.querySelector('#product-title');
const price = document.querySelector('.product-info .product-price');
const description = document.querySelector('#product-description-text');
const rating = document.querySelector('#product-rating');
const gallery = document.querySelector('.product-gallery-stage');
const thumbnails = document.querySelector('.product-thumbnails');
const colorOptions = document.querySelector('#product-colors');
const sizeOptions = document.querySelector('#product-sizes');
const form = document.querySelector('#product-options');
const quantity = document.querySelector('#product-quantity');
const addButton = document.querySelector('.product-add');
const selectionStatus = document.querySelector('#product-selection-status');
const cartFeedback = document.querySelector('#product-cart-feedback');
const viewCart = document.querySelector('#product-view-cart');

let currentProduct;
let savingCart = false;
let cart = readCart();

function showColorImage(product, color) {
  const image = createProductImage(product, color);
  image.classList.add('product-main-image');
  gallery.replaceChildren(image);

  for (const button of thumbnails.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.value === color));
  }
}

function renderGallery(product) {
  thumbnails.replaceChildren();
  const colorFromCart = new URLSearchParams(location.search).get('color');

  for (const input of colorOptions.querySelectorAll('input')) {
    const button = document.createElement('button');
    button.type = 'button';
    button.value = input.value;
    const image = createProductImage(product, input.value);
    image.setAttribute('aria-hidden', 'true');
    button.append(image, input.value);

    // Chọn ảnh cũng là chọn màu trong form, để kiểm tra lại size và tồn kho.
    button.addEventListener('click', () => input.click());
    input.addEventListener('change', () => showColorImage(product, input.value));
    thumbnails.append(button);
    if (input.value === colorFromCart) input.checked = true;
  }

  const selected = colorOptions.querySelector('input:checked');
  showColorImage(product, selected ? selected.value : product.images[0].color);
}

function renderVariantOptions(container, name, variants) {
  const values = [...new Set(variants.map(variant => variant[name]))];
  container.replaceChildren();

  for (const [index, value] of values.entries()) {
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = name;
    input.id = `product-${name}-${index}`;
    input.value = value;

    const label = document.createElement('label');
    label.htmlFor = input.id;
    label.textContent = value;

    container.append(input, label);
  }
}

function renderProduct(product) {
  document.title = `${product.name} | Blank & Co.`;
  title.textContent = product.name;
  price.textContent = formatProductPrice(product.price);
  description.textContent = product.description;
  rating.textContent = `Điểm đánh giá: ${product.rating.toLocaleString('vi-VN')}/5.`;

  renderVariantOptions(colorOptions, 'color', product.variants);
  renderVariantOptions(sizeOptions, 'size', product.variants);
  renderGallery(product);
}

function selectedVariant() {
  const values = new FormData(form);
  return currentProduct.variants.find(variant =>
    variant.color === values.get('color') && variant.size === values.get('size')
  );
}

function updatePurchaseOptions() {
  const color = new FormData(form).get('color');

  for (const input of sizeOptions.querySelectorAll('input')) {
    const inStock = currentProduct.variants.some(variant =>
      variant.size === input.value && (!color || variant.color === color) && getAvailableStock(currentProduct.id, variant) > 0
    );
    input.disabled = !inStock;
    input.nextElementSibling.title = inStock ? '' : 'Hết hàng';
    if (!inStock) {
      input.checked = false;
    }
  }

  const variant = selectedVariant();
  quantity.removeAttribute('max');
  quantity.removeAttribute('aria-invalid');
  addButton.disabled = true;

  if (!variant) {
    selectionStatus.textContent = 'Chọn màu và size để kiểm tra tồn kho.';
    return;
  }

  const inCart = getCartQuantity(cart, currentProduct.id, variant.id);
  const stock = getAvailableStock(currentProduct.id, variant);
  const available = Math.max(0, stock - inCart);

  if (available === 0) {
    selectionStatus.textContent = 'Bạn đã chọn hết số lượng còn trong kho cho biến thể này.';
    return;
  }

  quantity.max = available;
  if (!quantity.validity.valid) {
    quantity.setAttribute('aria-invalid', 'true');
    selectionStatus.textContent = `Nhập số nguyên từ 1 đến ${available}.`;
    return;
  }

  selectionStatus.textContent = inCart
    ? `Còn ${stock} áo, bạn có thể thêm tối đa ${available} áo.`
    : `Còn ${available} áo.`;
  addButton.disabled = savingCart;
}

async function saveProductToCart(event) {
  event.preventDefault();
  if (!currentProduct) {
    return;
  }

  cart = readCart();
  updatePurchaseOptions();
  if (addButton.disabled) {
    return;
  }

  const variant = selectedVariant();
  const amount = quantity.valueAsNumber;

  try {
    savingCart = true;
    addButton.disabled = true;
    cart = await addToCart(currentProduct, variant.id, amount);
    quantity.value = '1';
    updateCartCount(cart);
    updatePurchaseOptions();
    cartFeedback.textContent = `Đã thêm ${amount} × ${currentProduct.name} · ${variant.color} · ${variant.size}.`;
    viewCart.hidden = false;
  } catch (error) {
    cartFeedback.textContent = error.message;
    viewCart.hidden = true;
  } finally {
    savingCart = false;
    cart = readCart();
    updatePurchaseOptions();
  }
}

async function showProduct() {
  const id = new URLSearchParams(window.location.search).get('id');

  if (!id) {
    status.textContent = 'Bạn hãy chọn một sản phẩm từ trang Danh mục.';
    return;
  }

  status.textContent = 'Đang tải thông tin sản phẩm…';
  retry.hidden = true;

  try {
    const data = await loadCatalog();
    const product = data.products.find(item => item.id === id && item.status === 'active');

    if (!product) {
      status.textContent = 'Không tìm thấy sản phẩm này.';
      return;
    }

    currentProduct = product;
    renderProduct(product);
    updatePurchaseOptions();
    layout.hidden = false;
    statusPanel.hidden = true;
  } catch (error) {
    status.textContent = 'Không tải được thông tin sản phẩm.';
    retry.hidden = false;
    console.error(error);
  }
}

form.addEventListener('input', () => {
  cartFeedback.textContent = '';
  viewCart.hidden = true;
  updatePurchaseOptions();
});
form.addEventListener('submit', saveProductToCart);
window.addEventListener('storage', () => {
  cart = readCart();
  updateCartCount(cart);
  if (currentProduct) {
    updatePurchaseOptions();
  }
});
updateCartCount(cart);
retry.addEventListener('click', showProduct);
showProduct();
