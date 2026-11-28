const { makeToken, crypto } = require('../lib/util');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  const pw = String((req.body || {}).password || ''), ex = process.env.ADMIN_PASSWORD || '';
  const h = s => crypto.createHash('sha256').update(s).digest();
  if (!ex || !crypto.timingSafeEqual(h(pw), h(ex))) {
    await new Promise(r => setTimeout(r, 1000));
    return res.status(401).json({ error: 'Wrong password' });
  }
  res.json({ token: makeToken() });
};
