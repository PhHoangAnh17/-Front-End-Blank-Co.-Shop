import { loadCatalog } from '../shared/store.js';
import { createProductCard, updateCartCount } from '../shared/ui.js';

const featuredGrid = document.querySelector('#featured-products');
const featuredStatus = document.querySelector('#featured-status');

const featuredLimit = 3;

function updateCategoryNavigation(categories) {
  const desktop = document.querySelector('.site-nav ul');
  const mobile = document.querySelector('.mobile-menu nav');
  const desktopItems = [];
  const mobileLinks = [];

  for (const category of categories) {
    const link = document.createElement('a');
    link.href = 'catalog.html?category=' + encodeURIComponent(category.id);
    link.textContent = category.name;
    link.dataset.homeCategory = '';
    mobileLinks.push(link.cloneNode(true));

    const item = document.createElement('li');
    item.append(link);
    desktopItems.push(item);
  }

  for (const link of desktop.querySelectorAll('[data-home-category]')) {
    link.parentElement.remove();
  }
  for (const link of mobile.querySelectorAll('[data-home-category]')) {
    link.remove();
  }
  desktop.append(...desktopItems);
  mobile.prepend(...mobileLinks);
}

async function showFeaturedProducts() {
  try {
    const data = await loadCatalog();
    updateCategoryNavigation(data.categories);
    // Thứ tự sản phẩm nổi bật được đặt trong db.json.
    const products = data.products
      .filter(product => product.status === 'active' && product.featured === true)
      .sort((a, b) => (a.featuredOrder ?? Infinity) - (b.featuredOrder ?? Infinity))
      .slice(0, featuredLimit);

    if (products.length === 0) {
      featuredStatus.textContent = 'Chưa có sản phẩm nổi bật.';
      return;
    }

    const cards = products.map(product => createProductCard(product, {
      headingTag: 'h3',
      showStock: false
    }));

    featuredGrid.replaceChildren(...cards);
    featuredStatus.hidden = true;
  } catch (error) {
    featuredStatus.textContent = 'Không tải được sản phẩm nổi bật.';
    console.error(error);
  }
}

updateCartCount();
showFeaturedProducts();
