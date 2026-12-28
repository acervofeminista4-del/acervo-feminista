import { randomUUID, createHash } from 'node:crypto';
import { sql, requireUser, requireAdmin } from '../lib/auth.js';
import { donationSettings, folderName, tribuneSubmission, publicTribune, visibleThread } from '../lib/initiatives.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const kind = req.query?.kind || 'settings';
    if (req.method === 'GET') {
      if (kind === 'settings') {
        const rows = await sql`SELECT entry_key,title,metadata FROM public.content_entries WHERE metadata->>'type' IN ('donation-settings','library-folder') ORDER BY title`;
        return res.status(200).json({ donations: donationSettings(rows.find(r => r.metadata.type === 'donation-settings')?.metadata), folders: rows.filter(r => r.metadata.type === 'library-folder').map(r => ({ id: r.entry_key, name: r.title })) });
      }
      if (kind === 'moderation') {
        if (!await requireAdmin(req)) return res.status(403).json({ error: 'Moderação restrita à administradora.' });
        const offset = Math.max(0, Math.min(100000, Number.parseInt(req.query.offset, 10) || 0));
        const rows = await sql`SELECT entry_key,title,body,metadata,updated_at FROM public.content_entries WHERE metadata->>'type'='tribune' ORDER BY CASE WHEN metadata->>'status'='pending' THEN 0 ELSE 1 END, updated_at DESC LIMIT 50 OFFSET ${offset}`;
        return res.status(200).json({ items: rows.map(r => ({ ...publicTribune(r), status: r.metadata.status })), nextOffset: rows.length === 50 ? offset + 50 : null });
      }
      if (kind === 'tribunes') {
        if (req.query.id) {
          const rows = await sql`SELECT entry_key,title,metadata,updated_at FROM public.content_entries WHERE metadata->>'type'='tribune' AND (entry_key=${String(req.query.id)} OR metadata->>'threadId'=${String(req.query.id)}) ORDER BY updated_at`;
          const visible = visibleThread(rows, String(req.query.id)).sort((a, b) => a.id === req.query.id ? -1 : b.id === req.query.id ? 1 : new Date(a.updatedAt) - new Date(b.updatedAt));
          if (!visible.length) return res.status(404).json({ error: 'Tribuna não encontrada.' });
          const offset = Math.max(0, Number.parseInt(req.query.offset, 10) || 0);
          const keys = visible.slice(offset, offset + 50).map(r => r.id);
          const texts = keys.length ? await sql`SELECT entry_key,title,body,metadata,updated_at FROM public.content_entries WHERE entry_key=ANY(${keys}::text[]) AND metadata->>'type'='tribune' AND metadata->>'status'='approved'` : [];
          return res.status(200).json({ items: texts.map(publicTribune), nextOffset: offset + 50 < visible.length ? offset + 50 : null });
        }
        const offset = Math.max(0, Math.min(100000, Number.parseInt(req.query.offset, 10) || 0));
        const rows = await sql`SELECT entry_key,title,left(body,300) AS body,metadata,updated_at FROM public.content_entries WHERE metadata->>'type'='tribune' AND metadata->>'status'='approved' AND COALESCE(metadata->>'parentId','')='' ORDER BY updated_at DESC LIMIT 50 OFFSET ${offset}`;
        return res.status(200).json({ items: rows.map(publicTribune), nextOffset: rows.length === 50 ? offset + 50 : null });
      }
      return res.status(400).json({ error: 'Consulta inválida.' });
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido.' });
    const b = req.body || {};
    if (['saveDonations', 'createFolder', 'moderateTribune'].includes(b.action)) {
      if (!await requireAdmin(req)) return res.status(403).json({ error: 'Acesso administrativo obrigatório.' });
      if (b.action === 'saveDonations') {
        let settings;
        try { settings = donationSettings(b); } catch (e) { return res.status(400).json({ error: e.message }); }
        const metadata = JSON.stringify({ type: 'donation-settings', ...settings });
        await sql`INSERT INTO public.content_entries(entry_key,title,body,section,metadata,updated_at) VALUES('settings-donations','Doações','','Apoie',${metadata}::jsonb,now()) ON CONFLICT(entry_key) DO UPDATE SET metadata=EXCLUDED.metadata,updated_at=now()`;
      }
      if (b.action === 'createFolder') {
        let name;
        try { name = folderName(b.name); } catch (e) { return res.status(400).json({ error: e.message }); }
        const key = 'folder-' + createHash('sha256').update(name.normalize('NFC').toLocaleLowerCase('pt-BR')).digest('hex');
        await sql`INSERT INTO public.content_entries(entry_key,title,body,section,metadata,updated_at) VALUES(${key},${name},'','Biblioteca','{"type":"library-folder"}'::jsonb,now()) ON CONFLICT(entry_key) DO NOTHING`;
      }
      if (b.action === 'moderateTribune') {
        if (!['approved', 'rejected'].includes(b.status)) return res.status(400).json({ error: 'Decisão inválida.' });
        const rows = await sql`UPDATE public.content_entries SET metadata=jsonb_set(metadata,'{status}',${JSON.stringify(b.status)}::jsonb),updated_at=now() WHERE entry_key=${String(b.id || '')} AND metadata->>'type'='tribune' RETURNING entry_key`;
        if (!rows.length) return res.status(404).json({ error: 'Texto não encontrado.' });
      }
      return res.status(200).json({ ok: true });
    }
    if (b.action !== 'submitTribune') return res.status(400).json({ error: 'Ação inválida.' });
    const user = await requireUser(req);
    if (!user) return res.status(401).json({ error: 'Entre na sua conta para enviar um texto.' });
    let submission;
    try { submission = tribuneSubmission(b); } catch (e) { return res.status(400).json({ error: e.message }); }
    let threadId = '';
    if (submission.parentId) {
      const parents = await sql`SELECT entry_key,metadata FROM public.content_entries WHERE entry_key=${submission.parentId} AND metadata->>'type'='tribune' AND metadata->>'status'='approved'`;
      if (!parents.length) return res.status(400).json({ error: 'O texto respondido não está disponível.' });
      threadId = parents[0].metadata.threadId || parents[0].entry_key;
      const thread = await sql`SELECT entry_key,title,metadata,updated_at FROM public.content_entries WHERE metadata->>'type'='tribune' AND (entry_key=${threadId} OR metadata->>'threadId'=${threadId})`;
      if (!visibleThread(thread, threadId).some(r => r.id === submission.parentId)) return res.status(400).json({ error: 'O texto respondido não está disponível.' });
    }
    const id = 'tribune-' + randomUUID();
    const metadata = JSON.stringify({ type: 'tribune', status: 'pending', authorId: user.id, authorName: submission.authorName, parentId: submission.parentId, threadId: threadId || id });
    // A transaction serializes the per-author rate limit, including simultaneous submissions.
    const [, rows] = await sql.transaction([
      sql`SELECT pg_advisory_xact_lock(hashtext(${'tribunes:' + user.id}))`,
      sql`INSERT INTO public.content_entries(entry_key,title,body,section,metadata,updated_at) SELECT ${id},${submission.title},${submission.body},'Tribunas de Debates',${metadata}::jsonb,now() WHERE (SELECT count(*) FROM public.content_entries WHERE metadata->>'type'='tribune' AND metadata->>'authorId'=${user.id} AND updated_at>now()-interval '1 minute')<3 RETURNING entry_key`,
    ]);
    if (!rows.length) return res.status(429).json({ error: 'Aguarde um minuto antes de enviar novamente.' });
    return res.status(201).json({ ok: true, id, message: 'Texto enviado. Ele só ficará público após aprovação administrativa.' });
  } catch (e) {
    console.error('initiatives_failed', e?.code || 'unknown');
    return res.status(500).json({ error: 'Serviço indisponível no momento. Tente novamente mais tarde.' });
  }
}
