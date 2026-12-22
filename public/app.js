const list=document.querySelector('#list');
const status=document.querySelector('#status');
const total=document.querySelector('#total');
const pageLabel=document.querySelector('#pageLabel');
const prev=document.querySelector('#prev');
const next=document.querySelector('#next');
const reload=document.querySelector('#reload');
let currentPage=1;
let totalPages=1;
const pageSize = document.querySelector('#page-size');
let appliedSize = Number(pageSize.value);
let loading = false;
function renderOrders(items){
  list.replaceChildren();
  for(const item of items){const card=document.createElement('article');card.className='item';
    const badge=document.createElement('span');badge.className='pill';badge.textContent=item.status;
    const title=document.createElement('h3');title.textContent='#'+item.id+' · '+item.customer;
    const details=document.createElement('p');details.textContent=item.item+' · '+item.date;
    card.append(badge,title,details);list.append(card);
  }
}
function updatePagination() {
  pageLabel.textContent = `Страница ${currentPage} из ${totalPages}`;
  prev.disabled = currentPage <= 1;
  next.disabled = currentPage >= totalPages;
}

async function loadPage(page) {
  if (loading || page < 1) return;
  loading = true;
  status.textContent = 'Загружаем страницу…';
  status.classList.remove('error');
  prev.disabled = next.disabled = reload.disabled = pageSize.disabled = true;
  try {
    const query = new URLSearchParams({ page, limit: pageSize.value });
    const response = await fetch('/api/orders?' + query);
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const data = await response.json();
    if (!Array.isArray(data.items)) throw new Error('Неверный формат списка');
    currentPage = data.page;
    totalPages = Math.max(1, data.totalPages);
    appliedSize = Number(pageSize.value);
    total.textContent = data.total;
    renderOrders(data.items);
    status.textContent = data.items.length
      ? `Получено заказов на странице: ${data.items.length}`
      : 'Заказов нет.';
  } catch (error) {
    status.textContent = 'Ошибка загрузки: ' + error.message;
    status.classList.add('error');
    pageSize.value = String(appliedSize);
  } finally {
    loading = false;
    reload.disabled = pageSize.disabled = false;
    updatePagination();
  }
}

prev.addEventListener('click', () => loadPage(currentPage - 1));
next.addEventListener('click', () => loadPage(currentPage + 1));
reload.addEventListener('click', () => loadPage(currentPage));
pageSize.addEventListener('change', () => loadPage(1));
loadPage(1);
