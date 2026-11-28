const { sql, isAdmin } = require('../../lib/util');
module.exports = async (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: 'Unauthorized' });
  if (req.method !== 'POST') return res.status(405).end();
  const id = (req.body || {}).id;
  if (!/^[0-9a-f-]{36}$/.test(id || '')) return res.status(400).end();
  await sql`delete from applicants where id=${id}::uuid`;
  res.json({ ok: true });
};
