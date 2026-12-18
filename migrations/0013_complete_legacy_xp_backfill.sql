-- Complete the legacy XP backfill for progress rows created during the hardening rollout.
-- GREATEST preserves any higher XP balance already stored by the app.
UPDATE voxora_progress pr
SET xp_total = GREATEST(pr.xp_total, COALESCE((SELECT SUM(d.turns)*10 FROM voxora_debates d WHERE d.user_id=pr.user_id),0)::int),
    updated_at = now()
WHERE EXISTS (SELECT 1 FROM voxora_profiles p WHERE p.user_id=pr.user_id);
