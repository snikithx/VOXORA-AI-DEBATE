import { db, storage } from 'hatchable';
export const access='user';
export const methods=['GET'];
export default async function(req,res){
 const q=await db.query(`SELECT p.user_id,p.username,p.display_name,p.avatar_choice,p.avatar_key,p.equipped_cosmetic,
 COALESCE(SUM(d.turns) FILTER (WHERE d.status='completed'),0)::int AS turns,COALESCE(MAX(pr.xp_total),0)::int AS xp
 FROM voxora_profiles p LEFT JOIN voxora_debates d ON d.user_id=p.user_id
 LEFT JOIN voxora_progress pr ON pr.user_id=p.user_id
 GROUP BY p.user_id,p.username,p.display_name,p.avatar_choice,p.avatar_key,p.equipped_cosmetic
 ORDER BY xp DESC,p.username ASC`);
 const leaders=await Promise.all(q.rows.map(async (p,i)=>({
  rank:i+1,isYou:!!(req.user&&String(req.user.id)===String(p.user_id)),username:p.username,display_name:p.display_name,avatar_choice:p.avatar_choice,
  avatar_url:p.avatar_key?await storage.url(p.avatar_key):null,equipped_cosmetic:p.equipped_cosmetic||'aurora',turns:p.turns,xp:p.xp,
  league:p.xp>=8000?'Legend':p.xp>=5000?'Diamond':p.xp>=3000?'Platinum':p.xp>=1500?'Gold':p.xp>=500?'Silver':'Bronze'
 })));
 return res.json({leaders});
}