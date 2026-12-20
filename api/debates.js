import { db } from 'hatchable';

export const access = 'user';
export const methods = ['GET', 'DELETE'];

export default async function(req, res) {
  const userId = String(req.user.id);
  if (req.method === 'GET') {
    const id = req.query?.id;
    if (id) {
      const { rows } = await db.query(
        'SELECT id, opponent_id, topic_id, custom_topic, debate_side, difficulty, transcript, round_results, turns, player_score, opponent_score, status, winner, created_at, updated_at, completed_at FROM voxora_debates WHERE id = $1 AND user_id = $2 LIMIT 1',
        [id, userId]
      );
      if (!rows.length) return res.status(404).json({ error: 'Debate not found.' });
      return res.json({ debate: rows[0] });
    }
    const { rows } = await db.query(
      'SELECT id, opponent_id, topic_id, custom_topic, debate_side, difficulty, transcript, round_results, turns, player_score, opponent_score, status, winner, created_at, updated_at, completed_at FROM voxora_debates WHERE user_id = $1 AND history_hidden = false ORDER BY updated_at DESC LIMIT 100',
      [userId]
    );
    return res.json({ debates: rows });
  }
  if (req.method === 'DELETE') {
    await db.query('UPDATE voxora_debates SET history_hidden = true WHERE user_id = $1', [userId]);
    return res.json({ success: true, message: 'Debate history cleared.' });
  }
  return res.status(405).json({ error: 'Method not allowed.' });
}
