(() => {
'use strict';
const $ = id => document.getElementById(id);
const state = {mode:'practice', recognition:null, stream:null, audioContext:null, analyser:null, raf:0, active:false, paused:false, started:0, elapsed:0, timer:null, debateId:null, debateTranscript:[], debateScoringHistory:[], debateSeconds:0, debateBuffer:'', debateSilenceTimer:null, debateTypingTimer:null, debateSending:false, aiSpeaking:false, speechToken:0, audioPlayer:null, audioObjectUrl:null, audioSegments:[], audioSegmentIndex:0, bargeRaf:0, bargeSince:0, noiseFloor:0.008, debateConfidence:0, speechKeepAlive:null, recorder:null, audioChunks:[], debateAudioBlob:null, transcribing:false, liveTranscript:'', transcriptionQueue:Promise.resolve(), transcriptionError:null, transcriptionToken:0};
const promptSets = {
 '60-second random topic':['Should every student learn financial literacy?','Should cities make public transport free?'],
 'Explain a complex concept simply':['Explain how the internet works to a child.','Explain climate change without technical jargon.'],
 'One-minute persuasive speech':['Persuade your school to add a weekly sports hour.','Convince your community to reduce plastic.'],
 'Opening statement':['Open a debate about reducing homework.','Support a motion for more public parks.'],
 '30-second argument summary':['Summarise why teamwork matters.','Summarise your strongest point about online learning.'],
 'Unexpected question':['If you could change one school rule, what would it be?','What is one skill every adult should learn?']
};
const morePrompts={
 '60-second random topic':['Is it better to be a big fish in a small pond or a small fish in a big pond?','Should students be allowed to use phones in class?','What makes a great teacher?','Would you rather live in the past or the future, and why?','Should voting be compulsory for adults?','Is failure the best teacher?','Should zoos exist?','What is the most important invention of the last 100 years?','Should school start later in the morning?','Is it more important to be kind or to be honest?','Should everyone learn a second language?','Can money buy happiness?','What would you do if you were invisible for a day?'],
 'Explain a complex concept simply':['Explain how vaccines protect us.','Explain what inflation means using a simple example.','Explain how a plane stays in the air.','Explain what artificial intelligence is to a grandparent.','Explain why the sky is blue.','Explain how a bill becomes a law.','Explain what gravity is in everyday words.','Explain how the stock market works in plain words.','Explain how electricity gets to your home.','Explain what democracy means to a ten-year-old.','Explain how human memory works.','Explain why we have seasons.'],
 'One-minute persuasive speech':['Persuade your friends to read one book a month.','Convince your class to start a recycling club.','Persuade your parents to let you adopt a pet.','Convince your school to plant a garden.','Persuade people to walk or cycle instead of driving short distances.','Convince your town to build a new library.','Persuade classmates to volunteer one weekend a month.','Convince your school to offer a daily quiet-reading period.','Persuade your team to practise public speaking.','Convince your city to plant more trees.','Persuade students to sleep eight hours every night.','Convince your school to add a coding club.'],
 'Opening statement':['Open a debate on whether school uniforms should be required.','Open a debate on whether social media does more harm than good.','Support a motion that electric cars should replace petrol cars.','Open a debate on whether online learning is better than classrooms.','Support a motion that museums should be free for everyone.','Open a debate on whether space exploration is worth the cost.','Support a motion that every student should learn sign language.','Open a debate on a four-day school week.','Open a debate on whether AI can be truly creative.','Support a motion that school canteens should sell only healthy food.','Open a debate on whether team sports teach more than individual sports.','Support a motion that animals should not be kept in zoos.'],
 '30-second argument summary':['Summarise why reading books is still important.','Summarise the best argument for school uniforms.','Summarise why sleep matters for students.','Summarise the biggest benefit of learning a new language.','Summarise why people should vote.','Summarise your best reason to protect the environment.','Summarise why practice beats talent.','Summarise the main risk of too much screen time.','Summarise why kindness matters in a team.','Summarise the best argument for more outdoor lessons.','Summarise why public libraries still matter.','Summarise your strongest case for studying in groups.'],
 'Unexpected question':['If you could meet any historical figure, who would it be and what would you ask?','What is the best advice you have ever received?','If you could add one subject to school, what would it be?','What would you do with a free day and no limits?','What is one thing technology should never replace?','If you ran the city for a day, what is the first thing you would change?','What is a small habit that could change someone\'s life?','What does being a good leader mean to you?','If you could instantly master one skill, which one and why?','What is one problem you would like to solve in your lifetime?','What is the most useful mistake you have made?','Which is worth more, time or money, and why?']
};
Object.keys(morePrompts).forEach(k=>promptSets[k].push(...morePrompts[k]));
function status(id,msg){const e=$(id);if(e)e.textContent=msg;}
function showTurnPrompt(show){const e=$('voiceTurnPrompt');if(e)e.hidden=!show;}
function showView(name){['practice','debate','progress','assessment'].forEach(v=>{const e=$('voice'+v[0].toUpperCase()+v.slice(1));if(e)e.hidden=v!==name;});if(name==='progress')loadHistory();}
const pairedVoicePositions={ai:['Support AI creativity','Support human creativity'],environment:['Support more parks','Support more shopping malls'],books:['Support printed books','Support tablets'],online:['Support online learning','Support classroom learning'],sports:['Support team sports','Support individual sports'],social:['Support social media','Oppose social media']};
function updateVoicePositions(){const pair=voiceCustom.active?null:pairedVoicePositions[$('voiceTopic').value],side=$('voiceSide');const previous=side.value;side.innerHTML=pair?'<option value="for">'+pair[0]+'</option><option value="against">'+pair[1]+'</option>':'<option value="for">FOR THE MOTION</option><option value="against">AGAINST THE MOTION</option>';side.value=previous;const yours=pair?(previous==='against'?pair[1]:pair[0]):(previous==='against'?'AGAINST THE MOTION':'FOR THE MOTION');const rival=pair?(previous==='against'?pair[0]:pair[1]):(previous==='against'?'FOR THE MOTION':'AGAINST THE MOTION');$('voiceSideHint').textContent='You defend '+yours+'. AI defends '+rival+'.';}
function updateVoiceScoreboard(debate){$('voicePlayerPoints').textContent=Number(debate?.player_score??debate?.playerScore??0);$('voiceOpponentPoints').textContent=Number(debate?.opponent_score??debate?.opponentScore??0);$('voiceOpponentName').textContent=$('voiceRival').selectedOptions[0]?.textContent||'AI OPPONENT';const pair=voiceCustom.active?null:pairedVoicePositions[$('voiceTopic').value],side=$('voiceSide').value;$('voicePlayerSide').textContent=pair?(side==='against'?pair[1]:pair[0]):side.toUpperCase()+' THE MOTION';$('voiceOpponentSide').textContent=pair?(side==='against'?pair[0]:pair[1]):(side==='against'?'FOR':'AGAINST')+' THE MOTION';const history=debate?.scoring_history||state.debateScoringHistory||[];state.debateScoringHistory=history;$('voiceRoundResults').innerHTML=history.length?history.map((x,i)=>'<div class="voice-round-result"><b>Round '+(i+1)+'</b><strong class="'+(x.roundWinner==='PLAYER'?'player-win':x.roundWinner==='OPPONENT'?'opponent-win':'')+'">'+(x.roundWinner==='PLAYER'?'YOU WON':x.roundWinner==='OPPONENT'?'AI WON':'UNDECIDED')+'</strong><small>'+String(x.reason||'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))+'</small></div>').join(''):'No scored rounds yet.';}
async function refreshVoiceXP(){try{const r=await fetch('/api/profile',{cache:'no-store'});const d=await r.json();if(r.ok){const xp=Number(d.profile?.xp)||0;if($('topXp'))$('topXp').textContent=xp.toLocaleString()+' XP';if($('statXp'))$('statXp').textContent=xp.toLocaleString();}}catch(e){}}
$('voiceAssessDebate').addEventListener('click',async()=>{const speech=state.debateTranscript.filter(t=>t.speaker==='player').map(t=>t.text).join(' ');try{await assess(speech,Math.max(10,state.debateSeconds||10),'Completed AI voice debate');}catch(e){status('debateStatus',e.message);}});
function resetVoiceDebate(){state.transcriptionToken++;showTurnPrompt(false);if(state.active)captureStop('debateMicStatus');state.debateId=null;state.debateTranscript=[];state.debateScoringHistory=[];state.debateSeconds=0;state.debateBuffer='';state.liveTranscript='';state.debateSending=false;if(state.debateTypingTimer)clearTimeout(state.debateTypingTimer);$('voiceRival').value='aetheris';$('voiceTopic').value='school';voiceCustom.active=false;voiceCustom.text='';$('voiceCustomTopic').value='';$('voiceFreshIdeas').value='';syncVoiceCustomUi();status('voiceCustomStatus',customHint);$('voiceSide').value='for';$('voiceDifficulty').value='normal';$('debateTranscriptInput').value='';$('voiceDebateSubmit').disabled=true;$('debateLiveTranscript').innerHTML='<p class="voice-empty">Your new debate transcript will appear here.</p>';$('voicePlayerPoints').textContent='0';$('voiceOpponentPoints').textContent='0';$('voiceRoundResults').textContent='Round results will appear here after each exchange.';$('voiceTurnStatus').textContent='SETUP';$('voiceDebateStart').disabled=false;$('voiceDebateEnd').disabled=true;$('voiceDebateReset').disabled=true;$('voiceAssessDebate').disabled=true;$('debatePause').disabled=true;$('debateResume').disabled=true;updateVoicePositions();status('debateStatus','Choose your opponent, topic, position, difficulty and voice, then start a fresh live conversation.');status('debateMicStatus','Microphone not started');$('debateTimer').textContent='00:00';}
$('voiceDebateReset').addEventListener('click',resetVoiceDebate);
const voiceCustom={active:false,text:''};
document.querySelectorAll('[data-voice-view]').forEach(b=>b.addEventListener('click',()=>{const name=b.dataset.voiceView;showView(name);const target=$('voice'+name[0].toUpperCase()+name.slice(1));if(target&&!target.hidden){target.style.scrollMarginTop='84px';requestAnimationFrame(()=>setTimeout(()=>target.scrollIntoView({behavior:'smooth',block:'start'}),60));}}));
const customHint='Type a motion of 8-180 characters, then press USE MY TOPIC. Your AI rival will debate it.';
function syncVoiceCustomUi(){const box=$('voiceCustomBox');if(box)box.classList.toggle('is-active',voiceCustom.active);$('voiceTopic').disabled=voiceCustom.active;updateVoicePositions();}
function cleanCustomTopic(){return $('voiceCustomTopic').value.trim().replace(/\s+/g,' ');}
function voiceTopicPayload(){const typed=cleanCustomTopic();if(!voiceCustom.active&&typed.length>=8&&typed.length<=180){voiceCustom.active=true;voiceCustom.text=typed;syncVoiceCustomUi();}return voiceCustom.active?{topic:'custom',customTopic:voiceCustom.text}:{topic:$('voiceTopic').value};}
$('voiceFreshIdeas').addEventListener('change',()=>{const idea=$('voiceFreshIdeas').value;if(idea)$('voiceCustomTopic').value=idea;});
$('voiceUseCustomTopic').addEventListener('click',()=>{if(state.debateId){status('voiceCustomStatus','Finish this debate, then press NEW DEBATE / RESET before changing the topic.');return;}const topic=cleanCustomTopic();if(topic.length<8||topic.length>180){status('voiceCustomStatus','Your topic must be between 8 and 180 characters.');return;}voiceCustom.active=true;voiceCustom.text=topic;syncVoiceCustomUi();status('voiceCustomStatus','Custom debate ready: "'+topic+'". Choose your position, then press START LIVE CONVERSATION.');});
$('voiceClearCustomTopic').addEventListener('click',()=>{if(state.debateId){status('voiceCustomStatus','Finish this debate, then press NEW DEBATE / RESET before changing the topic.');return;}voiceCustom.active=false;voiceCustom.text='';$('voiceCustomTopic').value='';$('voiceFreshIdeas').value='';syncVoiceCustomUi();status('voiceCustomStatus','Using the suggested topic list again.');});
$('voiceTopic').addEventListener('change',updateVoicePositions);updateVoicePositions();initVoicePreferences();
function timeText(n){n=Math.max(0,Math.floor(n));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');}
function seconds(){return state.elapsed+(state.active&&!state.paused?(Date.now()-state.started)/1000:0);}
function tick(){const id=state.mode==='practice'?'practiceTimer':state.mode==='debate'?'debateTimer':'assessmentTimer';if($(id))$(id).textContent=timeText(seconds());}
function timerStart(){if(state.timer)clearInterval(state.timer);state.timer=setInterval(tick,250);}
function timerStop(){if(state.timer)clearInterval(state.timer);state.timer=null;tick();}
function setWave(live){const id=state.mode==='practice'?'practiceWave':state.mode==='debate'?'debateWave':'assessmentWave';const el=$(id);if(el)el.classList.toggle('is-live',!!live);}
function releaseMic(){cancelAnimationFrame(state.raf);if(state.stream){state.stream.getTracks().forEach(t=>t.stop());state.stream=null;}if(state.audioContext){state.audioContext.close().catch(()=>{});state.audioContext=null;}state.analyser=null;setWave(false);}
async function micPermission(statusId){if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){status(statusId,'Microphone access is unavailable. Type your speech below.');return;}try{let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:{ideal:true},noiseSuppression:{ideal:true},autoGainControl:{ideal:true}}});}catch(firstError){stream=await navigator.mediaDevices.getUserMedia({audio:true});}state.stream=stream;const Ctx=window.AudioContext||window.webkitAudioContext;if(Ctx){if(!state.audioContext||state.audioContext.state==='closed')state.audioContext=new Ctx();if(state.audioContext.state==='suspended')await state.audioContext.resume();const source=state.audioContext.createMediaStreamSource(state.stream);state.analyser=state.audioContext.createAnalyser();state.analyser.fftSize=1024;state.analyser.smoothingTimeConstant=.18;source.connect(state.analyser);animateWave();}const track=state.stream.getAudioTracks()[0];if(track){const settings=track.getSettings?track.getSettings():{};status(statusId,'Microphone ready'+(settings.sampleRate?' · '+settings.sampleRate+' Hz':'')+'. Speak naturally.');}}catch(e){state.stream=null;status(statusId,e.name==='NotAllowedError'?'Microphone permission denied. Allow microphone access in your browser.':'Microphone unavailable. Check your input device or type instead.');}}
function animateWave(){if(!state.analyser)return;const id=state.mode==='practice'?'practiceWave':state.mode==='debate'?'debateWave':'assessmentWave',bars=document.querySelectorAll('#'+id+' i'),data=new Uint8Array(state.analyser.frequencyBinCount);const draw=()=>{if(!state.analyser||!state.active||state.paused)return;state.analyser.getByteFrequencyData(data);bars.forEach((bar,i)=>{bar.style.height=(8+(data[i%data.length]||0)/255*42)+'px';});state.raf=requestAnimationFrame(draw);};cancelAnimationFrame(state.raf);draw();}
function recognitionLanguage(){return $('voiceLanguage')?.value||'en-IN';}
function recognitionStart(target,statusId){
 const C=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!C){status(statusId,'Speech recognition is unsupported in this browser. Type your speech below.');return;}
 const rec=new C();state.recognition=rec;rec.lang=recognitionLanguage();rec.continuous=true;rec.interimResults=true;rec.maxAlternatives=3;
 let baseText=$(target).value||'';
 rec.onresult=e=>{const parts=[];let confidence=1;for(let i=0;i<e.results.length;i++){const result=e.results[i],alt=result&&result[0];if(alt&&alt.transcript)parts.push(alt.transcript.trim());if(alt&&Number.isFinite(alt.confidence)&&alt.confidence>0)confidence=Math.min(confidence,alt.confidence);}const recognized=parts.join(' ').replace(/\s+/g,' ').trim();$(target).value=(baseText+' '+recognized).trim().slice(0,12000);if(confidence<.45)status(statusId,'Low-confidence recognition. Review and correct the transcript before assessment.');else status(statusId,'Transcribing in '+recognitionLanguage()+'. Review the text for accuracy before assessment.');};
 rec.onerror=e=>{status(statusId,e.error==='not-allowed'||e.error==='service-not-allowed'?'Microphone permission denied. Allow microphone access in browser settings.':e.error==='audio-capture'?'No microphone input was detected. Check the selected microphone.':'Speech recognition issue ('+e.error+'). Review the transcript or try another language.');if(['not-allowed','service-not-allowed','audio-capture'].includes(e.error)){state.recognition=null;rec.onend=null;}};
 rec.onend=()=>{if(state.active&&!state.paused&&state.recognition===rec){baseText=$(target).value||baseText;try{rec.start();}catch(e){status(statusId,'Speech recognition stopped. Press Resume or check your microphone.');}}};
 try{rec.start();status(statusId,'Listening in '+recognitionLanguage()+'. Review the words before assessment.');}catch(e){status(statusId,'Could not start recognition. Type your speech instead.');}
}
function stopRecognition(){const r=state.recognition;state.recognition=null;if(r){r.onresult=null;r.onerror=null;r.onend=null;try{r.stop();}catch(e){}}}
function interruptAI(){if(!state.aiSpeaking)return;state.aiSpeaking=false;state.speechToken++;if(state.speechKeepAlive){clearInterval(state.speechKeepAlive);state.speechKeepAlive=null;}if(state.audioPlayer){state.audioPlayer.pause();state.audioPlayer=null;}if(state.audioObjectUrl){URL.revokeObjectURL(state.audioObjectUrl);state.audioObjectUrl=null;}state.audioSegments=[];state.audioSegmentIndex=0;if(window.speechSynthesis)speechSynthesis.cancel();$('voiceTurnStatus').textContent='AI SPEAKING STOPPED';status('debateStatus','AI speech stopped. Finish your argument, then press SUBMIT ARGUMENT.');debateRecognitionStart();}
function startBargeMonitor(){cancelAnimationFrame(state.bargeRaf);}
async function transcribeLiveRecording(chunk){
 const token=state.transcriptionToken;
 if(!chunk||chunk.size<700)return;
 const mimeType=(chunk.type||state.recorder?.mimeType||'audio/webm').split(';')[0].toLowerCase();
 try{
  const audioB64=await blobToBase64(chunk);
  const ext=mimeType.includes('ogg')?'ogg':mimeType.includes('mp4')?'mp4':mimeType.includes('mpeg')?'mp3':mimeType.includes('wav')?'wav':'webm';
  const language=(recognitionLanguage()||'en-IN').split('-')[0].toLowerCase();
  const response=await fetch('/api/transcribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({audioB64,mimeType,filename:'voxora-speech-chunk.'+ext,language,prompt:'Transcribe only the audible speech in this short audio segment verbatim. Preserve the exact words and order. Do not summarize, translate or invent words.'})});
  const data=await response.json();
  if(token!==state.transcriptionToken)return;
  if(!response.ok)throw new Error(data.error||'Transcription request failed.');
  const words=String(data.transcript||'').trim();
  state.transcriptionError=null;
  if(words){
   state.liveTranscript=[state.liveTranscript,words].filter(Boolean).join(' ').trim().slice(0,12000);
   const target=state.transcriptTarget||'debateTranscriptInput';
   const statusId=state.transcriptStatusId||'debateMicStatus';
   if($(target))$(target).value=state.liveTranscript;
   if(state.mode==='debate'){
    state.debateBuffer=state.liveTranscript;
    $('voiceDebateSubmit').disabled=state.liveTranscript.trim().length<8;
    $('voiceTurnStatus').textContent='YOUR TURN · LIVE TRANSCRIPT';
   }
   status(statusId,'Transcribing live · '+(state.mode==='debate'?'your debate words are appearing as you speak.':'your spoken words are appearing in the text box.'));
  }
 }catch(e){
  if(token!==state.transcriptionToken)return;
  state.transcriptionError=e.message||'Live transcription failed.';
  status(state.transcriptStatusId||'debateMicStatus','Transcription issue: '+state.transcriptionError+' Your recording is retained; try speaking again or type your words.');
 }
}
function startAudioTranscription(target,statusId){
 if(!state.stream||!window.MediaRecorder)return false;
 try{
  const candidates=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus'];
  const mime=candidates.find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'';
  state.transcriptionToken++;state.transcriptTarget=target;state.transcriptStatusId=statusId;
  state.liveTranscript=$(target)?.value||'';
  if(state.mode==='debate'){state.liveTranscriptBase=state.liveTranscript;state.debateBuffer=state.liveTranscript;}
  state.audioChunks=[];state.transcriptionError=null;state.transcriptionQueue=Promise.resolve();
  const startSegment=()=>{
   if(!state.active||state.paused||state.aiSpeaking||state.debateSending||!state.stream)return;
   try{
    const chunks=[];
    const rec=mime?new MediaRecorder(state.stream,{mimeType:mime}):new MediaRecorder(state.stream);
    state.recorder=rec;
    let voicedFrames=0,checkedFrames=0,activityTimer=null;
    const sampleActivity=()=>{
     if(!state.analyser)return;
     const samples=new Uint8Array(state.analyser.fftSize);
     state.analyser.getByteTimeDomainData(samples);
     let energy=0,peak=0;
     for(let i=0;i<samples.length;i++){const v=Math.abs((samples[i]-128)/128);energy+=v*v;if(v>peak)peak=v;}
     const rms=Math.sqrt(energy/samples.length);
     checkedFrames++;
     if(rms>0.022&&peak>0.065)voicedFrames++;
    };
    rec.ondataavailable=e=>{if(e.data&&e.data.size>700)chunks.push(e.data);};
    rec.onerror=()=>{if(activityTimer)clearInterval(activityTimer);status(statusId,'Microphone recording failed. Check microphone permission and try again.');};
    rec.onstop=()=>{
     if(activityTimer)clearInterval(activityTimer);
     if(state.recorder===rec)state.recorder=null;
     const type=(rec.mimeType||mime||'audio/webm').split(';')[0];
     const segment=new Blob(chunks,{type});
     // Ignore silence and very low-level background noise: Whisper can hallucinate phrases such as “thank you” from empty clips.
     if(segment.size>700&&voicedFrames>=4){
      state.transcriptionQueue=state.transcriptionQueue.then(()=>transcribeLiveRecording(segment));
     }else if(state.active&&!state.paused&&state.mode!=='debate'){
      status(statusId,'Listening… no clear speech detected yet.');
     }
     if(state.active&&!state.paused&&!state.aiSpeaking&&!state.debateSending&&state.stream)setTimeout(startSegment,100);
     else status(statusId,'Finishing your last speech segment…');
    };
    rec.start();
    activityTimer=setInterval(sampleActivity,100);
    state.recorderTimer=setTimeout(()=>{if(rec.state==='recording')try{rec.stop();}catch(e){}},6000);
   }catch(e){state.recorder=null;status(statusId,'Could not start microphone recording: '+(e.message||'try again.'));}
  };
  startSegment();
  status(statusId,'Microphone is live. Your speech is transcribed every few seconds…');
  return true;
 }catch(e){state.recorder=null;status(statusId,'Could not start mobile audio recording: '+(e.message||'try again.'));return false;}
}
function debateRecognitionStart(){
 if(!state.active||state.paused||state.aiSpeaking||state.debateSending||state.recorder)return;
 if(!state.stream){status('debateMicStatus','Microphone unavailable. Type your argument or allow microphone access.');return;}
 stopRecognition();
 if(!startAudioTranscription('debateTranscriptInput','debateMicStatus'))recognitionStart('debateTranscriptInput','debateMicStatus');
 $('voiceDebateSubmit').textContent='SUBMIT ARGUMENT';
 $('voiceDebateSubmit').disabled=false;
}
async function blobToBase64(blob){
 return await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result||'').split(',')[1]||'');reader.onerror=()=>reject(new Error('Could not read the audio recording.'));reader.readAsDataURL(blob);});
}
async function transcribeDebateRecording(){
 let recorder=state.recorder;
 if(recorder&&recorder.state==='recording'){
  await new Promise(resolve=>{const prior=recorder.onstop;recorder.onstop=e=>{if(prior)prior(e);resolve();};try{recorder.stop();}catch(e){resolve();}});
 }
 const blob=state.debateAudioBlob;
 if(!blob||blob.size<1000)throw new Error('No clear audio was recorded. Please speak for a little longer and try again.');
 const audioB64=await blobToBase64(blob);
 const mimeType=(blob.type||'audio/webm').split(';')[0];
 const filename=mimeType.includes('ogg')?'voxora-argument.ogg':mimeType.includes('mp4')?'voxora-argument.mp4':'voxora-argument.webm';
 const language=(recognitionLanguage()||'en-IN').split('-')[0].toLowerCase();
 const response=await fetch('/api/transcribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({audioB64,mimeType,filename,language,prompt:'Transcribe the spoken words exactly. Preserve every word, contractions, numbers, names and sentence order. Do not summarize, paraphrase or add words.'})});
 const data=await response.json();
 if(!response.ok)throw new Error(data.error||'Audio transcription failed.');
 const transcript=String(data.transcript||'').trim();
 if(!transcript)throw new Error('No speech was detected. Please try again.');
 state.debateBuffer=transcript;
 $('debateTranscriptInput').value=transcript.slice(0,1400);
 $('voiceDebateSubmit').textContent='SUBMIT ARGUMENT';
 $('voiceDebateSubmit').disabled=transcript.length<8;
 state.debateAudioBlob=null;
 status('debateMicStatus','AI transcription complete. Review every word and correct anything needed before submitting.');
 status('debateStatus','Your recorded speech has been transcribed. Review or edit the text, then press SUBMIT ARGUMENT to send it to the AI.');
 $('voiceTurnStatus').textContent='TRANSCRIPT READY · REVIEW BEFORE SUBMITTING';
}
async function sendDebateUtterance(){
 if(!state.debateId||state.debateSending)return;
 state.debateSending=true;
 if(false){
  state.debateSending=true;$('voiceDebateSubmit').disabled=true;status('debateStatus','Transcribing your recording with AI speech recognition…');
  try{await transcribeDebateRecording();}
  catch(e){status('debateStatus',e.message+' Your recording is retained where possible; press TRANSCRIBE & REVIEW to retry.');$('voiceDebateSubmit').disabled=false;}
  finally{state.debateSending=false;}
  return;
 }
 if(state.recorder&&state.recorder.state==='recording'){
  const activeRecorder=state.recorder;
  $('voiceDebateSubmit').disabled=true;
  status('debateStatus','Finishing your live transcript…');
  await new Promise(resolve=>{const prior=activeRecorder.onstop;activeRecorder.onstop=e=>{if(prior)prior(e);resolve();};try{activeRecorder.stop();}catch(e){resolve();}});
 }
 await state.transcriptionQueue;
 const text=(state.debateBuffer||$('debateTranscriptInput').value||'').trim();
 if(text.length<8){state.debateSending=false;$('voiceDebateSubmit').disabled=true;debateRecognitionStart();return;}
 state.debateSending=true;state.debateBuffer='';state.liveTranscript='';
 if(state.debateSilenceTimer)clearTimeout(state.debateSilenceTimer);
 state.debateSilenceTimer=null;stopRecognition();
 $('voiceDebateSubmit').disabled=true;$('debateTranscriptInput').value='';
 showTurnPrompt(false);$('voiceTurnStatus').textContent='AI THINKING';
 status('debateStatus','Your reviewed argument is being added to the live debate…');
 try{
  const d=await debateRequest({action:'turn',debateId:state.debateId,argument:text});
  state.debateTranscript=d.debate.transcript||state.debateTranscript;
  state.debateScoringHistory=d.debate.scoring_history||state.debateScoringHistory;
  addEntry('YOU',text);addEntry(d.character||'AI OPPONENT',d.reply);updateVoiceScoreboard(d.debate);
  $('voiceTurnStatus').textContent='AI RESPONDING';
  status('debateStatus',d.coachTip||'Your argument was submitted. The AI is responding.');
  state.debateSending=false;speak(d.reply);
 }catch(e){
  $('debateTranscriptInput').value=text;state.debateBuffer=text;state.liveTranscript=text;state.liveTranscriptBase=text;state.debateSending=false;
  $('voiceDebateSubmit').textContent='SUBMIT ARGUMENT';$('voiceDebateSubmit').disabled=false;
  status('debateStatus',e.message+' Your words are preserved. Edit the transcript and press SUBMIT ARGUMENT to retry.');
  if(!state.aiSpeaking)debateRecognitionStart();
 }
}
async function captureStart(mode,target,statusId){unlockVoiceAudio();if(mode==='debate')showTurnPrompt(false);state.mode=mode;state.active=true;state.paused=false;state.started=Date.now();state.elapsed=0;await micPermission(statusId);if(mode==='debate'){status(statusId,state.stream?'Microphone ready · '+recognitionLanguage()+' · waiting for the AI opening.':'Microphone unavailable. Type your argument, then submit it.');startBargeMonitor();}else if(state.stream){if(!startAudioTranscription(target,statusId))recognitionStart(target,statusId);}else recognitionStart(target,statusId);setWave(!!state.stream);timerStart();}
async function capturePause(statusId){if(!state.active||state.paused)return;state.elapsed=seconds();state.paused=true;const recorder=state.recorder;if(recorder&&recorder.state==='recording'){await new Promise(resolve=>{const prior=recorder.onstop;recorder.onstop=e=>{if(prior)prior(e);resolve();};try{recorder.stop();}catch(e){resolve();}});await state.transcriptionQueue;}stopRecognition();cancelAnimationFrame(state.bargeRaf);if(state.debateSilenceTimer)clearTimeout(state.debateSilenceTimer);state.debateSilenceTimer=null;state.speechToken++;state.aiSpeaking=false;if(state.audioPlayer){state.audioPlayer.pause();state.audioPlayer=null;}if(state.audioObjectUrl){URL.revokeObjectURL(state.audioObjectUrl);state.audioObjectUrl=null;}state.audioSegments=[];state.audioSegmentIndex=0;if(state.speechKeepAlive){clearInterval(state.speechKeepAlive);state.speechKeepAlive=null;}if(window.speechSynthesis)speechSynthesis.cancel();releaseMic();timerStop();status(statusId,'Paused. Resume when ready.');}
async function captureResume(target,statusId){if(!state.active||!state.paused)return;unlockVoiceAudio();await state.transcriptionQueue;state.paused=false;state.started=Date.now();await micPermission(statusId);if(state.mode==='debate'){startBargeMonitor();if(!state.aiSpeaking)debateRecognitionStart();}else if(state.stream){if(!startAudioTranscription(target,statusId))recognitionStart(target,statusId);}else recognitionStart(target,statusId);setWave(!!state.stream);timerStart();}
function captureStop(statusId){const s=Math.round(seconds());state.elapsed=s;state.active=false;state.paused=false;if(state.recorder&&state.recorder.state==='recording')try{state.recorder.stop();}catch(e){}stopRecognition();cancelAnimationFrame(state.bargeRaf);if(state.debateSilenceTimer)clearTimeout(state.debateSilenceTimer);state.debateSilenceTimer=null;state.speechToken++;state.aiSpeaking=false;if(state.audioPlayer){state.audioPlayer.pause();state.audioPlayer=null;}if(state.audioObjectUrl){URL.revokeObjectURL(state.audioObjectUrl);state.audioObjectUrl=null;}state.audioSegments=[];state.audioSegmentIndex=0;if(state.speechKeepAlive){clearInterval(state.speechKeepAlive);state.speechKeepAlive=null;}if(window.speechSynthesis)speechSynthesis.cancel();releaseMic();timerStop();status(statusId,'Stopped · '+s+' seconds. Review your transcript.');return s;}
async function stopCaptureAndFlush(statusId){const recorder=state.recorder;let stopped=Promise.resolve();if(recorder&&recorder.state==='recording'){stopped=new Promise(resolve=>{const prior=recorder.onstop;recorder.onstop=e=>{if(prior)prior(e);resolve();};});}const duration=captureStop(statusId);await stopped;await state.transcriptionQueue;return duration;}
function updateVoicePreferenceStatus(){const mobileVoiceOnly=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent||'');const gender=mobileVoiceOnly?'female':($('voiceGender')?.value||'female'),voice=gender==='male'?'Daniel':'Hannah';status('voicePreferenceStatus','Groq cloud voice selected: '+voice+' · '+gender+' voice · AI-generated speech.');}
function initVoicePreferences(){const mobileVoiceOnly=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent||'');try{const savedGender=localStorage.getItem('voxora_voice_gender'),savedLanguage=localStorage.getItem('voxora_voice_language');if(mobileVoiceOnly){const maleOption=$('voiceGender')?.querySelector('option[value="male"]');if(maleOption)maleOption.remove();$('voiceGender').value='female';localStorage.setItem('voxora_voice_gender','female');}else if(savedGender&&['female','male'].includes(savedGender))$('voiceGender').value=savedGender;if(savedLanguage&&['en-IN','en-US','en-GB'].includes(savedLanguage))$('voiceLanguage').value=savedLanguage;}catch(e){}$('voiceGender').addEventListener('change',()=>{if(mobileVoiceOnly)$('voiceGender').value='female';try{localStorage.setItem('voxora_voice_gender',mobileVoiceOnly?'female':$('voiceGender').value);}catch(e){}updateVoicePreferenceStatus();});$('voiceLanguage').addEventListener('change',()=>{try{localStorage.setItem('voxora_voice_language',$('voiceLanguage').value);}catch(e){}updateVoicePreferenceStatus();});$('voiceTestVoice').addEventListener('click',()=>{unlockVoiceAudio();speak('Hello! This is a preview of your selected VOXORA AI-generated coach voice.');});updateVoicePreferenceStatus();}
function unlockVoiceAudio(){try{const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;if(!state.audioContext||state.audioContext.state==='closed')state.audioContext=new Ctx();if(state.audioContext.state==='suspended')state.audioContext.resume().catch(()=>{});}catch(e){}}
async function speak(text,onend){showTurnPrompt(false);unlockVoiceAudio();const token=++state.speechToken;state.aiSpeaking=false;if(state.audioPlayer){state.audioPlayer.pause();state.audioPlayer=null;}if(state.audioObjectUrl){URL.revokeObjectURL(state.audioObjectUrl);state.audioObjectUrl=null;}state.audioSegments=[];state.audioSegmentIndex=0;if(window.speechSynthesis)speechSynthesis.cancel();stopRecognition();state.aiSpeaking=true;const gender=$('voiceGender')?.value||'female',voice=gender==='male'?'Daniel':'Hannah';status('voicePreferenceStatus','Generating '+voice+' cloud voice…');const finish=(error)=>{if(token!==state.speechToken)return;state.aiSpeaking=false;if(state.audioPlayer){state.audioPlayer.pause();state.audioPlayer=null;}if(state.audioObjectUrl){URL.revokeObjectURL(state.audioObjectUrl);state.audioObjectUrl=null;}state.audioSegments=[];if(error)status('voicePreferenceStatus',error);if(state.mode==='debate'&&state.active&&!state.paused){showTurnPrompt(true);$('voiceTurnStatus').textContent="IT'S YOUR TURN NOW";status('debateStatus',error?"IT'S YOUR TURN NOW — voice playback failed. You can still speak your argument.":"IT'S YOUR TURN NOW — speak your argument. Your words will appear automatically in the text box.");debateRecognitionStart();}if(onend)onend();};const playNext=async()=>{if(token!==state.speechToken)return;if(state.audioSegmentIndex>=state.audioSegments.length){finish('');return;}try{const encoded=state.audioSegments[state.audioSegmentIndex++],raw=atob(encoded),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)throw new Error('Audio playback is not supported on this browser.');if(!state.audioContext||state.audioContext.state==='closed')state.audioContext=new Ctx();const ctx=state.audioContext;if(ctx.state==='suspended')await ctx.resume();if(ctx.state!=='running')throw new Error('Browser audio is not active. Click the page once and retry the voice.');const buffer=await ctx.decodeAudioData(bytes.buffer.slice(0));if(token!==state.speechToken)return;const source=ctx.createBufferSource();source.buffer=buffer;source.connect(ctx.destination);state.audioPlayer={pause:()=>{try{source.stop();}catch(e){}}};source.onended=()=>{if(token!==state.speechToken)return;state.audioPlayer=null;playNext();};source.start(0);}catch(e){finish(e.message||'Cloud audio playback failed on this device.');}};try{const response=await fetch('/api/speak',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:String(text||'').slice(0,2400),gender})});if(token!==state.speechToken)return;if(!response.ok){let message='Cloud voice could not be generated.';try{const data=await response.json();message=data.error||message;}catch(e){}throw new Error(message);}const data=await response.json();if(!Array.isArray(data.chunks)||!data.chunks.length)throw new Error('The voice provider returned no audio.');state.audioSegments=data.chunks;status('voicePreferenceStatus','Playing '+voice+' cloud AI voice · AI-generated speech.');playNext();}catch(error){const fallback=window.speechSynthesis;if(fallback&&typeof window.SpeechSynthesisUtterance==='function'&&token===state.speechToken){try{fallback.cancel();const utterance=new SpeechSynthesisUtterance(String(text||''));utterance.lang=recognitionLanguage()||'en-IN';utterance.rate=0.96;const voices=fallback.getVoices?fallback.getVoices():[];const isMobile=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent||'');let preferred;if(isMobile){utterance.pitch=gender==='male'?0.68:1.18;const language=utterance.lang.toLowerCase();const languageVoices=voices.filter(v=>v.lang&&((v.lang.toLowerCase()===language)||(v.lang.toLowerCase().split('-')[0]===language.split('-')[0])));const pool=languageVoices.length?languageVoices:voices.filter(v=>v.lang&&v.lang.toLowerCase().startsWith('en'));const femaleName=/(^|[^a-z])(female|woman|zira|samantha|victoria|karen|susan|hazel|aria|jenny|libby|sonia|heera|priya|neerja|veena)(?=$|[^a-z])/i;const maleName=/(^|[^a-z])(male|man|david|mark|guy|james|daniel|fred|george|rishi|prabhat|madhur|hemant|aarav|liam|ryan)(?=$|[^a-z])/i;const matcher=gender==='male'?maleName:femaleName;const genderMatch=pool.find(v=>matcher.test(v.name||''));if(gender==='male'){preferred=genderMatch;if(!preferred){status('voicePreferenceStatus','A true male voice is not installed on this phone. Install an English male text-to-speech voice in your phone settings, or try again when the VOXORA cloud male voice is available.');finish('');return;}}else{preferred=genderMatch||pool[0]||voices[0];}}else{const desktopPool=voices.filter(v=>v.lang&&v.lang.toLowerCase().startsWith('en'));const desktopMaleName=/(^|[^a-z])(male|man|david|mark|guy|james|daniel|fred|george|rishi|prabhat|madhur|hemant|aarav|liam|ryan)(?=$|[^a-z])/i;const desktopFemaleName=/(^|[^a-z])(female|woman|zira|samantha|victoria|karen|susan|hazel|aria|jenny|libby|sonia|heera|priya|neerja|veena)(?=$|[^a-z])/i;const desktopMatcher=gender==='male'?desktopMaleName:desktopFemaleName;preferred=desktopPool.find(v=>desktopMatcher.test(v.name||''))||voices.find(v=>desktopMatcher.test(v.name||''));if(!preferred){status('voicePreferenceStatus','A distinct '+gender+' voice is not installed on this desktop. Install a male and female English text-to-speech voice in your system voice settings, then try again.');finish('');return;}utterance.pitch=1;}if(preferred)utterance.voice=preferred;utterance.onend=()=>finish('');utterance.onerror=()=>finish(error.message||'Cloud and browser voice playback both failed.');status('voicePreferenceStatus',isMobile?'This is a preview of your selected VOXORA AI-generated coach voice.':'Cloud voice unavailable. Using this device built-in voice instead.');fallback.speak(utterance);return;}catch(fallbackError){}}finish(error.message||'Cloud voice playback failed.');}}
function escapeHtml(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function sessionId(){return window.crypto&&crypto.randomUUID?crypto.randomUUID():'voice_'+Date.now()+'_'+Math.random().toString(36).slice(2,10);}
async function assess(text,duration,exercise){
 if(String(text||'').trim().length<40)throw new Error('Please provide at least 40 characters of speech.');
 status(state.mode==='debate'?'debateStatus':state.mode==='assessment'?'assessmentStatus':'practiceStatus','Analysing your speech transcript…');
 const r=await fetch('/api/voice-assess',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sessionId:sessionId(),transcript:text,durationSeconds:Math.max(10,Math.min(900,duration||10)),exercise:exercise})});
 const d=await r.json();if(!r.ok)throw new Error(d.error||'Assessment failed.');renderAssessment(d.assessment);showView('assessment');return d.assessment;
}
function renderAssessment(row){
 state.lastAssessment=row;const a=row.assessment||{},m=row.metrics||{},scores=a.scores||{},names=[['pace','Pace'],['clarity','Clarity'],['fluency','Fluency'],['structure','Structure'],['delivery','Delivery']];
 const cards=names.map(x=>'<div class="assessment-metric"><b>'+Math.round(Number(scores[x[0]])||0)+'/100</b><small>'+x[1]+'</small><div class="assessment-bar"><i style="width:'+Math.max(0,Math.min(100,Number(scores[x[0]])||0))+'%"></i></div></div>').join('');
 const list=(xs)=> (xs||[]).map(x=>'<li>'+escapeHtml(x)+'</li>').join('');
 const fillers=Object.entries(m.fillerCounts||{}).map(x=>'<li>'+escapeHtml(x[0])+': <b>'+Number(x[1])+'</b></li>').join('');
 $('assessmentDashboard').innerHTML='<div class="assessment-hero"><div class="assessment-score"><b>'+Math.round(Number(a.overallScore)||0)+'</b><small>OUT OF 100</small></div><div><h3>Speaking score</h3><p>'+escapeHtml(a.summary)+'</p><button class="text-btn" type="button" id="assessmentSpeakFeedback">HEAR COACH FEEDBACK</button></div></div><div class="assessment-metrics">'+cards+'</div><div class="voice-progress-stats"><div class="voice-progress-stat"><small>ESTIMATED WPM</small><b>'+Number(m.wordsPerMinute||0)+'</b></div><div class="voice-progress-stat"><small>FILLER WORDS</small><b>'+Number(m.fillerTotal||0)+'</b></div><div class="voice-progress-stat"><small>WORD COUNT</small><b>'+Number(m.wordCount||0)+'</b></div></div><div class="assessment-detail-grid"><div class="assessment-detail"><h3>Strengths</h3><ul>'+list(a.strengths)+'</ul></div><div class="assessment-detail"><h3>Areas to improve</h3><ul>'+list(a.improvements)+'</ul></div><div class="assessment-detail"><h3>Filler word count</h3><ul>'+fillers+'</ul></div><div class="assessment-detail"><h3>Speech structure</h3><p>'+Object.entries(a.structure||{}).map(x=>'<b>'+escapeHtml(x[0])+':</b> '+escapeHtml(x[1])).join('<br>')+'</p></div></div><div class="assessment-recommendations"><h3>Three actions for your next session</h3><ol>'+list(a.recommendations)+'</ol></div><div class="voice-disclosure"><strong>Measurement limits:</strong> WPM is approximate from the browser session timer. Filler counts are transcript matches. Pause duration, pronunciation, volume, pitch and acoustic delivery were not measured. Delivery coaching is inferred from wording, not vocal sound. No audio recording is uploaded or stored.</div>';
}
async function loadHistory(){
 const list=$('voiceHistoryList');if(!list)return;list.innerHTML='<p class="voice-empty">Loading your private speaking history…</p>';
 try{const r=await fetch('/api/voice-history');const d=await r.json();if(!r.ok)throw new Error(d.error||'History unavailable');const rows=d.assessments||[],avg=rows.length?Math.round(rows.reduce((n,x)=>n+Number(x.overall_score||0),0)/rows.length):0;
 const newest=rows[0],oldest=rows[rows.length-1],paceDelta=rows.length>1?Number(newest.words_per_minute)-Number(oldest.words_per_minute):null,fillerDelta=rows.length>1?Number(newest.filler_total)-Number(oldest.filler_total):null,structureDelta=rows.length>1?Number(newest.assessment?.scores?.structure||0)-Number(oldest.assessment?.scores?.structure||0):null;
 $('voiceProgressStats').innerHTML='<div class="voice-progress-stat"><small>PRACTICE SESSIONS</small><b>'+rows.length+'</b></div><div class="voice-progress-stat"><small>AVERAGE SCORE</small><b>'+avg+'</b></div><div class="voice-progress-stat"><small>LATEST SCORE</small><b>'+(newest?newest.overall_score:'—')+'</b></div><div class="voice-progress-stat"><small>PACE CHANGE · WPM</small><b>'+(paceDelta===null?'Need 2':(paceDelta>0?'+':'')+paceDelta)+'</b></div><div class="voice-progress-stat"><small>FILLER CHANGE</small><b>'+(fillerDelta===null?'Need 2':(fillerDelta>0?'+':'')+fillerDelta)+'</b></div><div class="voice-progress-stat"><small>STRUCTURE SCORE CHANGE</small><b>'+(structureDelta===null?'Need 2':(structureDelta>0?'+':'')+structureDelta)+'</b></div>';
 $('voiceHistoryChart').innerHTML=rows.length?rows.slice(0,12).reverse().map(x=>'<div class="voice-chart-col"><b>'+Number(x.overall_score)+'</b><div class="voice-chart-bar" style="height:'+Math.max(4,Number(x.overall_score))+'px"></div><small>'+new Date(x.created_at).toLocaleDateString()+'</small></div>').join(''):'<p class="voice-empty">Complete an assessment to start your progress chart.</p>';
 list.innerHTML=rows.length?rows.map(x=>'<div class="voice-history-row"><div><b>'+escapeHtml(x.exercise)+'</b><small>'+new Date(x.created_at).toLocaleString()+' · '+Number(x.words_per_minute)+' estimated WPM · '+Number(x.filler_total)+' fillers</small></div><strong>'+Number(x.overall_score)+'/100</strong><button class="text-btn" data-delete-assessment="'+Number(x.id)+'" type="button">DELETE</button></div>').join(''):'<p class="voice-empty">No speaking assessments saved yet.</p>';
 }catch(e){list.textContent=e.message;}
}
$('practiceStart').addEventListener('click',async()=>{$('practiceTranscript').value='';$('practiceStart').disabled=true;$('practiceStop').disabled=false;$('practicePause').disabled=false;await captureStart('practice','practiceTranscript','practiceStatus');});
$('practicePause').addEventListener('click',()=>{capturePause('practiceStatus');$('practicePause').disabled=true;$('practiceResume').disabled=false;});
$('practiceResume').addEventListener('click',async()=>{await captureResume('practiceTranscript','practiceStatus');$('practicePause').disabled=false;$('practiceResume').disabled=true;});
$('practiceStop').addEventListener('click',async()=>{await stopCaptureAndFlush('practiceStatus');$('practiceStart').disabled=false;$('practiceStop').disabled=true;$('practicePause').disabled=true;$('practiceResume').disabled=true;});
$('practiceAssess').addEventListener('click',async()=>{const b=$('practiceAssess');b.disabled=true;try{await assess($('practiceTranscript').value,state.elapsed||60,$('voiceExercise').value);}catch(e){status('practiceStatus',e.message);}finally{b.disabled=false;}});
$('voiceReadPrompt').addEventListener('click',()=>{if(state.active){status('practiceStatus','Stop your recording before playing the coach voice.');return;}speak($('voicePrompt').textContent);});
const promptQueues={};
function shufflePrompts(a){const r=a.slice();for(let i=r.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]];}return r;}
function nextPrompts(exercise,count){const pool=promptSets[exercise]||promptSets['60-second random topic'];let queue=promptQueues[exercise]||[];const out=[];while(out.length<count){if(!queue.length)queue=shufflePrompts(pool).filter(p=>!out.includes(p));out.push(queue.shift());}promptQueues[exercise]=queue;return out;}
function showPromptChoices(){const box=$('voicePromptChoices'),list=nextPrompts($('voiceExercise').value,5);$('voicePrompt').textContent=list[0];if(!box)return;box.innerHTML='';list.forEach((text,i)=>{const b=document.createElement('button');b.type='button';b.className='voice-prompt-choice'+(i===0?' selected':'');b.textContent=(i+1)+'. '+text;b.addEventListener('click',()=>{box.querySelectorAll('.voice-prompt-choice').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');$('voicePrompt').textContent=text;});box.append(b);});}
$('voiceNewPrompt').addEventListener('click',showPromptChoices);$('voiceNewPromptHint').addEventListener('click',()=> $('voiceNewPrompt').click());
$('voiceExercise').addEventListener('change',showPromptChoices);showPromptChoices();
function addEntry(who,text){const box=$('debateLiveTranscript');if(box.querySelector('.voice-empty'))box.innerHTML='';const item=document.createElement('div');item.className='voice-transcript-item';const b=document.createElement('b');b.textContent=who;const p=document.createElement('p');p.textContent=text;item.append(b,p);box.append(item);box.scrollTop=box.scrollHeight;}
async function debateRequest(body){const r=await fetch('/api/debate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const d=await r.json();if(!r.ok){const S=window.voxoraShield;const err=S?S.apiError(d,'Debate request failed.'):new Error(d.error||'Debate request failed.');if(S&&(err.safety||['SAFETY_UNAVAILABLE','SAFETY_THROTTLED','TURN_IN_PROGRESS'].includes(err.code)))S.handleError(err,'voice',null);throw err;}return d;}
$('voiceDebateStart').addEventListener('click',async()=>{unlockVoiceAudio();const b=$('voiceDebateStart');b.disabled=true;state.transcriptionToken++;state.debateTranscript=[];state.debateSeconds=0;state.debateBuffer='';state.liveTranscript='';$('debateTranscriptInput').value='';$('voiceDebateSubmit').disabled=true;$('debateLiveTranscript').innerHTML='<p class="voice-empty">Starting a fresh conversation…</p>';$('voiceRoundResults').textContent='Round results will appear here after each exchange.';$('voicePlayerPoints').textContent='0';$('voiceOpponentPoints').textContent='0';updateVoicePositions();status('debateStatus','Connecting your microphone and starting the AI opponent…');const micReady=captureStart('debate','debateTranscriptInput','debateMicStatus');try{const d=await debateRequest({action:'start',character:$('voiceRival').value,...voiceTopicPayload(),side:$('voiceSide').value,difficulty:$('voiceDifficulty').value,mode:'voice'});await micReady;state.debateId=d.debate.id;state.debateTranscript=d.debate.transcript||[];state.debateScoringHistory=[];state.debateSeconds=0;$('voiceDebateReset').disabled=true;$('voiceAssessDebate').disabled=true;state.debateBuffer='';$('debateTranscriptInput').value='';$('debateLiveTranscript').innerHTML='';state.debateTranscript.forEach(t=>addEntry(t.speaker==='player'?'YOU':'AI OPPONENT',t.text));updateVoiceScoreboard(d.debate);$('voiceDebateEnd').disabled=false;$('debatePause').disabled=false;$('debateResume').disabled=true;$('voiceTurnStatus').textContent='AI OPENING';status('debateStatus','The AI is speaking. When it finishes, speak your argument. Your speech will appear automatically in the text box as you speak.');speak(d.reply);}catch(e){status('debateStatus',e.message);if(state.active)captureStop('debateMicStatus');b.disabled=false;}});
$('debatePause').addEventListener('click',()=>{capturePause('debateMicStatus');$('debatePause').disabled=true;$('debateResume').disabled=false;});
$('debateResume').addEventListener('click',async()=>{await captureResume('debateTranscriptInput','debateMicStatus');$('debatePause').disabled=false;$('debateResume').disabled=true;});
$('debateTranscriptInput').addEventListener('input',()=>{state.debateBuffer=$('debateTranscriptInput').value.trim();if(!state.recorder&&!state.debateAudioBlob)$('voiceDebateSubmit').textContent='SUBMIT ARGUMENT';$('voiceDebateSubmit').disabled=state.debateBuffer.length<8;if(state.debateBuffer.length){$('voiceTurnStatus').textContent='ARGUMENT READY TO SUBMIT';status('debateStatus','Review your argument. Press SUBMIT ARGUMENT when you are ready for the AI to respond.');}});
$('voiceDebateSubmit').addEventListener('click',()=>sendDebateUtterance());
$('voiceDebateEnd').addEventListener('click',async()=>{if(!state.debateId)return;if(state.recorder&&state.recorder.state==='recording'){status('debateStatus','Your microphone is still recording. Press SUBMIT ARGUMENT to finish the live transcript before ending the debate.');$('voiceDebateSubmit').focus();return;}const unsubmitted=(state.debateBuffer||$('debateTranscriptInput').value||'').trim();if(unsubmitted.length>=8){status('debateStatus','You have an unsubmitted argument. Press SUBMIT ARGUMENT before ending the debate.');$('voiceDebateSubmit').focus();return;}if(state.active)state.debateSeconds=captureStop('debateMicStatus');$('voiceDebateEnd').disabled=true;status('debateStatus','Final referee is reviewing the complete server-side debate…');try{const pending=(state.debateBuffer||$('debateTranscriptInput').value).trim();if(pending.length>=8){const turn=await debateRequest({action:'turn',debateId:state.debateId,argument:pending});state.debateTranscript=turn.debate.transcript||state.debateTranscript;state.debateScoringHistory=turn.debate.scoring_history||state.debateScoringHistory;addEntry('YOU',pending);addEntry(turn.character||'AI OPPONENT',turn.reply);updateVoiceScoreboard(turn.debate);state.debateBuffer='';$('debateTranscriptInput').value='';}const d=await debateRequest({action:'finish',debateId:state.debateId});updateVoiceScoreboard({playerScore:d.playerScore,opponentScore:d.opponentScore,scoring_history:state.debateScoringHistory});const finalOutcome=d.verdict==='PLAYER'?'YOU WON':d.verdict==='OPPONENT'?'AI OPPONENT WON':'DRAW';$('voiceTurnStatus').textContent='FINAL VERDICT · '+d.verdict;const pWins=Number($('voicePlayerPoints').textContent)||0,oWins=Number($('voiceOpponentPoints').textContent)||0;$('voiceRoundResults').insertAdjacentHTML('afterbegin','<div class="voice-final-verdict"><b>FINAL REFEREE: '+String(d.verdict).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))+'</b><p>'+String(d.reason||'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))+'</p><small>Score points · You '+pWins+' : AI '+oWins+' · XP awarded '+Number(d.xpAwarded||0)+'</small></div>');status('debateStatus','Final verdict: '+finalOutcome+'. '+d.reason+' Score points — You '+pWins+', AI '+oWins+'. XP earned: '+Number(d.xpAwarded||0)+'.');$('voiceDebateStart').disabled=false;$('voiceDebateReset').disabled=false;$('voiceAssessDebate').disabled=state.debateTranscript.filter(t=>t.speaker==='player').map(t=>t.text).join(' ').length<40;state.debateId=null;refreshVoiceXP();}catch(e){status('debateStatus',e.message+' Debate remains active on the server. Retry End Debate.');$('voiceDebateEnd').disabled=false;}});

$('voiceRefreshHistory').addEventListener('click',loadHistory);
$('voiceHistoryList').addEventListener('click',async e=>{const b=e.target.closest('[data-delete-assessment]');if(!b)return;if(!confirm('Delete this assessment and transcript?'))return;const r=await fetch('/api/voice-history',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:b.dataset.deleteAssessment})});const d=await r.json();if(!r.ok){alert(d.error||'Could not delete.');return;}loadHistory();});
$('voiceDeleteAll').addEventListener('click',async()=>{if(!confirm('Delete all your speaking assessments and transcripts?'))return;const r=await fetch('/api/voice-history',{method:'DELETE',headers:{'Content-Type':'application/json'},body:'{}'});const d=await r.json();if(!r.ok){alert(d.error||'Could not delete.');return;}loadHistory();});
$('assessmentDashboard').addEventListener('click',e=>{if(e.target.id!=='assessmentSpeakFeedback')return;if(state.active){status('assessmentStatus','Stop recording before playing the coach feedback.');return;}const row=state.lastAssessment||{};const a=row.assessment||{};speak([a.summary,...(a.strengths||[]),...(a.improvements||[]),...(a.recommendations||[])].filter(Boolean).join('. '));});
$('assessmentMicStart').addEventListener('click',async()=>{$('assessmentTranscript').value='';$('assessmentMicStart').disabled=true;$('assessmentMicStop').disabled=false;$('assessmentMicPause').disabled=false;await captureStart('assessment','assessmentTranscript','assessmentMicStatus');});
$('assessmentMicPause').addEventListener('click',()=>{capturePause('assessmentMicStatus');$('assessmentMicPause').disabled=true;$('assessmentMicResume').disabled=false;});
$('assessmentMicResume').addEventListener('click',async()=>{await captureResume('assessmentTranscript','assessmentMicStatus');$('assessmentMicPause').disabled=false;$('assessmentMicResume').disabled=true;});
$('assessmentMicStop').addEventListener('click',async()=>{const s=await stopCaptureAndFlush('assessmentMicStatus');$('assessmentDuration').value=s;$('assessmentMicStart').disabled=false;$('assessmentMicStop').disabled=true;$('assessmentMicPause').disabled=true;$('assessmentMicResume').disabled=true;});
$('assessmentRun').addEventListener('click',async()=>{if(state.active&&state.mode==='assessment'){$('assessmentDuration').value=await stopCaptureAndFlush('assessmentMicStatus');$('assessmentMicStart').disabled=false;$('assessmentMicStop').disabled=true;$('assessmentMicPause').disabled=true;$('assessmentMicResume').disabled=true;}const b=$('assessmentRun');b.disabled=true;try{await assess($('assessmentTranscript').value,Number($('assessmentDuration').value)||60,'Speaking assessment');}catch(e){status('assessmentStatus',e.message);}finally{b.disabled=false;}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state.active&&!state.paused&&state.mode!=='debate')capturePause(state.mode==='practice'?'practiceStatus':'assessmentMicStatus');if(!document.hidden&&state.mode==='debate'&&state.active&&!state.paused&&state.aiSpeaking&&window.speechSynthesis&&speechSynthesis.paused)speechSynthesis.resume();});
window.addEventListener('beforeunload',()=>{stopRecognition();releaseMic();if(state.audioPlayer)state.audioPlayer.pause();if(state.audioObjectUrl)URL.revokeObjectURL(state.audioObjectUrl);if(window.speechSynthesis)speechSynthesis.cancel();});
})();
