import { db } from 'hatchable';
export const access='user';
export const methods=['GET','POST'];
const DAY_MS=86400000;
export default async function(req,res){
 const userId=String(req.user.id);
 await db.query('INSERT INTO voxora_progress(user_id,created_at,xp_total) SELECT user_id,created_at,0 FROM voxora_profiles WHERE user_id=$1 ON CONFLICT(user_id) DO NOTHING',[userId]);
 if(req.method==='GET'){
  const p=(await db.query('SELECT xp_total,tutorial_seen_at,created_at FROM voxora_progress WHERE user_id=$1',[userId])).rows[0];
  const claims=(await db.query('SELECT claim_day,xp_awarded FROM voxora_daily_claims WHERE user_id=$1 ORDER BY claim_day',[userId])).rows;
  const debates=(await db.query("SELECT COUNT(*) FILTER (WHERE status='completed')::int AS completed,COUNT(*) FILTER (WHERE status='completed' AND winner='PLAYER')::int AS wins,COUNT(DISTINCT opponent_id) FILTER (WHERE status='completed')::int AS rivals,COUNT(DISTINCT topic_id) FILTER (WHERE status='completed')::int AS topics,COALESCE(SUM(turns) FILTER (WHERE status='completed'),0)::int AS turns FROM voxora_debates WHERE user_id=$1",[userId])).rows[0];
  const wins=(await db.query("SELECT COUNT(*)::int AS n FROM voxora_activity WHERE user_id=$1 AND event_type='xp_win'",[userId])).rows[0].n;
  const achievements=[
   ['first-debate','First Contact','Complete your first debate','🏁',Number(debates.completed)>=1],
   ['first-win','First Victory','Win your first debate','🏆',Number(debates.wins)>=1],
   ['three-wins','Rising Champion','Win 3 debates','🥉',Number(debates.wins)>=3],
   ['five-wins','Arena Victor','Win 5 debates','🥈',Number(debates.wins)>=5],
   ['ten-wins','Unstoppable','Win 10 debates','👑',Number(debates.wins)>=10],
   ['five-debates','Getting Started','Complete 5 debates','⚔️',Number(debates.completed)>=5],
   ['ten-debates','Dedicated Debater','Complete 10 debates','🔥',Number(debates.completed)>=10],
   ['twenty-five-debates','Arena Veteran','Complete 25 debates','🌟',Number(debates.completed)>=25],
   ['three-rivals','Rival Explorer','Debate with 3 different rivals','🧭',Number(debates.rivals)>=3],
   ['six-rivals','All-Round Challenger','Debate with all 6 rivals','🛡️',Number(debates.rivals)>=6],
   ['five-topics','Topic Explorer','Debate on 5 different topics','📚',Number(debates.topics)>=5],
   ['ten-turns','Sharp Thinker','Contribute 10 debate turns','🧠',Number(debates.turns)>=10]
  ].map(a=>({id:a[0],name:a[1],description:a[2],icon:a[3],unlocked:a[4]}));
  const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const ageDays=Math.floor((Date.now()-new Date(p.created_at).getTime())/DAY_MS);
  const dailyComplete=claims.length>=5;
  return res.json({xp:Number(p.xp_total)||0,tutorialSeen:!!p.tutorial_seen_at,claims,claimedToday:claims.some(c=>String(c.claim_day).slice(0,10)===today),dailyComplete,dailyEligible:!dailyComplete&&ageDays>=0&&ageDays<5,daysRemaining:Math.max(0,5-ageDays),debates,wins:Number(wins)||0,achievements});
 }
 const action=String(req.body?.action||'');
 if(action==='tutorial-seen'){
  await db.query('UPDATE voxora_progress SET tutorial_seen_at=COALESCE(tutorial_seen_at,now()),updated_at=now() WHERE user_id=$1',[userId]);
  return res.json({ok:true});
 }
 if(action==='claim-daily'){
  const p=(await db.query('SELECT created_at FROM voxora_progress WHERE user_id=$1',[userId])).rows[0];
  const ageDays=Math.floor((Date.now()-new Date(p.created_at).getTime())/DAY_MS);
  const claimCount=Number((await db.query('SELECT COUNT(*)::int AS n FROM voxora_daily_claims WHERE user_id=$1',[userId])).rows[0]?.n)||0;
  if(claimCount>=5)return res.status(403).json({error:'You have already collected all five welcome XP rewards.'});
  if(ageDays<0||ageDays>=5)return res.status(403).json({error:'Your 5-day welcome XP period has ended.'});
  const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const awarded=await db.query(`WITH claim AS (
   INSERT INTO voxora_daily_claims(user_id,claim_day,xp_awarded) VALUES($1,$2,5)
   ON CONFLICT(user_id,claim_day) DO NOTHING RETURNING user_id
  ), award AS (
   UPDATE voxora_progress p SET xp_total=p.xp_total+5,updated_at=now()
   FROM claim c WHERE p.user_id=c.user_id RETURNING p.user_id,p.xp_total
  ), activity AS (
   INSERT INTO voxora_activity(user_id,event_type,detail)
   SELECT user_id,'daily_xp','Claimed 5 welcome XP' FROM award RETURNING id
  ) SELECT xp_total FROM award`,[userId,today]);
  if(!awarded.rows.length)return res.status(409).json({error:'Today’s free XP has already been claimed.'});
  return res.json({ok:true,awarded:5,xp:Number(awarded.rows[0].xp_total)});
 }
 return res.status(400).json({error:'Unknown progress action.'});
}