import { db } from 'hatchable';

// Moderation oversight for project administrators only. No end-user route can reach this.
// Collaborator routes see every row by design, and no text of any argument is ever stored.
export const methods = ['GET'];
export const access = 'admin';

export default async function (req, res) {
  const [summary, repeat, recent] = await Promise.all([
    db.query("SELECT content_type, decision, category, COUNT(*)::int AS n FROM content_moderation_logs WHERE created_at > now() - interval '7 days' GROUP BY 1,2,3 ORDER BY n DESC"),
    db.query("SELECT user_id, COUNT(*)::int AS blocked FROM content_moderation_logs WHERE decision = 'blocked' AND created_at > now() - interval '24 hours' GROUP BY 1 HAVING COUNT(*) >= 5 ORDER BY blocked DESC LIMIT 25"),
    db.query('SELECT id, user_id, debate_id, content_type, category, severity, decision, provider, created_at FROM content_moderation_logs ORDER BY created_at DESC LIMIT 100')
  ]);
  res.json({ retentionDays: 30, summary7d: summary.rows, repeatBlocked24h: repeat.rows, recent: recent.rows });
}
