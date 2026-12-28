// Values entered here are public donation destinations, never payment API credentials.
export function donationSettings(input = {}) {
  const pix = String(input.pix || '').trim();
  const recipient = String(input.recipient || '').trim();
  const paymentUrl = String(input.paymentUrl || '').trim();
  if (pix.length > 160 || recipient.length > 160 || paymentUrl.length > 1000) throw new Error('Dados de doação longos demais.');
  if (paymentUrl) {
    let url;
    try { url = new URL(paymentUrl); } catch { throw new Error('Informe um link de pagamento HTTPS válido.'); }
    if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Use um link público HTTPS, sem credenciais.');
  }
  if ((pix || paymentUrl) && !recipient) throw new Error('Informe o nome de quem receberá as doações.');
  return { pix, recipient, paymentUrl };
}

export function folderName(value) {
  const name = String(value || '').trim().replace(/\s+/g, ' ');
  if (!name || name.length > 100) throw new Error('Informe um nome de pasta com até 100 caracteres.');
  return name;
}

export function tribuneSubmission(input = {}) {
  const title = String(input.title || '').trim();
  const body = String(input.body || '').trim();
  const authorName = String(input.authorName || '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim();
  const parentId = String(input.parentId || '').trim();
  if (!title || title.length > 180 || !body || body.length > 30000 || !authorName || authorName.length > 80) throw new Error('Informe título (até 180), autoria (até 80) e texto (até 30.000 caracteres).');
  if (parentId && !/^tribune-[a-f0-9-]{36}$/.test(parentId)) throw new Error('Texto original inválido.');
  return { title, body, authorName, parentId };
}

export function publicTribune(row) {
  return { id: row.entry_key, title: row.title, body: row.body, author: row.metadata.authorName, parentId: row.metadata.parentId || '', threadId: row.metadata.threadId || row.entry_key, updatedAt: row.updated_at };
}

// Replies to a withdrawn/rejected text are not visible, even if previously approved.
export function visibleThread(rows, rootId) {
  const visible = new Set();
  let changed = true;
  while (changed) {
    changed = false;
    for (const row of rows) {
      if (row.metadata.status !== 'approved' || visible.has(row.entry_key)) continue;
      if ((row.entry_key === rootId && !row.metadata.parentId) || visible.has(row.metadata.parentId)) {
        visible.add(row.entry_key); changed = true;
      }
    }
  }
  return rows.filter(row => visible.has(row.entry_key)).map(publicTribune);
}
