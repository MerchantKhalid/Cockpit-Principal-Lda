const { sql, isAdmin } = require('../../lib/util');
module.exports = async (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: 'Unauthorized' });
  if (req.method !== 'POST') return res.status(405).end();
  const b = req.body || {};
  const s = (v, n = 500) => { v = String(v == null ? '' : v).trim().slice(0, n); return v || null; };
  const num = v => (v === '' || v == null || isNaN(+v)) ? null : +v;
  const name = s(b.name, 200); if (!name) return res.status(400).json({ error: 'Name required' });
  const id = /^[0-9a-f-]{36}$/.test(b.id || '') ? b.id : null;
  const country = ['Romania','Portugal','Others'].includes(b.country) ? b.country : 'Others';
  const status = ['New', 'Documents received', 'Processing', 'Completed', 'Cancelled'].includes(b.status) ? b.status : 'New';
  try {
    const r = await sql`insert into applicants (id,name,email,phone,payment_option,reference_name,reference_contact,status,total,currency,notes,country,country_other)
      values (coalesce(${id}::uuid, gen_random_uuid()),${name},${s(b.email, 200)},${s(b.phone, 50)},${s(b.payment_option, 50)},${s(b.reference_name, 200)},
              ${s(b.reference_contact, 200)},${status},${num(b.total)}::numeric,${s(b.currency, 10)},${s(b.notes, 4000)},${country},${country === 'Others' ? s(b.country_other, 100) : null})
      on conflict (id) do update set name=excluded.name,email=excluded.email,phone=excluded.phone,payment_option=excluded.payment_option,
        reference_name=excluded.reference_name,reference_contact=excluded.reference_contact,status=excluded.status,total=excluded.total,
        currency=excluded.currency,notes=excluded.notes,country=excluded.country,country_other=excluded.country_other returning id`;
    res.json({ id: r[0].id });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Server error' }); }
};
