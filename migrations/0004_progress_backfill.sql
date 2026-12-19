UPDATE voxora_progress pr
SET created_at = p.created_at,
    xp_total = GREATEST(pr.xp_total, COALESCE((
      SELECT SUM(d.turns) * 10
      FROM voxora_debates d
      WHERE d.user_id = p.user_id
    ), 0)),
    updated_at = now()
FROM voxora_profiles p
WHERE p.user_id = pr.user_id;