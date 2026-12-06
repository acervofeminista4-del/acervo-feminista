import { createAuthClient } from '@neon/auth';

const auth = createAuthClient(location.origin + '/api/auth');
const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const resetToken = params.get('token');

const ERRORS = {
  'invalid origin': 'Este domínio ainda não foi autorizado no Neon Auth. Autorize https://acervofeminista.org e https://www.acervofeminista.org na branch usada pelo site.',
  'invalid redirecturl': 'O endereço de recuperação precisa ser autorizado nos domínios confiáveis do Neon Auth.',
  'invalid email or password': 'Senha atual incorreta.',
  'invalid password': 'Senha atual incorreta.',
  'password too short': 'A nova senha precisa ter pelo menos 10 caracteres.',
  'invalid token': 'Link inválido ou expirado. Peça um novo link abaixo.',
  'too many requests': 'Muitas tentativas. Aguarde alguns minutos e tente de novo.',
  'failed to fetch': 'Sem conexão com o servidor. Verifique sua internet.',
};
const translateError = (msg) =>
  Object.entries(ERRORS).find(([k]) => String(msg).toLowerCase().includes(k))?.[1] || msg || 'Algo deu errado. Tente novamente.';

function show(text, kind = 'ok') {
  const el = $('status');
  el.textContent = text;
  el.className = 'status ' + kind;
  el.hidden = false;
  el.focus();
}

function showSection(id) {
  for (const s of ['loading', 'change', 'reset', 'request']) $(s).hidden = s !== id;
}

function checkMatch(a, b) {
  if ($(a).value.length < 10) throw new Error('A nova senha precisa ter pelo menos 10 caracteres.');
  if ($(a).value !== $(b).value) throw new Error('As duas senhas não são iguais.');
}

async function withButton(form, fn) {
  const btn = form.querySelector('button[type=submit]');
  btn.disabled = true;
  try { await fn(); } catch (err) { show(translateError(err.message), 'error'); } finally { btn.disabled = false; }
}

$('change-form').addEventListener('submit', (e) => {
  e.preventDefault();
  withButton(e.target, async () => {
    checkMatch('change-new', 'change-confirm');
    const r = await auth.changePassword({
      currentPassword: $('change-current').value,
      newPassword: $('change-new').value,
      revokeOtherSessions: $('change-revoke').checked,
    });
    if (r.error) throw new Error(r.error.message);
    e.target.reset();
    show('Senha alterada com sucesso.', 'ok');
  });
});

$('reset-form').addEventListener('submit', (e) => {
  e.preventDefault();
  withButton(e.target, async () => {
    checkMatch('reset-new', 'reset-confirm');
    const r = await auth.resetPassword({ newPassword: $('reset-new').value, token: resetToken });
    if (r.error) throw new Error(r.error.message);
    history.replaceState(null, '', '/senha.html');
    showSection('request');
    e.target.reset();
    show('Nova senha definida. Você já pode entrar com ela.', 'ok');
  });
});

$('request-form').addEventListener('submit', (e) => {
  e.preventDefault();
  withButton(e.target, async () => {
    const r = await auth.requestPasswordReset({
      email: $('request-email').value.trim(),
      redirectTo: 'https://acervofeminista.org/senha.html',
    });
    if (r.error) throw new Error(r.error.message);
    show('Se este e-mail estiver cadastrado, você vai receber um link seguro para criar uma nova senha. Confira também a caixa de spam.', 'ok');
  });
});

$('signout').addEventListener('click', async () => {
  await auth.signOut();
  location.reload();
});

(async () => {
  if (resetToken) return showSection('reset');
  try {
    const s = await auth.getSession();
    const user = s.data?.user;
    if (user) {
      $('signed-email').textContent = user.email;
      return showSection('change');
    }
  } catch {}
  showSection('request');
})();
