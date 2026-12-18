-- Preserve the legacy XP value that the app previously derived for profiles without a progress row.
-- Existing progress rows are never overwritten; future XP comes only from trusted award flows.
INSERT INTO voxora_progress(user_id,created_at,xp_total,updated_at)
SELECT p.user_id,p.created_at,COALESCE(SUM(d.turns)*10,0)::int,now()
FROM voxora_profiles p
LEFT JOIN voxora_debates d ON d.user_id=p.user_id
GROUP BY p.user_id,p.created_at
ON CONFLICT(user_id) DO NOTHING;
