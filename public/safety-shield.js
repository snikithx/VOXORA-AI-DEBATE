(function(){
'use strict';
/* VOXORA Safety Shield - browser side. This file only DISPLAYS decisions made by the server
   (/api/debate). It never decides anything on its own and holds no keys or classifications. */
const $=id=>document.getElementById(id);
const TIP='VOXORA Safety Shield checks debate topics and arguments to help keep discussions safe.';
const ICON='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5l8 3v6c0 5-3.3 9.2-8 10.9-4.7-1.7-8-5.9-8-10.9v-6l8-3z"/><path d="M8.6 12.1l2.5 2.5 4.4-4.9"/></svg>';
const busyText=s=>'The debate arena is busy right now. Your '+s+' is safe \u2014 please try again in a moment. No XP was awarded for this attempt.';
let overlay=null,lastFocus=null,modalCtx=null;

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function toastMsg(s){const t=$('toast');if(!t)return;t.textContent=s;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),3200);}
function chip(){const s=document.createElement('span');s.className='shield-chip';s.tabIndex=0;s.setAttribute('role','img');s.setAttribute('aria-label',TIP);s.dataset.tip=TIP;s.innerHTML=ICON;return s;}

/* ---- API helpers (also used by app.js) ---- */
function apiError(d,fallback){const e=new Error((d&&d.error)||fallback||'Request failed.');if(d&&d.code)e.code=d.code;if(d&&d.safety)e.safety=d.safety;return e;}
async function post(body){const r=await fetch('/api/debate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});let d={};try{d=await r.json();}catch(_){}return{ok:r.ok,status:r.status,data:d};}

/* ---- indicators ---- */
function mountIndicators(){
  const label=document.querySelector('label[for="customTopic"]');
  if(label&&!label.querySelector('.shield-chip'))label.append(chip());
  const counter=$('counter');
  if(counter&&!counter.closest('.shield-foot')){const wrap=document.createElement('span');wrap.className='shield-foot';counter.before(wrap);wrap.append(chip(),counter);}
  const ta=$('argument'),ci=$('customTopic');
  if(ta)ta.addEventListener('input',()=>clearInline('argument'));
  if(ci)ci.addEventListener('input',()=>clearInline('topic'));
}

/* ---- inline notice near the input ---- */
function inlineHost(ctx){return ctx==='voice'?null:ctx==='topic'?$('customTopic'):$('argument');}
function clearInline(ctx){document.querySelectorAll('.shield-inline[data-ctx="'+ctx+'"]').forEach(n=>n.remove());}
function showInline(ctx,opts){
  clearInline(ctx);const host=inlineHost(ctx);if(!host)return;
  const box=document.createElement('div');box.className='shield-inline'+(opts.support?' is-support':opts.info?' is-info':'');box.dataset.ctx=ctx;box.setAttribute('role','alert');
  const editLabel=ctx==='topic'?'EDIT TOPIC':'EDIT ARGUMENT';
  box.innerHTML='<div class="shield-inline-head">'+ICON+'<b>VOXORA SAFETY SHIELD</b></div><p class="shield-inline-msg">'+esc(opts.message)+'</p>'+(opts.hint?'<p class="shield-inline-hint">'+esc(opts.hint)+'</p>':'')+(opts.actions===false?'':'<div class="shield-inline-actions"><button type="button" data-act="edit">'+editLabel+'</button><button type="button" data-act="clear">CLEAR INPUT</button></div>');
  box.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b)return;if(b.dataset.act==='edit'){host.focus();}else{host.value='';host.dispatchEvent(new Event('input',{bubbles:true}));host.focus();}clearInline(ctx);});
  host.after(box);
}

/* ---- modal dialog ---- */
function ensureOverlay(){
  if(overlay)return overlay;
  overlay=document.createElement('div');overlay.className='shield-overlay';overlay.id='shieldOverlay';overlay.hidden=true;
  overlay.innerHTML='<div class="shield-card" role="dialog" aria-modal="true" aria-labelledby="shieldTitle"><div class="shield-card-head"><span class="shield-badge">'+ICON.replace('width="14" height="14"','width="22" height="22"')+'</span><div><small id="shieldKicker">VOXORA Safety Check</small><h2 id="shieldTitle"></h2></div></div><div id="shieldBody"></div><div class="shield-actions" id="shieldActions"></div></div>';
  overlay.addEventListener('click',e=>{if(e.target===overlay)closeModal();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&overlay&&!overlay.hidden)closeModal();});
  document.body.append(overlay);return overlay;
}
function closeModal(){if(!overlay||overlay.hidden)return;overlay.hidden=true;const f=lastFocus;lastFocus=null;if(f&&f.focus)try{f.focus();}catch(_){}}
function button(label,cls,fn){const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.addEventListener('click',fn);return b;}

function showSafety(safety,ctx,state){
  const o=ensureOverlay();lastFocus=document.activeElement;modalCtx=ctx;
  const card=o.querySelector('.shield-card'),title=$('shieldTitle'),body=$('shieldBody'),actions=$('shieldActions');
  const support=!!(safety&&safety.support);
  card.classList.toggle('is-support',support);
  const msg=(safety&&safety.user_message)||'This topic or argument cannot be used for a debate because it may promote illegal or harmful activity.';
  const guide=(safety&&safety.guidance)||'Please choose a different topic or rephrase your argument to focus on education, prevention or ethics.';
  actions.replaceChildren();
  if(support){
    title.innerHTML='You are not alone';
    let res='';if(Array.isArray(safety.resources)&&safety.resources.length)res='<ul class="shield-resources">'+safety.resources.map(r=>'<li><span>'+esc(r.label)+'</span><b>'+esc(r.value)+'</b></li>').join('')+'</ul>';
    body.innerHTML='<p>'+esc(msg)+'</p><p>'+esc(guide)+'</p>'+res;
    actions.append(button('I UNDERSTAND','primary shield-primary',closeModal));
    showInline(ctx,{support:true,message:msg,hint:guide});
  }else{
    title.innerHTML='<span class="shield-pill">Blocked</span>';
    const sug=safety&&safety.suggestion?'<div class="shield-suggest"><small>A SAFER WAY TO ASK</small><p>'+esc(safety.suggestion)+'</p></div>':'';
    body.innerHTML='<p>'+esc(msg)+'</p><p class="shield-guide">'+esc(guide)+'</p>'+sug;
    if(ctx==='voice'){
      actions.append(button('EDIT & TRY AGAIN','primary shield-primary',()=>{closeModal();const t=$('debateTranscriptInput')||$('voiceCustomTopic');if(t&&t.focus)t.focus();}));
    }else if(ctx==='topic'){
      actions.append(button('CHOOSE ANOTHER TOPIC','primary shield-primary',()=>{closeModal();if(state)state.customTopic='';const i=$('customTopic');if(i){i.scrollIntoView({block:'center',behavior:'smooth'});i.focus();i.select();}}));
      if(safety&&safety.suggestion)actions.append(button('USE SAFER TOPIC','text-btn shield-secondary',()=>{closeModal();const i=$('customTopic');if(i){i.value=safety.suggestion;i.dispatchEvent(new Event('input',{bubbles:true}));}const u=$('useCustomTopic');if(u)u.click();}));
    }else{
      actions.append(button('EDIT ARGUMENT','primary shield-primary',()=>{closeModal();const t=$('argument');if(t)t.focus();}));
      actions.append(button('CLEAR INPUT','text-btn shield-secondary',()=>{closeModal();const t=$('argument');if(t){t.value='';t.dispatchEvent(new Event('input',{bubbles:true}));t.focus();}const c=$('counter');if(c)c.textContent='0 / 1,400';}));
    }
    showInline(ctx,{message:msg,hint:guide});
  }
  o.hidden=false;const first=actions.querySelector('button');if(first)first.focus();
  if(ctx==='argument'){const c=$('counter'),t=$('argument');if(c&&t)c.textContent=t.value.length+' / 1,400';}
}

function showBusy(ctx){
  const subject=ctx==='topic'?'topic':'argument';
  const fb=$('feedback');
  if(ctx==='argument'&&fb){fb.textContent='\u23f3 '+busyText(subject);fb.classList.add('show');}
  if(ctx==='topic')showInline('topic',{info:true,message:'\u23f3 '+busyText(subject),hint:'Press BEGIN DEBATE again in a moment.',actions:false});
  toastMsg('The debate arena is busy. Your '+subject+' has been saved for retry.');
}

// Called from app.js catch blocks. Returns true when the error was a Safety Shield outcome and has been shown.
function handleError(e,ctx,state){
  if(!e)return false;
  if(e.safety){showSafety(e.safety,ctx,state);restoreComposer(ctx,state);return true;}
  if(e.code==='SAFETY_UNAVAILABLE'){showBusy(ctx);restoreComposer(ctx,state);return true;}
  if(e.code==='SAFETY_THROTTLED'){toastMsg(e.message);showInline(ctx,{info:true,message:e.message,actions:false});restoreComposer(ctx,state);return true;}
  if(e.code==='TURN_IN_PROGRESS'){toastMsg('Hold on \u2014 your previous argument is still being processed.');restoreComposer(ctx,state);return true;}
  return false;
}
function restoreComposer(ctx,state){
  if(ctx!=='argument')return;
  const t=$('argument'),c=$('counter'),s=$('send');
  if(t&&c)c.textContent=t.value.length+' / 1,400';
  if(s&&state)s.disabled=!state.started||(t?t.value.trim().length<8:true);
}

/* ---- pre-checks (the server re-enforces everything regardless of these) ---- */
async function checkArgument(argument,state){
  if(state.busy)return false;
  // Phones: skip the separate pre-check round trip. The server still moderates the argument inside the
  // turn request itself and returns the same block/support response, which handleError() displays.
  if(window.voxoraIsMobile)return true;
  state.busy=true; // set synchronously so a second Enter/click cannot slip through
  const send=$('send'),fb=$('feedback');
  send.disabled=true;send.textContent='CHECKING\u2026';
  clearInline('argument');
  if(fb){fb.textContent='\ud83d\udee1 Checking your argument...';fb.classList.add('show');}
  let ok=false;
  try{
    const r=await post({action:'check',debateId:state.currentDebateId,argument});
    if(r.ok){ok=true;}
    else{
      const err=apiError(r.data,'Safety check failed.');
      if(err.safety){showSafety(err.safety,'argument',state);}
      else if(err.code==='SAFETY_UNAVAILABLE'){showBusy('argument');}
      else if(err.code==='SAFETY_THROTTLED'){handleError(err,'argument',state);}
      else if(err.code==='RATE_LIMIT'||r.status===429){toastMsg(err.message);}
      else ok=true; // non-safety problems (e.g. debate already ended) are reported by the normal send path
    }
  }catch(_){showBusy('argument');} // network failure: never skip the check
  finally{
    state.busy=false;
    send.textContent='SEND ARGUMENT \u2197';
    send.disabled=!state.started||$('argument').value.trim().length<8;
    if(ok&&fb)fb.classList.remove('show');
  }
  return ok;
}
async function checkTopic(topic,state){
  const begin=$('begin'),prev=begin.textContent;
  begin.disabled=true;begin.textContent='CHECKING TOPIC\u2026';clearInline('topic');
  let ok=false;
  try{
    const r=await post({action:'checkTopic',customTopic:topic});
    if(r.ok){ok=true;}
    else{
      const err=apiError(r.data,'Topic check failed.');
      if(err.safety)showSafety(err.safety,'topic',state);
      else if(err.code==='SAFETY_UNAVAILABLE')showBusy('topic');
      else toastMsg(err.message);
    }
  }catch(_){showBusy('topic');}
  finally{begin.disabled=false;begin.textContent=prev;}
  return ok;
}

window.voxoraShield={apiError,handleError,checkArgument,checkTopic,showSafety};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountIndicators);else mountIndicators();
})();
