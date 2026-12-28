import { donationSettings } from '../lib/initiatives.js';
const $ = id => document.getElementById(id);
try {
  const res = await fetch('/api/initiatives?kind=settings');
  if (!res.ok) throw new Error('Não foi possível consultar os canais de doação. Tente novamente mais tarde.');
  const settings = donationSettings((await res.json()).donations);
  $('donation-status').textContent = settings.pix || settings.paymentUrl ? 'Escolha como contribuir:' : 'Os canais de doação estão sendo preparados. Nenhum pagamento está disponível por enquanto.';
  $('donation-options').hidden = !(settings.pix || settings.paymentUrl);
  if (settings.pix) {
    $('pix-card').hidden = false; $('pix-recipient').textContent = settings.recipient; $('public-pix').value = settings.pix;
    $('copy-pix').onclick = async () => {
      try { await navigator.clipboard.writeText(settings.pix); $('donation-status').textContent = 'Chave Pix copiada. Confira o beneficiário no aplicativo do banco.'; }
      catch { $('public-pix').focus(); $('public-pix').select(); $('donation-status').textContent = 'Selecione e copie a chave Pix no campo acima.'; }
    };
  }
  if (settings.paymentUrl) {
    $('payment-card').hidden = false; $('payment-recipient').textContent = settings.recipient; $('payment-link').href = settings.paymentUrl;
  }
} catch (e) { $('donation-status').textContent = e.message; }
