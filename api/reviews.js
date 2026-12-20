import { db } from 'hatchable';
export const access = 'public';
export const methods = ['GET'];
export default async function(req,res){
 const summary=await db.query('SELECT COUNT(*)::int AS count, COALESCE(AVG(rating),0)::numeric(3,2) AS average FROM voxora_feedback WHERE show_publicly=true');
 const rows=await db.query('SELECT id,rating,feedback,created_at FROM voxora_feedback WHERE show_publicly=true ORDER BY created_at DESC LIMIT 50');
 return res.json({count:summary.rows[0]?.count||0,average:Number(summary.rows[0]?.average||0),reviews:rows.rows});
}