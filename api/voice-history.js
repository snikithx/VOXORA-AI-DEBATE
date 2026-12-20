import { db } from 'hatchable';
export const access='user';
export const methods=['GET','DELETE'];
export default async function(req,res){
 const userId=String(req.user.id);
 if(req.method==='GET'){
  const rows=await db.query('SELECT id,session_id,exercise,duration_seconds,word_count,words_per_minute,filler_counts,filler_total,overall_score,metrics,assessment,created_at FROM voxora_voice_assessments WHERE user_id=$1 ORDER BY created_at DESC LIMIT 50',[userId]);
  return res.json({assessments:rows.rows});
 }
 const id=String(req.body?.id||'');
 if(!id){const deleted=await db.query('DELETE FROM voxora_voice_assessments WHERE user_id=$1 RETURNING id',[userId]);return res.json({deleted:deleted.rows.length});}
 if(!Number.isSafeInteger(Number(id))||Number(id)<1)return res.status(400).json({error:'Invalid assessment ID.'});
 const deleted=await db.query('DELETE FROM voxora_voice_assessments WHERE user_id=$1 AND id=$2 RETURNING id',[userId,id]);
 if(!deleted.rows.length)return res.status(404).json({error:'Assessment not found.'});
 return res.json({deleted:1});
}
