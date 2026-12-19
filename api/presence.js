import { db } from 'hatchable';
export const access='user';
export const methods=['POST'];
export default async function(req,res){
 const userId=String(req.user?.id||'');
 if(!userId) return res.status(401).json({error:'Sign in required.'});
 await db.query('INSERT INTO voxora_presence(user_id,last_seen) VALUES($1,now()) ON CONFLICT(user_id) DO UPDATE SET last_seen=now()',[userId]);
 return res.json({ok:true});
}