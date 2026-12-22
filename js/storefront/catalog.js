import { loadCatalog } from '../shared/store.js';
import { createProductCard, updateCartCount } from '../shared/ui.js';

const pageSize = 6;
const form = document.querySelector('#catalog-form');
const filters = document.querySelector('#catalog-filters');
const query = document.querySelector('#catalog-query');
const category = document.querySelector('#catalog-category');
const minPrice = document.querySelector('#catalog-min');
const maxPrice = document.querySelector('#catalog-max');
const priceError = document.querySelector('#catalog-price-error');
const sort = document.querySelector('#catalog-sort');
const apply = document.querySelector('#catalog-apply');
const clear = document.querySelector('#catalog-clear');
const notice = document.querySelector('.catalog-notice');
const status = document.querySelector('#catalog-status');
const retry = document.querySelector('#catalog-retry');
const resultCount = document.querySelector('#catalog-result-count');
const productGrid = document.querySelector('#catalog-products');
const pagination = document.querySelector('#catalog-pagination');
const narrowScreen = window.matchMedia('(max-width: 56rem)');

const compareProducts = {
  'price-asc': (first, second) => first.price - second.price,
  'price-desc': (first, second) => second.price - first.price,
  popular: (first, second) => second.popularity - first.popularity
};

let activeProducts = [];
let currentPage = 1;
let criteria = { query: '', category: '', min: 0, max: Infinity, sort: '' };

function normalizeName(value) {
  return value.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
}

function setPriceError(message) {
  priceError.textContent = message;
  priceError.hidden = message === '';

  if (message) {
    maxPrice.setAttribute('aria-invalid', 'true');
  } else {
    maxPrice.removeAttribute('aria-invalid');
  }
}

function updateCategoryUrl() {
  const url = new URL(window.location.href);

  if (criteria.category) {
    url.searchParams.set('category', criteria.category);
  } else {
    url.searchParams.delete('category');
  }

  history.replaceState(null, '', url);
}

function applyFilters() {
  const min = minPrice.value === '' ? 0 : minPrice.valueAsNumber;
  const max = maxPrice.value === '' ? Infinity : maxPrice.valueAsNumber;

  if (min > max) {
    setPriceError('Giá đến phải lớn hơn hoặc bằng giá từ.');
    filters.open = true;
    maxPrice.focus();
    return false;
  }

  setPriceError('');
  criteria = {
    query: normalizeName(query.value),
    category: category.value,
    min,
    max,
    sort: sort.value
  };
  currentPage = 1;
  updateCategoryUrl();
  renderProducts();
  return true;
}

function createPageButton(text, targetPage, { label = text, disabled = false, current = false } = {}) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = text;
  button.setAttribute('aria-label', label);
  button.disabled = disabled;

  if (current) {
    button.setAttribute('aria-current', 'page');
  }

  button.addEventListener('click', () => {
    currentPage = targetPage;
    renderProducts();
    resultCount.focus();
  });

  return button;
}

function renderPagination(pageCount) {
  pagination.replaceChildren();

  if (pageCount <= 1) {
    return;
  }

  pagination.append(createPageButton('‹ Trước', currentPage - 1, {
    label: 'Trang trước',
    disabled: currentPage === 1
  }));

  for (let page = 1; page <= pageCount; page += 1) {
    pagination.append(createPageButton(String(page), page, {
      label: `Trang ${page}`,
      current: page === currentPage
    }));
  }

  pagination.append(createPageButton('Sau ›', currentPage + 1, {
    label: 'Trang sau',
    disabled: currentPage === pageCount
  }));
}

function renderProducts() {
  const matches = activeProducts.filter(product =>
    normalizeName(product.name).includes(criteria.query) &&
    (criteria.category === '' || product.category === criteria.category) &&
    product.price >= criteria.min &&
    product.price <= criteria.max
  );

  const compare = compareProducts[criteria.sort];
  if (compare) {
    matches.sort(compare);
  }

  const pageCount = Math.ceil(matches.length / pageSize);
  currentPage = Math.min(currentPage, Math.max(1, pageCount));
  const start = (currentPage - 1) * pageSize;
  const visibleProducts = matches.slice(start, start + pageSize);

  productGrid.replaceChildren(...visibleProducts.map(product => createProductCard(product)));
  resultCount.textContent = `${matches.length} sản phẩm`;

  const noResults = matches.length === 0;
  notice.hidden = !noResults;
  status.textContent = noResults ? 'Không có kết quả. Thử tên khác hoặc xóa bộ lọc.' : '';
  renderPagination(pageCount);
}

function syncFilterPanel() {
  filters.open = !narrowScreen.matches;
}

async function initializeCatalog() {
  notice.hidden = false;
  retry.hidden = true;
  status.textContent = 'Đang tải sản phẩm…';

  try {
    const data = await loadCatalog();
    activeProducts = data.products.filter(product => product.status === 'active');

    category.replaceChildren(category.options[0]);
    for (const entry of data.categories) {
      category.append(new Option(entry.name, entry.id));
    }
    const requestedCategory = new URLSearchParams(window.location.search).get('category');
    if (data.categories.some(entry => entry.id === requestedCategory)) {
      category.value = requestedCategory;
      criteria.category = requestedCategory;
    }

    renderProducts();
    for (const control of form.querySelectorAll('button[type="submit"], #catalog-sort, #catalog-clear')) {
      control.disabled = false;
    }
  } catch (error) {
    status.textContent = 'Không tải được dữ liệu sản phẩm.';
    retry.hidden = false;
    console.error(error);
  }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (applyFilters() && event.submitter === apply && narrowScreen.matches) {
    filters.open = false;
    resultCount.focus();
  }
});

sort.addEventListener('change', () => {
  criteria.sort = sort.value;
  currentPage = 1;
  renderProducts();
});

clear.addEventListener('click', () => {
  form.reset();
  applyFilters();
});

minPrice.addEventListener('input', () => setPriceError(''));
maxPrice.addEventListener('input', () => setPriceError(''));
narrowScreen.addEventListener('change', syncFilterPanel);
retry.addEventListener('click', initializeCatalog);
syncFilterPanel();
updateCartCount();
initializeCatalog();
