import { db } from 'hatchable';
export const access='user';
export const methods=['GET'];
const OWNER_EMAIL='snikitha073@gmail.com';
export default async function(req,res){
 const email=String(req.user?.email||'').trim().toLowerCase();
 if(email!==OWNER_EMAIL) return res.status(403).json({isOwner:false,error:'Owner access only.'});
 const [users,visits,debates,active,online,recent,top]=await Promise.all([
  db.query('SELECT COUNT(*)::int AS n FROM voxora_profiles'),
  db.query("SELECT COUNT(*)::int AS n FROM voxora_activity WHERE event_type='visit'"),
  db.query('SELECT COUNT(*)::int AS n FROM voxora_debates'),
  db.query("SELECT COUNT(DISTINCT user_id)::int AS n FROM voxora_activity WHERE created_at>now()-interval '24 hours'"),
  db.query("SELECT p.username,p.display_name,pr.last_seen FROM voxora_presence pr JOIN voxora_profiles p ON p.user_id=pr.user_id WHERE pr.last_seen>now()-interval '90 seconds' ORDER BY pr.last_seen DESC"),
  db.query('SELECT p.username,p.display_name,a.event_type,a.detail,a.created_at FROM voxora_activity a JOIN voxora_profiles p ON p.user_id=a.user_id ORDER BY a.created_at DESC LIMIT 40'),
  db.query('SELECT topic_id,COUNT(*)::int AS n FROM voxora_debates GROUP BY topic_id ORDER BY n DESC LIMIT 8')
 ]);
 return res.json({isOwner:true,stats:{users:users.rows[0].n,visits:visits.rows[0].n,debates:debates.rows[0].n,active24h:active.rows[0].n,onlineNow:online.rows.length},online:online.rows,recent:recent.rows,topics:top.rows});
}