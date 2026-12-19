import { db, storage } from 'hatchable';
export const access = 'user';
export const methods = ['GET','POST'];
export default async function(req,res){
 const user=req.user;
 if(req.method==='GET'){
  const username=(String(user.email||'player').split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g,'').slice(0,18)||'player')+'_'+String(user.id).slice(-4);
  await db.query('INSERT INTO voxora_profiles(user_id,username,display_name) VALUES($1,$2,$3) ON CONFLICT(user_id) DO NOTHING',[user.id,username,String(user.name||'Debater').slice(0,32)]);
  await db.query('INSERT INTO voxora_progress(user_id,created_at,xp_total) SELECT user_id,created_at,0 FROM voxora_profiles WHERE user_id=$1 ON CONFLICT(user_id) DO NOTHING',[user.id]);
  const q=await db.query(`SELECT p.username,p.display_name,p.avatar_choice,p.avatar_key,p.equipped_cosmetic,p.created_at,
   COALESCE(SUM(d.turns) FILTER (WHERE d.status='completed'),0)::int AS turns,COALESCE(MAX(pr.xp_total),0)::int AS xp
   FROM voxora_profiles p LEFT JOIN voxora_debates d ON d.user_id=p.user_id
   LEFT JOIN voxora_progress pr ON pr.user_id=p.user_id
   WHERE p.user_id=$1 GROUP BY p.user_id,p.username,p.display_name,p.avatar_choice,p.avatar_key,p.equipped_cosmetic,p.created_at`,[user.id]);
  const p=q.rows[0]; const avatar_url=p.avatar_key?await storage.url(p.avatar_key):null;
  p.league=p.xp>=8000?'Legend':p.xp>=5000?'Diamond':p.xp>=3000?'Platinum':p.xp>=1500?'Gold':p.xp>=500?'Silver':'Bronze';
  await db.query("INSERT INTO voxora_activity(user_id,event_type,detail) VALUES($1,'visit','Opened VOXORA')",[user.id]);
  return res.json({profile:{...p,avatar_url},email:user.email});
 }
 if(req.body?.action==='equip-cosmetic'){const allowed=['aurora','inferno','frost','void','crown','neon','rose','storm'];const cosmetic=String(req.body?.cosmetic||'');if(!allowed.includes(cosmetic))return res.status(400).json({error:'Unknown profile frame.'});await db.query('UPDATE voxora_profiles SET equipped_cosmetic=$1,updated_at=now() WHERE user_id=$2',[cosmetic,user.id]);return res.json({ok:true,equipped_cosmetic:cosmetic});}
 const display=String(req.body?.display_name||'').trim().slice(0,32);
 const username=String(req.body?.username||'').trim().toLowerCase();
 const avatar=Number(req.body?.avatar_choice||1);
 if(display.length<2) return res.status(400).json({error:'Display name must be 2–32 characters.'});
 if(!/^[a-z0-9_]{3,18}$/.test(username)) return res.status(400).json({error:'Username must be 3–18 characters: letters, numbers or underscore.'});
 if(!Number.isInteger(avatar)||avatar<1||avatar>12) return res.status(400).json({error:'Choose one of the twelve anime avatars.'});
 try{
  if(req.body?.clear_avatar===true) await db.query('UPDATE voxora_profiles SET username=$1,display_name=$2,avatar_choice=$3,avatar_key=NULL,updated_at=now() WHERE user_id=$4',[username,display,avatar,user.id]);
  else await db.query('UPDATE voxora_profiles SET username=$1,display_name=$2,avatar_choice=$3,updated_at=now() WHERE user_id=$4',[username,display,avatar,user.id]);
  await db.query("INSERT INTO voxora_activity(user_id,event_type,detail) VALUES($1,'profile_update','Updated profile')",[user.id]);
  return res.json({ok:true});
 }catch(e){return res.status(409).json({error:'That username is already taken. Try another.'});}
}