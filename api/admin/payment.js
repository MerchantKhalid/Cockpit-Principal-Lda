const { sql, isAdmin } = require('../../lib/util');
const KINDS = ['Advance payment', 'Full payment', 'Installment'];
module.exports = async (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: 'Unauthorized' });
  if (req.method !== 'POST') return res.status(405).end();
  const b = req.body || {};
  try {
    let aid = null;
    if (b.action === 'delete') {
      if (!/^[0-9a-f-]{36}$/.test(b.id || '')) return res.status(400).end();
      const r = await sql`delete from payments where id=${b.id}::uuid returning applicant_id`;
      aid = r[0] && r[0].applicant_id;
    } else {
      const amount = +b.amount;
      if (!/^[0-9a-f-]{36}$/.test(b.applicant_id || '') || !(amount > 0)) return res.status(400).json({ error: 'Enter a valid amount' });
      const kind = KINDS.includes(b.kind) ? b.kind : 'Installment';
      const day = /^\d{4}-\d\d-\d\d$/.test(b.paid_on || '') ? b.paid_on : new Date().toISOString().slice(0, 10);
      const note = String(b.note || '').trim().slice(0, 300) || null;
      await sql`insert into payments (applicant_id,amount,kind,paid_on,note) values (${b.applicant_id}::uuid,${amount},${kind},${day}::date,${note})`;
      aid = b.applicant_id;
    }
    if (aid) await sql`update applicants set paid=coalesce((select sum(amount) from payments where applicant_id=${aid}::uuid),0) where id=${aid}::uuid`;
    res.json({ ok: true });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Server error' }); }
};
