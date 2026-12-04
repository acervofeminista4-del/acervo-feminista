const normalize = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function attachListSearch(listId, { label, itemSelector = ':scope > *' } = {}) {
  const list = document.getElementById(listId);
  if (!list || list.dataset.searchAttached) return;
  list.dataset.searchAttached = '1';

  const wrap = document.createElement('div');
  wrap.className = 'list-search';
  const input = document.createElement('input');
  input.type = 'search';
  input.id = listId + '-search';
  input.placeholder = label || 'Buscar na lista…';
  input.setAttribute('aria-label', label || 'Buscar na lista');
  input.autocomplete = 'off';
  const status = document.createElement('p');
  status.className = 'muted list-search-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  wrap.append(input, status);
  list.before(wrap);

  const apply = () => {
    const terms = normalize(input.value).split(/\s+/).filter(Boolean);
    const items = [...list.querySelectorAll(itemSelector)].filter((el) => !el.matches('p.muted'));
    let shown = 0;
    items.forEach((el) => {
      const text = normalize(el.textContent);
      const match = terms.every((t) => text.includes(t));
      el.style.display = match ? '' : 'none';
      if (match) shown++;
    });
    if (!terms.length) status.textContent = items.length ? items.length + (items.length === 1 ? ' item' : ' itens') : '';
    else status.textContent = shown ? shown + ' de ' + items.length + (items.length === 1 ? ' item' : ' itens') : 'Nenhum resultado para "' + input.value.trim() + '".';
  };

  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    queueMicrotask(() => { queued = false; apply(); });
  }).observe(list, { childList: true });
  input.addEventListener('input', apply);
  input.addEventListener('keydown', (e) => { if (e.key === 'Escape' && input.value) { input.value = ''; apply(); } });
  apply();
}
