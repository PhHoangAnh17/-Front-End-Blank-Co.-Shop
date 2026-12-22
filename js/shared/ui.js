import { readCart } from './store.js';

export function updateCartCount(cart = readCart()) {
  const badge = document.querySelector('#cart-count');
  if (badge) {
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    badge.textContent = String(count);
  }
}

const priceFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND'
});

export function formatProductPrice(price) {
  return priceFormatter.format(price);
}

// Thẻ sản phẩm dùng ảnh đầu tiên. Giỏ hàng và trang chi tiết dùng đúng màu.
export function createProductImage(product, color) {
  const image = document.createElement('img');
  image.className = 'product-image';
  image.width = 624;
  image.height = 320;

  const photo = color
    ? product.images.find(item => item.color === color)
    : product.images[0];

  function showIllustration() {
    let type = product.category === 'hoodie' ? 'hoodie' : 'tee';
    if (product.id === 'tee-02') type = 'striped';
    image.classList.add('is-illustration');
    image.alt = 'Hình minh họa cho ' + product.name;
    image.src = 'assets/images/home/' + type + '-front.svg';
  }

  if (photo?.src) {
    image.addEventListener('error', showIllustration, { once: true });
    image.alt = photo.alt;
    image.src = photo.src;
  } else {
    showIllustration();
  }

  return image;
}

export function createProductCard(product, { headingTag = 'h2', showStock = true } = {}) {
  const item = document.createElement('li');
  const link = document.createElement('a');
  link.className = 'product-card';
  link.href = `product.html?id=${encodeURIComponent(product.id)}`;

  const title = document.createElement(headingTag);
  title.textContent = product.name;

  const price = document.createElement('p');
  price.className = 'product-price';
  price.textContent = formatProductPrice(product.price);

  link.append(createProductImage(product), title, price);

  if (showStock) {
    let stock = 0;
    for (const variant of product.variants) {
      stock += variant.stock;
    }

    const availability = document.createElement('p');
    availability.className = 'catalog-stock';
    availability.textContent = stock > 0 ? `Còn ${stock} áo` : 'Hết hàng';
    link.append(availability);
  }

  item.append(link);
  return item;
}
