import { db } from 'hatchable';
export const access = 'user';
export const methods = ['GET','PATCH','DELETE'];
export default async function(req,res){
 const userId=req.user.id;
 if(req.method==='GET'){
  const q=await db.query('SELECT id,rating,feedback,created_at FROM voxora_feedback WHERE user_id=$1 AND show_publicly=true ORDER BY created_at DESC LIMIT 1',[userId]);
  return res.json({review:q.rows[0]||null});
 }
 const id=Number(req.body?.id||req.query?.id);
 if(!Number.isSafeInteger(id)||id<1)return res.status(400).json({error:'A valid review ID is required.'});
 const owned=await db.query('SELECT id FROM voxora_feedback WHERE id=$1 AND user_id=$2 AND show_publicly=true',[id,userId]);
 if(!owned.rows.length)return res.status(404).json({error:'Your public review was not found.'});
 if(req.method==='DELETE'){
  await db.query('DELETE FROM voxora_feedback WHERE id=$1 AND user_id=$2',[id,userId]);
  return res.json({ok:true,message:'Your public review has been deleted.'});
 }
 const rating=Number(req.body?.rating),feedback=String(req.body?.feedback||'').trim().slice(0,3000);
 if(!Number.isInteger(rating)||rating<1||rating>5)return res.status(400).json({error:'Choose a rating from 1 to 5 stars.'});
 if(feedback.length<5)return res.status(400).json({error:'Please add at least 5 characters of feedback.'});
 await db.query('UPDATE voxora_feedback SET rating=$1,feedback=$2,show_publicly=$3 WHERE id=$4 AND user_id=$5',[rating,feedback,req.body?.show_publicly===true,id,userId]);
 return res.json({ok:true,message:'Your review has been updated.'});
}