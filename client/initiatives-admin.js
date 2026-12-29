export function initInitiativesAdmin({ $, api, message }) {
  const post = data => api('/api/initiatives', { method: 'POST', body: JSON.stringify(data) });
  const report = error => message('panel-message', error.message, 'error');
  let nextOffset = null;
  const text = (tag, value) => { const el = document.createElement(tag); el.textContent = value; return el; };
  async function settings({ loadDonations = true } = {}) {
    const data = await api('/api/initiatives?kind=settings');
    if (loadDonations) {
      $('donation-recipient').value = data.donations.recipient;
      $('donation-pix').value = data.donations.pix;
      $('donation-link').value = data.donations.paymentUrl;
    }
    $('folders-list').replaceChildren();
    $('folder-pick').replaceChildren(new Option('Selecione uma pasta', ''));
    for (const folder of data.folders) {
      $('folders-list').append(text('li', folder.name));
      $('folder-pick').append(new Option(folder.name, folder.name));
    }
  }
  async function moderation(append = false) {
    const data = await api('/api/initiatives?kind=moderation&offset=' + (append ? nextOffset : 0));
    if (!append) $('tribunes-list').replaceChildren();
    if (!append && !data.items.length) $('tribunes-list').append(text('p', 'Nenhum texto recebido ainda.'));
    for (const item of data.items) {
      const card = document.createElement('article'); card.className = 'card';
      card.append(text('h3', item.title), text('p', item.author + ' · ' + ({pending:'Aguardando aprovação',approved:'Publicado',rejected:'Rejeitado'}[item.status] || item.status)));
      if (item.parentId) {
        const parent = text('a', 'Consultar texto original e debate'); parent.href = '/tribunas-de-debates/?texto=' + encodeURIComponent(item.threadId); card.append(parent);
      }
      const details = document.createElement('details'); details.append(text('summary', 'Ler texto completo'));
      const body = text('p', item.body); body.style.whiteSpace = 'pre-wrap'; body.style.overflowWrap = 'anywhere'; details.append(body); card.append(details);
      for (const [status, label] of [['approved', 'Aprovar publicação'], ['rejected', 'Rejeitar / retirar do ar']]) {
        const button = text('button', label); button.type = 'button'; button.className = 'btn ' + (status === 'approved' ? 'pink' : 'light'); button.disabled = item.status === status;
        button.onclick = async () => {
          if (status === 'rejected' && !confirm('Rejeitar este texto? Réplicas a ele também ficarão ocultas.')) return;
          button.disabled = true;
          try { await post({ action: 'moderateTribune', id: item.id, status }); await moderation(); message('panel-message', status === 'approved' ? 'Publicação aprovada.' : 'Texto retirado da área pública.'); }
          catch (e) { report(e); button.disabled = false; }
        };
        card.append(button);
      }
      $('tribunes-list').append(card);
    }
    nextOffset = data.nextOffset; $('tribunes-more').hidden = nextOffset == null;
  }
  $('donations-form').addEventListener('submit', async e => {
    e.preventDefault();
    try { await post({ action: 'saveDonations', pix: $('donation-pix').value, recipient: $('donation-recipient').value, paymentUrl: $('donation-link').value }); message('panel-message', 'Destinos públicos de doação salvos. Confira o beneficiário antes de divulgar.'); }
    catch (e) { report(e); }
  });
  $('folder-form').addEventListener('submit', async e => {
    e.preventDefault();
    try { await post({ action: 'createFolder', name: $('folder-name').value }); $('folder-name').value = ''; await settings({ loadDonations: false }); message('panel-message', 'Pasta disponível. Edite uma obra para incluí-la nessa pasta.'); }
    catch (e) { report(e); }
  });
  $('folder-add-book').onclick = () => {
    const name = $('folder-pick').value;
    if (!name) return;
    const tags = $('lib-tags').value.split('\n').map(x => x.trim()).filter(Boolean);
    $('lib-tags').value = [...new Set([...tags, name])].join('\n');
    message('panel-message', 'Pasta adicionada à obra em edição. Clique em Salvar e publicar para confirmar.');
  };
  $('tribunes-reload').onclick = () => moderation().catch(report);
  $('tribunes-more').onclick = () => moderation(true).catch(report);
  return () => Promise.all([settings(), moderation()]);
}
