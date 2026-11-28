const { sql } = require('../lib/util');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  const b = req.body || {};
  const t = (v, n) => String(v || '').trim().slice(0, n);
  const name = t(b.name, 200), email = t(b.email, 200), phone = t(b.phone, 50);
  const country = ['Romania','Portugal','Others'].includes(b.country) ? b.country : null;
  const pay = ['Advance payment', 'Full payment'].includes(b.payment_option) ? b.payment_option : null;
  if (b.hp || !name || !/^\S+@\S+\.\S+$/.test(email) || phone.length < 7 || !pay || !country)
    return res.status(400).json({ error: 'Invalid data' });
  const co = country === 'Others' ? (t(b.country_other, 100) || null) : null;
  const rn = t(b.reference_name, 200) || null, rc = t(b.reference_contact, 200) || null;
  try {
    const r = await sql`insert into applicants (name,email,phone,payment_option,reference_name,reference_contact,country,country_other)
      values (${name},${email},${phone},${pay},${rn},${rc},${country},${co}) returning id`;
    res.json({ id: r[0].id });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Server error' }); }
};
