import { db, email } from 'hatchable';

export const access = 'user';
export const methods = ['POST'];

function esc(value) {
  return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

export default async function(req, res) {
  const rating = Number(req.body?.rating);
  const contact = String(req.body?.email || '').trim().slice(0, 254);
  const feedback = String(req.body?.feedback || '').trim().slice(0, 3000);
  const showPublicly = req.body?.show_publicly === true;
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return res.status(400).json({error:'Please choose a rating from 1 to 5 stars.'});
  if (contact && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) return res.status(400).json({error:'Enter a valid email address or leave it blank.'});
  if (feedback.length < 5) return res.status(400).json({error:'Please add a little more detail in your feedback.'});
  const saved = await db.query(
    'INSERT INTO voxora_feedback(rating,contact_email,feedback,show_publicly,user_id) VALUES($1,$2,$3,$4,$5) RETURNING id,created_at',
    [rating, contact || null, feedback, showPublicly, req.user.id]
  );
  const row = saved.rows[0];
  let emailSent = false;
  try {
    const textBody = 'New VOXORA app feedback\n\nRating: ' + rating + '/5\nContact email: ' + (contact || 'Not provided') + '\n\nFeedback:\n' + feedback + '\n\nReceived: ' + row.created_at;
    await email.send({
      to: 'snikitha073@gmail.com',
      subject: 'VOXORA feedback — ' + rating + '/5 stars',
      text: textBody,
      html: '<h2>New VOXORA app feedback</h2><p><strong>Rating:</strong> ' + rating + '/5</p><p><strong>Contact email:</strong> ' + esc(contact || 'Not provided') + '</p><p><strong>Feedback:</strong></p><p style="white-space:pre-wrap">' + esc(feedback) + '</p><small>Received: ' + esc(row.created_at) + '</small>'
    });
    emailSent = true;
  } catch (err) {
    console.error('Feedback notification email failed; submission is safely stored.');
  }
  return res.status(201).json({ok:true, saved:true, emailSent, message: (showPublicly ? 'Thank you! Your review has been shared publicly.' : 'Thank you! Your private feedback has been submitted.') + (emailSent ? '' : ' The email notification could not be sent right now.')});
}