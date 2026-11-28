const { neon } = require('@neondatabase/serverless');
const crypto = require('crypto');
const sql = neon(process.env.DATABASE_URL);
const sign = p => crypto.createHmac('sha256', process.env.SESSION_SECRET || '').update(p).digest('base64url');
function makeToken() { const p = String(Date.now() + 12 * 3600e3); return p + '.' + sign(p); }
function isAdmin(req) {
  if (!process.env.SESSION_SECRET) return false;
  const t = (req.headers.authorization || '').replace(/^Bearer /, '');
  const [p, s] = t.split('.');
  if (!p || !s) return false;
  const e = sign(p);
  if (s.length !== e.length) return false;
  return crypto.timingSafeEqual(Buffer.from(s), Buffer.from(e)) && Date.now() < +p;
}
function readRaw(req, max) {
  return new Promise((resolve, reject) => {
    const c = []; let n = 0;
    req.on('data', d => { n += d.length; if (n > max) { reject(new Error('too big')); req.destroy(); return; } c.push(d); });
    req.on('end', () => resolve(Buffer.concat(c)));
    req.on('error', reject);
  });
}
module.exports = { sql, makeToken, isAdmin, readRaw, crypto };
