const products = [
  {
    id: 1,
    name: 'Ноутбук',
    price: 32000,
    category: 'Комп’ютери',
    image: 'https://placehold.co/600x400?text=Laptop',
    sales: { week: 18 },
  },
  {
    id: 2,
    name: 'Навушники',
    price: 2500,
    category: 'Аудіо',
    image: 'https://placehold.co/600x400?text=Headphones',
    sales: { week: 26 },
  },
  {
    id: 3,
    name: 'Миша',
    price: 1200,
    category: 'Аксесуари',
    image: 'https://placehold.co/600x400?text=Mouse',
    sales: { week: 20 },
  },
  {
    id: 4,
    name: 'Клавіатура',
    price: 2800,
    category: 'Аксесуари',
    image: 'https://placehold.co/600x400?text=Keyboard',
    sales: { week: 12 },
  },
];

const sales = {
  week: [
    { label: 'Пн', value: 12 },
    { label: 'Вт', value: 19 },
    { label: 'Ср', value: 8 },
    { label: 'Чт', value: 15 },
    { label: 'Пт', value: 22 },
  ],
  month: [
    { label: '1 тиждень', value: 74 },
    { label: '2 тиждень', value: 91 },
    { label: '3 тиждень', value: 83 },
    { label: '4 тиждень', value: 108 },
  ],
};

const modalTitle = document.querySelector('.js-modal-title');
const modalPrice = document.querySelector('.js-modal-price');
const modalImage = document.querySelector('.js-modal-image');
const modalSales = document.querySelector('.js-modal-sales');
const modalClose = document.querySelector('.js-modal-close');

const refs = {
  list: document.querySelector('.js-products'),
  form: document.querySelector('.js-search-form'),
  notFound: document.querySelector('.not-found'),
  modal: document.querySelector('.js-modal'),
};

// Створення списку продуктів
function renderProducts(array) {
  if (array.length === 0) {
    refs.notFound.classList.add('show');
    refs.list.innerHTML = '';
  } else {
    refs.list.innerHTML = array
      .map(
        ({ image, name, category, price, id }) => `<li class="product">
        <img src="${image}" alt="${name}" />
        <h2>${name}</h2>
        <p>${category}</p>
        <p>${price} грн</p>
        <button class="js-details" type="button" data-id="${id}">
          Детальніше
        </button>
      </li>`
      )
      .join('');
  }
}

// Реалізація пошуку по ключовому слову
refs.form.addEventListener('submit', e => {
  e.preventDefault();
  const inputValueNormalized = e.currentTarget.elements.query.value
    .trim()
    .toLowerCase();
  if (inputValueNormalized.length === 0) {
    return;
  }
  const filteredProducts = products.filter(({ name }) =>
    name.toLowerCase().includes(inputValueNormalized)
  );
  if (filteredProducts.length > 0) {
    refs.notFound.classList.remove('show');
  }
  renderProducts(filteredProducts);
  e.currentTarget.reset();
});

// Відкриття модального вікна по кліку на кнопку картки продукта
refs.list.addEventListener('click', e => {
  if (e.target.nodeName !== 'BUTTON') {
    return;
  }
  const product = products.find(({ id }) => id === Number(e.target.dataset.id));
  if (product !== null) {
    openModal(product);
  } else {
    alert('Oops... Щось пішло не так. Спробуйте ще раз');
  }
});

function openModal({ image, name, price, sales: { week } }) {
  refs.modal.classList.add('is-open');
  modalClose.addEventListener('click', closeModal);
  refs.modal.addEventListener('click', backdropClickFunction);
  document.addEventListener('keydown', escapePressFunction);
  document.body.style.overflow = 'hidden';
  modalImage.src = image;
  modalImage.alt = name;
  modalTitle.textContent = name;
  modalPrice.textContent = price;
  modalSales.textContent = week;
}

// Закриття модального вікна
function closeModal() {
  refs.modal.classList.remove('is-open');
  modalClose.removeEventListener('click', closeModal);
  refs.modal.removeEventListener('click', backdropClickFunction);
  document.removeEventListener('keydown', escapePressFunction);
  document.body.style.overflow = '';
}

function backdropClickFunction(e) {
  if (e.target === e.currentTarget) {
    closeModal();
  }
}

function escapePressFunction(e) {
  if (e.key === 'Escape') {
    closeModal();
  }
}

// Відмалювати графік продажів
const chartCanvas = document.querySelector('#sales-chart');
const periods = document.querySelector('.js-periods');
const chartSummary = document.querySelector('.js-chart-summary');

function getChartData(period) {
  const periodSales = sales[period];
  const labels = periodSales.map(({ label }) => label);
  const values = periodSales.map(({ value }) => value);
  return { labels, values };
}

const initialChartData = getChartData('week');

const salesChart = new Chart(chartCanvas, {
  type: 'bar',
  data: {
    labels: initialChartData.labels,
    datasets: [
      {
        label: 'Кількість продажів',
        data: initialChartData.values,
        backgroundColor: '#4f46e5',
      },
    ],
  },
  options: {
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  },
});

function updateChartSummary(period) {
  const periodSales = sales[period];
  const totalSales = periodSales.reduce((acc, { value }) => acc + value, 0);
  return `Продажів за період: ${totalSales}`;
}

chartSummary.textContent = updateChartSummary('week');

periods.addEventListener('click', e => {
  const button = e.target.closest('button[data-period]');
  if (!button) {
    return;
  }
  const period = button.dataset.period;
  chartSummary.textContent = updateChartSummary(period);
  const chartData = getChartData(period);
  salesChart.data.labels = chartData.labels;
  salesChart.data.datasets[0].data = chartData.values;
  salesChart.update();
  const activeButton = periods.querySelector('.is-active');
  activeButton.classList.remove('is-active');
  button.classList.add('is-active');
});
