const { sql, isAdmin } = require('../../lib/util');
module.exports = async (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: 'Unauthorized' });
  const { id, kind } = req.query;
  if (!/^[0-9a-f-]{36}$/.test(id || '') || !['passport', 'photo', 'police'].includes(kind)) return res.status(400).end();
  const r = await sql`select mime, encode(data,'base64') as d from applicant_files where applicant_id=${id}::uuid and kind=${kind}`;
  if (!r.length) return res.status(404).end();
  res.setHeader('Content-Type', r[0].mime);
  res.setHeader('Cache-Control', 'private, no-store');
  res.send(Buffer.from(r[0].d, 'base64'));
};
