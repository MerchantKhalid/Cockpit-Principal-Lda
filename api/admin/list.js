const { sql, isAdmin } = require('../../lib/util');
module.exports = async (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: 'Unauthorized' });
  const rows = await sql`select a.*, coalesce((select array_agg(kind) from applicant_files f where f.applicant_id=a.id), '{}') as files,
    coalesce((select json_agg(json_build_object('id',p.id,'amount',p.amount,'kind',p.kind,'paid_on',p.paid_on,'note',p.note) order by p.paid_on, p.created_at) from payments p where p.applicant_id=a.id),'[]'::json) as payments
    from applicants a order by a.created_at desc`;
  res.json(rows);
};
