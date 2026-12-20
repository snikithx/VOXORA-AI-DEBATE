import { db } from 'hatchable';

// Retention rule: moderation metadata is kept for 30 days, then deleted.
export const methods = ['POST'];
export const access = 'scheduler';

export default async function (req, res) {
  const r = await db.query("DELETE FROM content_moderation_logs WHERE created_at < now() - interval '30 days'");
  res.json({ purged: r.changes ?? r.rowCount ?? 0, retentionDays: 30 });
}
