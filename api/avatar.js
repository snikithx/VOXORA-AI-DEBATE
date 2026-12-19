import { db, storage } from 'hatchable';
import crypto from 'node:crypto';
export const access='user';
export const methods=['POST'];
export default async function(req,res){
 const file=(req.files||[]).find(f=>f.field==='file');
 if(!file) return res.status(400).json({error:'Choose an image first.'});
 if(file.buffer.length>5*1024*1024) return res.status(413).json({error:'Image must be 5 MB or smaller.'});
 const allowed=new Set(['image/jpeg','image/png','image/webp']);
 if(!allowed.has(file.contentType)) return res.status(415).json({error:'Use a JPG, PNG or WEBP image.'});
 const b=file.buffer;
 const jpeg=b.length>3&&b[0]===255&&b[1]===216;
 const png=b.length>8&&b[0]===137&&b[1]===80&&b[2]===78&&b[3]===71;
 const webp=b.length>12&&String.fromCharCode(...b.slice(0,4))==='RIFF'&&String.fromCharCode(...b.slice(8,12))==='WEBP';
 if(!(jpeg||png||webp)) return res.status(415).json({error:'The file content is not a supported image.'});
 const key='voxora/avatars/'+req.user.id+'/'+crypto.randomUUID();
 await storage.put(key,b,file.contentType);
 await db.query('UPDATE voxora_profiles SET avatar_key=$1,updated_at=now() WHERE user_id=$2',[key,req.user.id]);
 return res.json({ok:true,url:await storage.url(key)});
}