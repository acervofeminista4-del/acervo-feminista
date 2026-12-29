import { createAuthClient } from '@neon/auth';
const auth = createAuthClient(location.origin + '/api/auth');
const $ = id => document.getElementById(id);
const text = (tag, content, className = '') => { const el = document.createElement(tag); el.textContent = content; el.className = className; return el; };
let parentId = '', nextOffset = null, signedIn = false;
async function request(url, options = {}) {
  const res = await fetch(url, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error || 'Não foi possível carregar os debates. Tente novamente.');
    error.status = res.status;
    throw error;
  }
  return data;
}
function sessionState(user) {
  signedIn = !!user;
  $('tribune-login').hidden = signedIn; $('tribune-logout').hidden = !signedIn; $('tribune-send').disabled = !signedIn;
  $('account-state').textContent = signedIn ? 'Você está conectada/o. A assinatura abaixo será pública.' : 'A leitura é pública. Para enviar textos ou réplicas, entre na sua conta.';
}
function reply(item) {
  parentId = item.id;
  $('reply-context').textContent = 'Réplica a: ' + item.title;
  $('cancel-reply').hidden = false;
  $('tribune-form').scrollIntoView({ behavior: 'smooth' }); $('tribune-title').focus();
}
function cancelReply() { parentId = ''; $('reply-context').textContent = 'Novo texto independente.'; $('cancel-reply').hidden = true; }
$('cancel-reply').onclick = cancelReply;
$('new-tribune').onclick = cancelReply;
$('tribune-login').addEventListener('submit', async e => {
  e.preventDefault(); const button = e.submitter; button.disabled = true;
  try {
    const r = await auth.signIn.email({ email: $('tribune-email').value.trim(), password: $('tribune-password').value });
    if (r.error) throw new Error('Não foi possível entrar. Confira seu e-mail, senha e confirmação de cadastro.');
    $('tribune-password').value = ''; sessionState(r.data?.user || (await auth.getSession()).data?.user);
  } catch (error) { $('account-state').textContent = error.message; }
  finally { button.disabled = false; }
});
$('tribune-logout').onclick = async () => {
  try { const r = await auth.signOut(); if (r.error) throw new Error('Não foi possível sair. Tente novamente.'); sessionState(null); }
  catch (e) { $('account-state').textContent = e.message; }
};
$('tribune-form').addEventListener('submit', async e => {
  e.preventDefault(); if (!signedIn) return;
  $('tribune-send').disabled = true;
  try {
    const r = await auth.token(); const token = r.data?.token || r.data?.session?.token;
    if (r.error || !token) { sessionState(null); throw new Error('Sessão expirada. Entre novamente; seu rascunho foi mantido nesta página.'); }
    const result = await request('/api/initiatives', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify({ action: 'submitTribune', parentId, title: $('tribune-title').value, authorName: $('tribune-author').value, body: $('tribune-body').value }) });
    $('submission-status').textContent = result.message;
    $('tribune-form').reset(); cancelReply();
  } catch (error) {
    if (error.status === 401) {
      sessionState(null);
      $('submission-status').textContent = 'Sessão expirada. Entre novamente; seu rascunho foi mantido nesta página.';
    } else $('submission-status').textContent = error.message;
  }
  finally { $('tribune-send').disabled = !signedIn; }
});
async function list(append = false) {
  const data = await request('/api/initiatives?kind=tribunes&offset=' + (append ? nextOffset : 0));
  if (!append) $('tribune-list').replaceChildren();
  for (const item of data.items) {
    const article = document.createElement('article'); article.className = 'card';
    const heading = document.createElement('h2'); const a = text('a', item.title); a.href = '?texto=' + encodeURIComponent(item.id); heading.append(a);
    article.append(heading, text('p', item.author, 'meta'), text('p', item.body + (item.body.length === 300 ? '…' : '')));
    $('tribune-list').append(article);
  }
  nextOffset = data.nextOffset; $('tribune-more').hidden = nextOffset == null;
  $('tribune-status').textContent = !append && !data.items.length ? 'Nenhum texto publicado ainda. Envie a primeira contribuição para aprovação.' : '';
}
let threadOffset = null;
const threadTitles = new Map();
async function thread(id, append = false) {
  const data = await request('/api/initiatives?kind=tribunes&id=' + encodeURIComponent(id) + '&offset=' + (append ? threadOffset : 0));
  $('debate').hidden = false;
  // Root first; replies can be approved in a different order from submission.
  data.items.sort((a, b) => a.id === id ? -1 : b.id === id ? 1 : new Date(a.updatedAt) - new Date(b.updatedAt));
  data.items.forEach(x => threadTitles.set(x.id, x.title));
  threadOffset = data.nextOffset; $('debate-more').hidden = threadOffset == null;
  for (const item of data.items) {
    const article = document.createElement('article'); article.className = 'tribune-text'; article.id = item.id;
    article.append(text('h2', item.title), text('p', item.author + ' · ' + new Date(item.updatedAt).toLocaleDateString('pt-BR'), 'meta'));
    if (item.parentId) { const original = text('a', 'Em resposta a: ' + (threadTitles.get(item.parentId) || 'texto anterior')); original.href = '#' + item.parentId; article.append(original); }
    article.append(text('p', item.body, 'text-body'));
    const button = text('button', 'Responder / rebater este texto'); button.type = 'button'; button.onclick = () => reply(item); article.append(button); $('debate-texts').append(article);
  }
}
function paginate(buttonId, load) {
  const button = $(buttonId);
  button.onclick = async () => {
    if (button.disabled) return;
    button.disabled = true;
    try { await load(); $('tribune-status').textContent = ''; }
    catch (e) { $('tribune-status').textContent = e.message; }
    finally { button.disabled = false; }
  };
}
paginate('tribune-more', () => list(true));
auth.getSession().then(r => sessionState(r.data?.user)).catch(() => sessionState(null));
const id = new URLSearchParams(location.search).get('texto');
paginate('debate-more', () => thread(id, true));
(id ? thread(id) : list()).catch(e => { $('tribune-status').textContent = e.message; });
