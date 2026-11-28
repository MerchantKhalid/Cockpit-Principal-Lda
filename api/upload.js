const { sql, isAdmin, readRaw } = require('../lib/util');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  const { id, kind } = req.query;
  const mime = (req.headers['content-type'] || '').split(';')[0];
  const allowed = { passport: ['application/pdf'], police: ['application/pdf'], photo: ['image/jpeg', 'image/png', 'image/webp'] }[kind];
  if (!allowed || !allowed.includes(mime) || !/^[0-9a-f-]{36}$/.test(id || '')) return res.status(400).json({ error: 'Bad request' });
  let buf;
  try { buf = await readRaw(req, 4 * 1024 * 1024); } catch (e) { return res.status(413).json({ error: 'File is over 4 MB' }); }
  const sig = buf.subarray(0, 4).toString('latin1');
  const good = mime === 'application/pdf' ? sig === '%PDF'
    : mime === 'image/jpeg' ? (buf[0] === 0xFF && buf[1] === 0xD8)
    : mime === 'image/png' ? (buf[0] === 0x89 && sig.slice(1) === 'PNG') : sig === 'RIFF';
  if (!good || buf.length < 100) return res.status(400).json({ error: 'Invalid file' });
  try {
    const admin = isAdmin(req);
    // Public uploads only allowed right after applying (30 min) and only once per file slot.
    const ok = admin
      ? await sql`select 1 from applicants where id=${id}::uuid`
      : await sql`select 1 from applicants a where a.id=${id}::uuid and a.created_at > now() - interval '30 minutes'
          and not exists (select 1 from applicant_files f where f.applicant_id=a.id and f.kind=${kind})`;
    if (!ok.length) return res.status(403).json({ error: 'Not allowed' });
    await sql`insert into applicant_files (applicant_id,kind,mime,data)
      values (${id}::uuid,${kind},${mime},decode(${buf.toString('base64')},'base64'))
      on conflict (applicant_id,kind) do update set mime=excluded.mime, data=excluded.data`;
    res.json({ ok: true });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Server error' }); }
};
module.exports.config = { api: { bodyParser: false } };
