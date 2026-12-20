const rivals=[
{id:'aetheris',name:'Aetheris',role:'The Strategist',level:1,difficulty:'Rookie',emoji:'♟',glow:'#c5a04c',desc:'Plans ahead, connects ideas, and finds the strongest path through an argument.'},
{id:'nyxara',name:'Nyxara',role:'The Skeptic',level:2,difficulty:'Challenger',emoji:'🔮',glow:'#9c70ff',desc:'Questions assumptions, spots loopholes, and tests every claim.'},
{id:'seren',name:'Seren',role:'The Calm Mind',level:3,difficulty:'Adept',emoji:'❄️',glow:'#55d9dc',desc:'Balanced and thoughtful. Finds nuance and considers every perspective.'},
{id:'voltrix',name:'Voltrix',role:'The Provoker',level:4,difficulty:'Expert',emoji:'🔥',glow:'#ff714e',desc:'Bold and witty. Pushes you beyond easy answers with sharp counterpoints.'},
{id:'elyndra',name:'Elyndra',role:'The Scholar',level:5,difficulty:'Master',emoji:'📚',glow:'#f0c36a',desc:'Evidence-minded and curious, brings context and asks precise questions.'},
{id:'obsidian',name:'Obsidian',role:'The Paradox',level:6,difficulty:'Legend',emoji:'♾️',glow:'#ad7bff',desc:'A visionary who explores unexpected angles, edge cases and hidden assumptions.'}
];
const avatarChoices=Array.from({length:12},(_,i)=>i+1);
const avatarGlow=['#4778cc','#9c70ff','#55d9dc','#ff714e','#f0c36a','#ad7bff'];
const portraitPositions=['0% 0%','50% 0%','100% 0%','0% 100%','50% 100%','100% 100%'];
function avatarPath(n){return '/images/avatars/profile_'+String(Math.max(1,Math.min(12,Number(n)||1))).padStart(2,'0')+'.webp';} function opponentPath(id){return '/images/opponents/'+(rivals.some(r=>r.id===id)?id:'aetheris')+'.webp';}
const topicNames={school:'School Reimagined',ai:'AI vs Human Creativity',heroes:'Heroes & Role Models',future:'Future Worlds',games:'Gaming & Learning',environment:'Environment & Cities',books:'Books vs Tablets',uniforms:'School Uniforms',homework:'Homework: More or Less?',online:'Online vs Classroom Learning',pets:'Pets: Yes or No?',sports:'Team vs Individual Sports',music:'Music While Studying',social:'Social Media: Good or Bad?',electric:'Electric vs Petrol Cars',city:'City vs Village Life',breaks:'Longer School Breaks',canteen:'Healthy School Canteens',travel:'Travel vs Staying Home',ebooks:'E-books vs Paper Books',group:'Group Study vs Solo Study',space:'Space Exploration'};
const pairedPositions={ai:['AI','Human creativity'],books:['Printed books','Tablets'],online:['Online learning','Classroom learning'],sports:['Team sports','Individual sports'],music:['Listening to music','Studying in silence'],electric:['Electric cars','Petrol cars'],city:['City life','Village life'],travel:['Travelling','Staying home'],ebooks:['E-books','Paper books'],group:['Group study','Studying alone'],homework:['More homework','Less homework'],pets:['Having pets','Not having pets'],social:['Social media is good','Social media is bad'],heroes:['Superheroes','Ordinary people'],games:['Gaming','Learning'],environment:['Environment','Cities']};
const $=id=>document.getElementById(id);
function updateSideOptions(){const pair=!state.customTopic?pairedPositions[$('topicSelect').value]:null;const select=$('sideSelect'),current=select.value;select.innerHTML=pair?'<option value="for">Defend '+pair[0]+'</option><option value="against">Defend '+pair[1]+'</option>':'<option value="for">FOR THE MOTION</option><option value="against">AGAINST THE MOTION</option>';select.value=current;$('sideCaption').textContent=pair?'You will defend '+(current==='against'?pair[1]:pair[0])+'. Your AI rival will defend '+(current==='against'?pair[0]:pair[1])+'.':'You will defend the motion. Your AI rival will argue against your position.';}
function getPositionLabels(){const pair=!state.customTopic?pairedPositions[$('topicSelect').value]:null;return pair?(state.side==='against'?{player:pair[1],opponent:pair[0]}:{player:pair[0],opponent:pair[1]}):(state.side==='against'?{player:'AGAINST THE MOTION',opponent:'FOR THE MOTION'}:{player:'FOR THE MOTION',opponent:'AGAINST THE MOTION'});}
const state={isGuest:new URLSearchParams(location.search).get('guest')==='1',profile:null,avatar:1,customUrl:null,character:'aetheris',topic:'school',customTopic:'',level:'normal',side:'for',timerSeconds:0,timerHandle:null,history:[],busy:false,started:false,turns:0,xp:0,playerScore:0,opponentScore:0,rounds:0,roundResults:[],customUrl:false,avatarChoiceChanged:false,leagueFilter:'All',voiceEnabled:false,recognition:null,currentDebateId:null};
// Install the arena submission handlers immediately, before the rest of the app initializes.
window.voxoraSendArgument=()=>{try{const result=send();if(result&&typeof result.catch==='function')result.catch(error=>{console.error('VOXORA send failed',error);toast('Send failed: '+(error.message||'Please try again.'));});}catch(error){console.error('VOXORA send failed',error);toast('Send failed: '+(error.message||'Please try again.'));}};
document.addEventListener('click',event=>{const button=event.target&&event.target.closest?event.target.closest('#send'):null;if(button){event.preventDefault();event.stopPropagation();window.voxoraSendArgument();}},true);
document.addEventListener('keydown',event=>{if(event.target&&event.target.id==='argument'&&event.key==='Enter'&&!event.shiftKey&&!event.isComposing){event.preventDefault();event.stopPropagation();window.voxoraSendArgument();}},true);
function updateScoreboard(){if($('playerScore'))$('playerScore').textContent=state.playerScore;if($('opponentScore'))$('opponentScore').textContent=state.opponentScore;if($('roundCount'))$('roundCount').textContent='ROUND '+state.rounds;const rival=rivals.find(x=>x.id===state.character);if($('scoreRivalName'))$('scoreRivalName').textContent=rival?rival.name.toUpperCase():'RIVAL';const banner=$('roundBanner');if(banner){banner.textContent='ROUND '+state.rounds;banner.classList.remove('pulse');void banner.offsetWidth;banner.classList.add('pulse');}goldScores();}
function getLeague(xp){const v=Math.max(0,Number(xp)||0);if(v>=8000)return 'Legend';if(v>=5000)return 'Diamond';if(v>=3000)return 'Platinum';if(v>=1500)return 'Gold';if(v>=500)return 'Silver';return 'Bronze';}
function updateLeagueProgress(xp){const value=Math.max(0,Number(xp)||0),league=getLeague(value),bands=[['Bronze',0,500],['Silver',500,1500],['Gold',1500,3000],['Platinum',3000,5000],['Diamond',5000,8000],['Legend',8000,Infinity]],i=bands.findIndex(x=>x[0]===league),base=bands[i][1],next=bands[i][2],progress=league==='Legend'?100:Math.min(100,Math.max(0,(value-base)/(next-base)*100)),el=$('leagueProgress');if(el){el.querySelector('[data-league-name]').textContent=league+' League'+(league==='Legend'?' · Level '+(Math.floor((value-8000)/1000)+1):'');el.querySelector('[data-league-xp]').textContent=value.toLocaleString()+' XP';el.querySelector('[data-league-next]').textContent=league==='Legend'?'Next Legend level in '+(1000-((value-8000)%1000))+' XP':(next-value).toLocaleString()+' XP to '+bands[i+1][0];el.querySelector('[data-league-fill]').style.width=progress+'%';}}
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2600)}
function showGuestSignInPrompt(){const el=$('guestSignInPrompt');if(el)el.hidden=false;}function hideGuestSignInPrompt(){const el=$('guestSignInPrompt');if(el)el.hidden=true;}function requireGuestSignIn(){showGuestSignInPrompt();return false;}function nav(page){if(state.isGuest&&['arena','voicecoach','themes','leaderboard','profile','achievements','history','dailyxp','owner'].includes(page)){requireGuestSignIn();return;}try{sessionStorage.setItem('voxora_last_page',page);}catch(e){}document.querySelectorAll('.page:not(#page-'+page+') video').forEach(video=>{try{video.pause();}catch(e){}});document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id==='page-'+page));document.querySelectorAll('.nav-item[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===page));$('crumb').textContent=page.toUpperCase();if(page==='leaderboard')loadLeaders();if(page==='owner')loadOwner();if(page==='history')loadHistory();if(page==='arena')updateRivalPanel();if(page==='achievements'||page==='dailyxp')loadProgress();if(page==='tutorial'){}window.scrollTo(0,0)}
document.querySelectorAll('.nav-item[data-page]').forEach(b=>b.addEventListener('click',()=>nav(b.dataset.page)));
document.querySelectorAll('.league-tab').forEach(b=>b.addEventListener('click',()=>{state.leagueFilter=b.dataset.league;document.querySelectorAll('.league-tab').forEach(x=>x.classList.toggle('active',x===b));loadLeaders();}));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>nav(b.dataset.go)));
function renderRivals(target){
 $(target).replaceChildren(...rivals.map(r=>{const b=document.createElement('button');b.className='rival-card';b.style.setProperty('--glow',r.glow);const pos=['0% 0%','50% 0%','100% 0%','0% 100%','50% 100%','100% 100%'][rivals.findIndex(x=>x.id===r.id)];b.innerHTML='<div class="rival-art"><img class="rival-face" src="'+opponentPath(r.id)+'" alt="'+r.name+' — '+r.role+'" loading="lazy"></div><div class="rival-info"><small>'+r.role+'</small><h3>'+r.name+'</h3><p>'+r.desc+'</p><span class="level-pill">'+r.difficulty+'</span></div>';b.addEventListener('click',()=>{if(state.isGuest){requireGuestSignIn();return;}state.character=r.id;$('rivalSelect').value=r.id;updateRivalPanel();nav('arena');});return b;}));
}
function avatarMarkup(choice){return ''}
function setPicture(el,profile){
 if(!el)return;
 el.innerHTML='<img src="'+(profile&&profile.avatar_url?profile.avatar_url:avatarPath(profile?.avatar_choice||state.avatar||1))+'" alt="Profile avatar">';el.style.backgroundImage='none';
}
function applyProfile(p){
 state.profile=p;state.avatar=Math.max(1,Math.min(12,Number(p.avatar_choice)||1));state.xp=Number(p.xp)||0;state.turns=Number(p.turns)||0;
 $('topXp').textContent=state.xp.toLocaleString()+' XP';$('statXp').textContent=state.xp.toLocaleString();$('statBattles').textContent=state.turns;
 $('statLeague').textContent=p.league||getLeague(state.xp);updateLeagueProgress(state.xp);const cosmetic=$('profileCosmeticFrame'),badge=$('profileCosmeticBadge'),tier=getLeague(state.xp);if(cosmetic){cosmetic.className='profile-cosmetic-frame'+(tier==='Silver'?' cosmetic-silver':tier==='Gold'||tier==='Platinum'?' cosmetic-gold':tier==='Diamond'?' cosmetic-diamond':tier==='Legend'?' cosmetic-legend':'');$('profileCosmeticTitle').textContent=tier==='Legend'?'✦ LEGEND AURA':tier==='Diamond'?'✧ DIAMOND FRAME':tier==='Gold'?'★ GOLD CHAMPION':tier==='Platinum'?'◆ PLATINUM DEBATER':tier==='Silver'?'◇ SILVER DEBATER':'✦ ROOKIE DEBATER';}if(badge)badge.textContent=tier.toUpperCase()+' LEAGUE';
 $('sideName').textContent=p.display_name;$('sideHandle').textContent='@'+p.username;
 $('welcomeName').textContent=p.display_name;$('previewName').textContent=p.display_name;$('previewHandle').textContent='@'+p.username;
 $('displayName').value=p.display_name;$('username').value=p.username;
 setPicture($('sideAvatar'),p);setPicture($('topAvatar'),p);setPicture($('profileAvatar'),p);applyEquippedCosmetic(p.equipped_cosmetic||'aurora');
 let savedTheme='default';try{savedTheme=localStorage.getItem('voxora_theme_'+String(p.username||'guest').toLowerCase())||'default';}catch(e){}if(!themeUserSelected&&typeof applyVoxoraTheme==='function')applyVoxoraTheme(savedTheme,false);
}
function renderAchievements(items){const grid=$('achievementGrid');if(!grid)return;const unlocked=(items||[]).filter(a=>a.unlocked).length;$('achievementSummary').textContent=unlocked+' / '+(items||[]).length+' achievements unlocked';grid.innerHTML=(items||[]).map(a=>'<article class="achievement-card '+(a.unlocked?'unlocked':'locked')+'"><span class="achievement-icon">'+esc(a.icon)+'</span><b>'+esc(a.name)+'</b><small>'+esc(a.description)+'</small><span class="achievement-state">'+(a.unlocked?'UNLOCKED':'LOCKED · KEEP DEBATING')+'</span></article>').join('');}
async function loadProgress(){try{const r=await fetch('/api/progress',{cache:'no-store'});const d=await r.json();if(!r.ok)throw new Error(d.error||'Could not load progress');state.xp=Number(d.xp)||0;$('topXp').textContent=state.xp.toLocaleString()+' XP';$('statXp').textContent=state.xp.toLocaleString();updateLeagueProgress(state.xp);renderAchievements(d.achievements||[]);const claimed=(d.claims||[]).reduce((n,c)=>n+Number(c.xp_awarded||5),0);const dailyComplete=!!d.dailyComplete||claimed>=25;const dailyNav=document.querySelector('.nav-item[data-page="dailyxp"]'),dailyPage=$('page-dailyxp');if(dailyNav)dailyNav.hidden=dailyComplete;if(dailyPage){if(dailyComplete&&dailyPage.classList.contains('active'))nav('home');dailyPage.style.display=dailyComplete?'none':'';}$('dailyXpCount').textContent=claimed+' / 25 free XP collected';$('dailyXpFill').style.width=Math.min(100,claimed/25*100)+'%';$('claimDailyXp').disabled=!d.dailyEligible||d.claimedToday||dailyComplete;$('claimDailyXp').textContent=d.claimedToday?'TODAY’S XP CLAIMED':d.dailyEligible?'CLAIM TODAY’S 5 XP':'WELCOME PERIOD ENDED';$('dailyXpStatus').textContent=d.dailyEligible?(d.claimedToday?'You have collected today’s 5 XP. Come back tomorrow.':d.daysRemaining+' welcome days remaining. Claim 5 XP today.'):'Your five-day welcome reward period has ended. Win debate scoring sets to earn more XP.';return d;}catch(e){console.warn('Progress unavailable',e);return null;}}
$('guestPromptContinue')?.addEventListener('click',hideGuestSignInPrompt);$('guestPromptSignIn')?.addEventListener('click',()=>{location.href='/login?next='+encodeURIComponent('/');});
$('claimDailyXp').addEventListener('click',async()=>{if(state.isGuest){requireGuestSignIn();return;}const b=$('claimDailyXp');b.disabled=true;try{const r=await fetch('/api/progress',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'claim-daily'})});const d=await r.json();if(!r.ok)throw new Error(d.error||'Could not claim XP');toast('You claimed 5 free XP!');await loadProgress();}catch(e){toast(e.message);await loadProgress();}});
async function markTutorialSeen(){await fetch('/api/progress',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'tutorial-seen'})}).catch(()=>{});}
$('welcomeWatchTutorial').addEventListener('click',async()=>{$('tutorialWelcome').hidden=true;await markTutorialSeen();nav('tutorial');});
$('welcomeSkipTutorial').addEventListener('click',async()=>{$('tutorialWelcome').hidden=true;await markTutorialSeen();});
let voxoraPresenceTimer=null;async function sendPresence(){try{await fetch('/api/presence',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}',keepalive:true});}catch(e){}}function startPresence(){sendPresence();if(voxoraPresenceTimer)clearInterval(voxoraPresenceTimer);voxoraPresenceTimer=setInterval(()=>{if(document.visibilityState==='visible')sendPresence();},30000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')sendPresence();});}
async function init(){
 // Owner navigation is shown only to the authenticated project-owner email.
 const ownerLink=$('ownerLink');if(ownerLink)ownerLink.hidden=true;
 try{
  let guestMode=new URLSearchParams(location.search).get('guest')==='1';
  const s=guestMode?null:await window.hatchable.auth.getSession();
  if(!s||!s.user)guestMode=true;
  if(guestMode){state.isGuest=true;const guestProfile={display_name:'Guest Debater',username:'guest',avatar_choice:1,xp:0,turns:0,league:'Bronze'};applyProfile(guestProfile);$('sideName').textContent='Guest';$('sideHandle').textContent='Explore mode';$('welcomeName').textContent='Guest';$('previewName').textContent='Guest';$('previewHandle').textContent='Explore mode';if(ownerLink)ownerLink.hidden=true;renderRivals('allRivals');$('rivalSelect').innerHTML='<option value="" selected>Sign in required to choose an AI rival</option>';$('rivalSelect').disabled=true;$('rivalSelect').setAttribute('aria-label','Sign in required to choose an AI rival');renderAvatars();updateRivalPanel();$('battleName').textContent='Sign in required';$('battleRole').textContent='Sign in to choose an AI rival';$('topXp').textContent='0 XP';$('statXp').textContent='0';$('statBattles').textContent='0';showGuestSignInPrompt();return;}
  if(!s||!s.user){location.replace('/login?next='+encodeURIComponent('/'));return;}
  if(ownerLink)ownerLink.hidden=String(s.user.email||'').trim().toLowerCase()!=='snikitha073@gmail.com';
  const r=await fetch('/api/profile');const d=await r.json();if(!r.ok)throw new Error(d.error||'Profile unavailable');applyProfile(d.profile);startPresence();const progress=await loadProgress();if(progress&&!progress.tutorialSeen)$('tutorialWelcome').hidden=false;
  renderRivals('allRivals');
  $('rivalSelect').innerHTML=rivals.map(r=>'<option value="'+r.id+'">'+r.name+' — '+r.role+'</option>').join('');$('rivalSelect').disabled=false;
  $('rivalSelect').value=state.character;
  renderAvatars();updateRivalPanel();setTimeout(loadLeaders,2500);await restoreActiveDebate();
  if(!localStorage.getItem('voxora_active_debate')){try{const last=sessionStorage.getItem('voxora_last_page');if(last&&document.getElementById('page-'+last))nav(last);}catch(e){}}
  // Owner link visibility is established at init start.
 }catch(e){toast(e.message||'Could not load profile.');}
}
function renderAvatars(){
 $('avatarGrid').replaceChildren(...avatarChoices.map((n,i)=>{const b=document.createElement('button');b.type='button';b.className='avatar-option'+(n===state.avatar?' selected':'');const img=document.createElement('img');img.src=avatarPath(n);img.alt='Anime avatar '+n;img.loading='lazy';b.append(img);b.title='Anime avatar '+n;b.setAttribute('aria-label','Anime avatar '+n);b.addEventListener('click',()=>{state.avatar=n;state.customUrl=false;state.avatarChoiceChanged=true;$('avatarFile').value='';document.querySelectorAll('.avatar-option').forEach((x,j)=>x.classList.toggle('selected',j===i));setPicture($('profileAvatar'),{avatar_choice:n});});return b;}));
}
const cosmeticNames=['aurora','inferno','frost','void','crown','neon','rose','storm'];function applyEquippedCosmetic(name){const choice=cosmeticNames.includes(name)?name:'aurora';['profileAvatar','sideAvatar','topAvatar'].forEach(id=>{const el=$(id);if(el){el.classList.remove(...cosmeticNames.map(x=>'cosmetic-'+x));el.classList.add('cosmetic-'+choice);}});document.querySelectorAll('[data-cosmetic]').forEach(b=>b.classList.toggle('selected',b.dataset.cosmetic===choice));const note=$('cosmeticNote');if(note)note.textContent=choice.toUpperCase()+' FRAME · EQUIPPED';}document.querySelectorAll('[data-cosmetic]').forEach(b=>b.addEventListener('click',async()=>{const choice=b.dataset.cosmetic;applyEquippedCosmetic(choice);try{const r=await fetch('/api/profile',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'equip-cosmetic',cosmetic:choice})});const d=await r.json();if(!r.ok)throw new Error(d.error||'Could not save frame');if(state.profile)state.profile.equipped_cosmetic=choice;loadLeaders();toast(choice.toUpperCase()+' frame equipped across your profile.');}catch(e){toast(e.message||'Could not save frame.');}}));function updateRivalPanel(){
 const r=rivals.find(x=>x.id===$('rivalSelect').value)||rivals[0];state.character=r.id;
 $('battlePortrait').replaceChildren(Object.assign(document.createElement('img'),{src:opponentPath(r.id),alt:r.name+' — '+r.role}));$('battlePortrait').style.backgroundImage='none';
 $('battleName').textContent=r.name;$('battleRole').textContent=r.role+' · '+r.difficulty;$('battleLevel').parentElement.hidden=true;
}
$('rivalSelect').addEventListener('change',updateRivalPanel);$('rivalSelect').addEventListener('click',()=>{if(state.isGuest)showGuestSignInPrompt();});$('rivalSelect').addEventListener('focus',()=>{if(state.isGuest)showGuestSignInPrompt();});
$('topicSelect').addEventListener('change',()=>{state.topic=$('topicSelect').value;state.customTopic='';$('customTopic').value='';updateSideOptions();});
$('sideSelect').addEventListener('change',()=>{state.side=$('sideSelect').value;updateSideOptions();});
updateSideOptions();
$('useCustomTopic').addEventListener('click',()=>{const t=$('customTopic').value.trim();if(t.length<8){toast('Write a debate topic with at least 8 characters.');return;}state.customTopic=t;updateSideOptions();toast('Your topic is ready. Press Begin Debate.');});
$('clearCustomTopic').addEventListener('click',()=>{state.customTopic='';$('customTopic').value='';$('freshIdeas').value='';updateSideOptions();toast('Choose a suggested topic from the list.');});
$('resetArenaOptions').addEventListener('click',()=>{if(state.started){toast('End the current debate before resetting the arena options.');return;}state.character='aetheris';state.topic='school';state.customTopic='';state.side='for';state.level='normal';state.timerSeconds=0;$('rivalSelect').value='aetheris';$('topicSelect').value='school';$('sideSelect').value='for';$('levelSelect').value='normal';$('timerSelect').value='0';$('timerDisplay').textContent='No timer selected';$('customTopic').value='';$('freshIdeas').value='';updateSideOptions();updateRivalPanel();toast('All Debate Arena options have been reset to their defaults.');});
$('freshIdeas').addEventListener('change',()=>{const idea=$('freshIdeas').value;if(idea){$('customTopic').value=idea;state.customTopic=idea;updateSideOptions();toast('Fresh idea selected. Press Begin Debate when ready.');}});
function showResultModal(winner,reason,source){const won=winner==='PLAYER',lost=winner==='OPPONENT',tied=winner==='TIE';const overlay=$('resultOverlay');overlay.hidden=false;overlay.classList.toggle('is-win',won);overlay.classList.toggle('is-loss',lost);$('resultEmoji').textContent=won?'🏆':lost?'💪':'🤝';$('resultKicker').textContent=won?'VICTORY UNLOCKED':lost?'MATCH COMPLETE':tied?'MATCH DRAW':'MATCH COMPLETE';$('resultTitle').textContent=won?'CONGRATULATIONS!':lost?'BETTER LUCK NEXT TIME!':tied?"IT'S A TIE!":'MATCH COMPLETE';$('resultMessage').textContent=won?'You won the debate!':lost?'Your rival scored more points and won the match. Better luck next time!':tied?'Both sides finished with the same score. No winner this time!':'The match has ended.';$('resultDetail').textContent=(reason||'')+' Final score — You '+state.playerScore+' : '+state.opponentScore+' '+(rivals.find(x=>x.id===state.character)?.name||'Rival')+(source?' · '+source:'');const reward=$('resultReward');if(reward){const tier=getLeague(state.xp);reward.textContent=won?'🏆 VICTORY · '+state.xp.toLocaleString()+' XP TOTAL · '+tier.toUpperCase()+' LEAGUE':tied?'🤝 MATCH DRAW · KEEP BUILDING YOUR STREAK':'⚔ MATCH COMPLETE · '+tier.toUpperCase()+' LEAGUE';}const confetti=$('resultConfetti');confetti.replaceChildren();const colors=won?['#ff5fa2','#ffd166','#5de4e8','#a78bfa','#ffffff','#7df0a8']:['#91baff','#a78bfa','#d7d4ee','#ffffff'];for(let i=0;i<100;i++){const piece=document.createElement('i');piece.className='confetti-piece';piece.style.left=(Math.random()*100)+'%';piece.style.setProperty('--confetti',colors[i%colors.length]);piece.style.setProperty('--delay',(Math.random()*-5)+'s');piece.style.setProperty('--fall',(3+Math.random()*4)+'s');piece.style.setProperty('--drift',((Math.random()-.5)*220)+'px');piece.style.setProperty('--spin',(Math.random()*360)+'deg');piece.style.width=(6+Math.random()*8)+'px';piece.style.height=(10+Math.random()*14)+'px';confetti.append(piece);} $('resultClose').focus();}
function finishDebate(winner,reason,source){if(!state.started)return;state.started=false;stopTimer();localStorage.removeItem('voxora_active_debate');closeBattlePortal();loadProgress();$('endDebate').disabled=true;$('send').disabled=true;const won=winner==='PLAYER',lost=winner==='OPPONENT',tied=winner==='TIE';$('feedback').textContent=(won?'YOU WIN! Congratulations!':lost?'Better luck next time!':tied?'It is a tie!':'Match complete.')+' '+(reason||'The match has ended.');$('feedback').classList.add('show');$('argument').value='';toast(won?'Congratulations, you won!':lost?'Better luck next time!':tied?'It is a tie!':'Match complete.');showResultModal(winner,reason,source);resetArenaView();}
$('resultClose').addEventListener('click',()=>{$('resultOverlay').hidden=true;$('resultConfetti').replaceChildren();nav('home');$('messages').replaceChildren();$('feedback').classList.remove('show');$('argument').value='';$('begin').disabled=false;resetArenaView();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('resultOverlay').hidden){$('resultClose').click();}});
function requestFinalVerdict(source){if(!state.started)return;const debateId=state.currentDebateId,hasPlayerArgument=state.history.some(t=>t.speaker==='player');stopTimer();state.busy=false;const verdict=!hasPlayerArgument?'TIE':state.playerScore>state.opponentScore?'PLAYER':state.opponentScore>state.playerScore?'OPPONENT':'TIE';finishDebate(verdict,!hasPlayerArgument?'Debate ended before your first argument. No points or XP awarded.':'Debate ended by you. Final result is based on the live scoreboard.','Instant result');if(debateId){fetch('/api/debate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'finish',debateId})}).then(async response=>{const data=await response.json();if(!response.ok)throw new Error(data.error||'Could not sync the final result.');if(Number.isFinite(Number(data.xp)))state.xp=Number(data.xp);}).catch(error=>toast('The debate ended on screen, but result sync failed: '+(error.message||'Please refresh later.')));}}
$('endDebate').addEventListener('click',()=>{if(!state.started)return;requestFinalVerdict('You chose to end the debate.');});
$('levelSelect').addEventListener('change',()=>state.level=$('levelSelect').value);
$('sideSelect').addEventListener('change',()=>{state.side=$('sideSelect').value;updateSideOptions();});
$('timerSelect').addEventListener('change',()=>{state.timerSeconds=Number($('timerSelect').value)*60;$('timerDisplay').textContent=state.timerSeconds?$('timerSelect').value+' minute timer selected':'No timer selected';});
function stopTimer(){if(state.timerHandle){clearInterval(state.timerHandle);state.timerHandle=null;}}
function startTimer(){stopTimer();if(!state.timerSeconds){$('timerDisplay').textContent='No timer';return;}let left=state.timerSeconds;const tick=()=>{const m=Math.floor(left/60),s=left%60;$('timerDisplay').textContent='Time left: '+m+':'+String(s).padStart(2,'0');if(left<=0){stopTimer();requestFinalVerdict('The timer expired.');}left--;};tick();state.timerHandle=setInterval(tick,1000);}
const voiceStyles={aetheris:[0.82,0.94],nyxara:[1.18,1.02],seren:[1.04,0.88],voltrix:[1.32,1.12],elyndra:[1.12,0.96],obsidian:[0.72,0.9]};
function speakRival(txt){if(!state.voiceEnabled||!window.speechSynthesis)return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(txt);const v=voiceStyles[state.character]||voiceStyles.aetheris;u.pitch=v[0];u.rate=v[1];u.volume=0.9;window.speechSynthesis.speak(u);}
$('voiceToggle').addEventListener('click',()=>{state.voiceEnabled=!state.voiceEnabled;$('voiceToggle').textContent=state.voiceEnabled?'🔊 AI voice on':'🔇 AI voice off';$('voiceToggle').setAttribute('aria-pressed',String(state.voiceEnabled));if(!state.voiceEnabled&&window.speechSynthesis)window.speechSynthesis.cancel();});
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
if(!SpeechRecognition){$('micBtn').disabled=true;$('micBtn').title='Voice input is not supported in this browser. Try Chrome.';}
else{state.recognition=new SpeechRecognition();state.recognition.lang='en-IN';state.recognition.interimResults=true;state.recognition.continuous=true;state.recognition.onresult=e=>{let text='';for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal)text+=e.results[i][0].transcript+' ';if(text){const el=$('argument');el.value=(el.value?el.value.trimEnd()+' ':'')+text.trim();$('counter').textContent=el.value.length+' / 1,400';}};state.recognition.onerror=e=>{if(e.error!=='no-speech')toast('Microphone: '+e.error);};state.recognition.onend=()=>{$('micBtn').textContent='🎙 Speak';$('micBtn').setAttribute('aria-pressed','false');};$('micBtn').addEventListener('click',()=>{if($('micBtn').getAttribute('aria-pressed')==='true'){state.recognition.stop();return;}try{state.recognition.start();$('micBtn').textContent='⏹ Stop mic';$('micBtn').setAttribute('aria-pressed','true');}catch(e){toast('Microphone is already active or unavailable.');}}); }
async function restoreActiveDebate(){
 const id=localStorage.getItem('voxora_active_debate');if(!id)return;
 try{const r=await fetch('/api/debates?id='+encodeURIComponent(id),{cache:'no-store'});if(!r.ok){localStorage.removeItem('voxora_active_debate');return;}const d=await r.json(),b=d.debate;if(!b||b.status!=='active'){localStorage.removeItem('voxora_active_debate');return;}
 state.currentDebateId=String(b.id);state.character=b.opponent_id;state.topic=b.topic_id;state.customTopic=b.custom_topic||'';state.side=b.debate_side||'for';state.level=b.difficulty||'normal';state.history=Array.isArray(b.transcript)?b.transcript:[];state.playerScore=Number(b.player_score)||0;state.opponentScore=Number(b.opponent_score)||0;state.roundResults=Array.isArray(b.round_results)?b.round_results:[];state.started=true;state.rounds=state.history.filter(x=>x.speaker==='player').length;
 $('rivalSelect').value=state.character;$('topicSelect').value=state.topic;$('sideSelect').value=state.side;$('levelSelect').value=state.level;if(state.customTopic)$('customTopic').value=state.customTopic;updateSideOptions();updateScoreboard();$('messages').replaceChildren();const rival=rivals.find(x=>x.id===state.character)||rivals[0];state.history.forEach(t=>addBubble(t.speaker==='opponent'?rival.name:'YOU',t.text,t.speaker==='opponent'?'ai':'user'));$('begin').disabled=true;$('send').disabled=$('argument').value.trim().length<8;$('send').hidden=false;$('send').textContent='SEND ARGUMENT ↗';$('endDebate').disabled=false;nav('arena');document.querySelector('#page-arena .arena-config').hidden=true;document.querySelector('#page-arena .custom-topic-box').hidden=true;showBattlePortal();toast('Your previous debate has been restored.');
 }catch(e){console.warn('Could not restore debate',e);}
}
/* ---- Gold score glow ---- */
function goldScores(){[['playerScore',state.playerScore],['opponentScore',state.opponentScore]].forEach(([id,val])=>{const el=$(id);if(!el)return;const prev=Number(el.dataset.prev||0);el.classList.toggle('has-points',val>0);if(val>prev){el.classList.remove('gold-burst');void el.offsetWidth;el.classList.add('gold-burst');}el.dataset.prev=String(val);});}
/* ---- Full arena reset after a debate ends ---- */
function resetArenaView(){
 stopTimer();if(window.voxoraStopMic)window.voxoraStopMic();stopRivalAudio();
 state.playerScore=0;state.opponentScore=0;state.rounds=0;state.roundResults=[];state.history=[];state.busy=false;state.pendingFinish=null;state.currentDebateId=null;state.started=false;
 try{localStorage.removeItem('voxora_active_debate');}catch(e){}
 $('messages').innerHTML='<div class="empty-arena">Choose your rival and press <b>Begin Debate</b> to enter the arena.</div>';
 $('feedback').classList.remove('show');$('feedback').textContent='';
 $('argument').value='';$('counter').textContent='0 / 1,400';
 $('timerDisplay').textContent=state.timerSeconds?$('timerSelect').value+' minute timer selected':'No timer selected';
 updateScoreboard();
 $('begin').disabled=false;$('send').disabled=true;$('send').textContent='SEND ARGUMENT \u2197';$('endDebate').disabled=true;
}
/* ---- AI voice for the rival (cloud voice, browser voice as fallback) ---- */
let rivalAudio=null,rivalSpeakToken=0;
const rivalGender={aetheris:'male',nyxara:'female',seren:'female',voltrix:'male',elyndra:'female',obsidian:'male'};
function stopRivalAudio(){rivalSpeakToken++;if(rivalAudio){try{rivalAudio.pause();}catch(e){}rivalAudio=null;}if(window.speechSynthesis)window.speechSynthesis.cancel();}
function browserSpeak(txt){if(!window.speechSynthesis||typeof SpeechSynthesisUtterance!=='function')return false;const u=new SpeechSynthesisUtterance(txt);const v=voiceStyles[state.character]||voiceStyles.aetheris;u.pitch=v[0];u.rate=v[1];u.volume=1;u.lang='en-US';const en=(speechSynthesis.getVoices()||[]).filter(x=>/^en/i.test(x.lang||''));if(en.length)u.voice=en.find(x=>x.default)||en[0];speechSynthesis.cancel();speechSynthesis.speak(u);return true;}
/* Fast voice: one persistent audio element unlocked by a tap (mobile autoplay), the reply split into short
   pieces that are generated in parallel so the first words start quickly, and the browser voice as a fallback. */
const SILENT_WAV='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
let rivalEl=null;
function unlockRivalAudio(){try{if(!rivalEl){rivalEl=new Audio();rivalEl.preload='auto';rivalEl.setAttribute('playsinline','');}if(!state.voiceEnabled||(rivalEl.paused&&!rivalAudio)){rivalEl.src=SILENT_WAV;const p=rivalEl.play();if(p&&p.catch)p.catch(()=>{});}}catch(e){}}
['send','voiceToggle'].forEach(id=>{const el=$(id);if(el){el.addEventListener('pointerdown',unlockRivalAudio,{passive:true});el.addEventListener('click',unlockRivalAudio);}});
function speechPieces(text){
 const sentences=String(text).replace(/\s+/g,' ').trim().match(/[^.!?]+[.!?]*/g)||[String(text)];const out=[];
 for(let s of sentences){s=s.trim();if(!s)continue;
  if(s.split(' ').length>16){const parts=s.match(/[^,;:]+[,;:]?\s*/g)||[s];let cur='';for(const p of parts){if(cur&&(cur+' '+p).trim().split(' ').length>16){out.push(cur.trim());cur=p;}else cur=cur?cur+' '+p:p;}if(cur.trim())out.push(cur.trim());}
  else out.push(s);}
 const merged=[];for(const p of out){if(merged.length&&merged[merged.length-1].split(' ').length<4)merged[merged.length-1]+=' '+p;else merged.push(p);}
 return merged.length?merged:[String(text)];
}
function fetchVoicePiece(text,gender){return fetch('/api/speak',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,gender})}).then(r=>{if(!r.ok)throw new Error('voice');return r.json();}).then(d=>{if(!Array.isArray(d.chunks)||!d.chunks.length)throw new Error('no audio');return d.chunks;});}
function playVoiceChunk(b64,onStart){return new Promise((resolve,reject)=>{if(!rivalEl){rivalEl=new Audio();rivalEl.setAttribute('playsinline','');}const a=rivalEl;rivalAudio=a;a.onended=resolve;a.onerror=()=>reject(new Error('audio error'));a.onplaying=onStart;a.src='data:audio/wav;base64,'+b64;const p=a.play();if(p&&p.catch)p.catch(reject);});}
async function speakRival(txt){
 if(!state.voiceEnabled||!txt)return;stopRivalAudio();const token=rivalSpeakToken;
 const gender=rivalGender[state.character]||'female';const pieces=speechPieces(String(txt).slice(0,2400));
 const jobs=pieces.map(p=>fetchVoicePiece(p,gender));jobs.forEach(j=>j.catch(()=>{}));
 let started=false,fell=false;
 const fallback=()=>{if(fell||started||token!==rivalSpeakToken||!state.voiceEnabled)return;fell=true;browserSpeak(String(txt));};
 const timer=setTimeout(fallback,3500);
 try{
  for(const job of jobs){const chunks=await job;for(const c of chunks){if(fell||token!==rivalSpeakToken||!state.voiceEnabled){clearTimeout(timer);return;}await playVoiceChunk(c,()=>{started=true;clearTimeout(timer);});}}
 }catch(e){clearTimeout(timer);fallback();}
 clearTimeout(timer);
}
$('voiceToggle').addEventListener('click',()=>{if(state.voiceEnabled){browserSpeak('AI voice is on.');}else{stopRivalAudio();}});
/* ---- Accurate speech input: record, then transcribe with Whisper large-v3 ---- */
(function(){
 const old=$('micBtn');if(!old)return;
 const mic=old.cloneNode(true);old.replaceWith(mic);
 try{if(state.recognition)state.recognition.abort();}catch(e){}
 const canRecord=!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder);
 if(!canRecord&&!SpeechRecognition){mic.disabled=true;return;}
 mic.disabled=false;mic.title='Speak your argument';
 let rec=null,stream=null,chunks=[],working=false,discard=false,stopping=false;
 const setMic=(on,label)=>{mic.textContent=label||(on?'\u23f9 Stop mic':'\ud83c\udf99 Speak');mic.setAttribute('aria-pressed',String(on));};
 const blobToB64=blob=>new Promise((resolve,reject)=>{const fr=new FileReader();fr.onload=()=>resolve(String(fr.result).split(',')[1]||'');fr.onerror=()=>reject(fr.error);fr.readAsDataURL(blob);});
 const addText=text=>{const el=$('argument');const merged=((el.value?el.value.trimEnd()+' ':'')+text.trim()).slice(0,1400);el.value=merged;$('counter').textContent=merged.length+' / 1,400';el.dispatchEvent(new Event('input',{bubbles:true}));};
 window.voxoraStopMic=()=>{if(rec&&rec.state==='recording'){discard=true;try{rec.stop();}catch(e){}}if(state.recognition&&mic.getAttribute('aria-pressed')==='true'){try{state.recognition.abort();}catch(e){}setMic(false);}};
 mic.addEventListener('click',async()=>{
  if(working)return;
  if(rec&&rec.state==='recording'){if(window.voxoraIsMobile){if(stopping)return;stopping=true;setMic(true,'\u23f3 Finishing\u2026');setTimeout(()=>{stopping=false;try{if(rec&&rec.state==='recording')rec.stop();}catch(e){}},500);return;}rec.stop();return;}
  if(!canRecord){
   if(mic.getAttribute('aria-pressed')==='true'){state.recognition.stop();return;}
   try{state.recognition.start();setMic(true);}catch(e){toast('Microphone is already active or unavailable.');}return;
  }
  try{stream=await navigator.mediaDevices.getUserMedia({audio:window.voxoraIsMobile?{channelCount:1,sampleRate:16000,echoCancellation:true,noiseSuppression:true,autoGainControl:true}:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}});}
  catch(e){toast(e&&e.name==='NotAllowedError'?'Microphone permission denied. Allow microphone access in your browser.':'Microphone unavailable. Check your input device.');return;}
  stopRivalAudio();discard=false;
  const mime=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus'].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'';
  chunks=[];rec=mime?new MediaRecorder(stream,{mimeType:mime,audioBitsPerSecond:window.voxoraIsMobile?32000:128000}):new MediaRecorder(stream);
  rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data);};
  rec.onstop=async()=>{
   stream.getTracks().forEach(t=>t.stop());
   if(discard){setMic(false);return;}
   const type=(rec.mimeType||mime||'audio/webm').split(';')[0];const blob=new Blob(chunks,{type});
   working=true;mic.disabled=true;setMic(false,'\u23f3 Transcribing\u2026');
   try{
    if(blob.size<1000)throw new Error('No speech was captured. Please speak and try again.');
    const ext=type.includes('mp4')?'m4a':type.includes('ogg')?'ogg':'webm';
    const topic=state.customTopic||topicNames[$('topicSelect').value]||'';
    const isMob=!!window.voxoraIsMobile;
    const payload=JSON.stringify({audioB64:await blobToB64(blob),mimeType:type,filename:'voxora-argument.'+ext,language:'en',prompt:topic?'Debate topic: '+topic+'.':'',mobile:isMob});
    let response=null,data=null;
    for(let attempt=0;attempt<(isMob?3:1);attempt++){
     try{response=await fetch('/api/transcribe',{method:'POST',headers:{'Content-Type':'application/json'},body:payload});data=await response.json();}
     catch(netErr){response=null;if(!isMob||attempt===2)throw netErr;await new Promise(r=>setTimeout(r,800*(attempt+1)));continue;}
     if(response.ok||!isMob||![429,502,503,504].includes(response.status))break;
     await new Promise(r=>setTimeout(r,900*(attempt+1)));
    }
    if(!response||!response.ok)throw new Error((data&&data.error)||'Transcription failed.');
    let said=String(data.transcript||'');
    if(isMob)said=said.replace(/^\s*debate topic:[^.]*\.\s*/i,'').trim();
    addText(said);
   }catch(e){toast(e.message||'Could not transcribe. Please try again.');}
   finally{working=false;mic.disabled=false;setMic(false);}
  };
  rec.start();setMic(true);toast('Recording\u2026 press Stop mic when you finish speaking.');
 });
})();
function addBubble(who,txt,type){
 const n=document.createElement('div');n.className='bubble '+type;const s=document.createElement('span');s.className='speaker';s.textContent=who;const t=document.createElement('div');t.textContent=txt;n.append(s,t);$('messages').append(n);$('messages').scrollTop=$('messages').scrollHeight;return n;
}
function showBattlePortal(){const portal=$('battlePortal'),r=rivals.find(x=>x.id===state.character)||rivals[0];if(!portal)return;const pic=state.profile?.avatar_url||avatarPath(state.profile?.avatar_choice||state.avatar||1);$('portalUserPic').src=pic;$('portalUserName').textContent=state.profile?.display_name||'YOU';$('portalRivalPic').src=opponentPath(r.id);$('portalRivalName').textContent=r.name;$('portalRivalRole').textContent=r.role.toUpperCase();$('portalTopic').textContent='TOPIC · '+(state.customTopic||topicNames[state.topic]||state.topic).toUpperCase();const mount=$('portalBattleMount');let layout=$('portalBattleLayout');if(!layout){layout=document.createElement('div');layout.id='portalBattleLayout';layout.className='battle-layout';mount.append(layout);}['battlePortrait','scoreboard','messages'].forEach(()=>{});const rivalCard=document.querySelector('#page-arena .battle-rival'),score=document.querySelector('#page-arena #scoreboard'),panel=document.querySelector('#page-arena .debate-panel');[rivalCard,score,panel].forEach(el=>{if(el&&el.parentElement!==layout)layout.append(el);});const end=$('endDebate');if(end&&end.parentElement!==mount)mount.append(end);portal.hidden=false;portal.classList.add('active-match');portal.classList.remove('leaving');$('page-arena').classList.add('portal-session');updateScoreboard();}function closeBattlePortal(){const portal=$('battlePortal'),arena=$('page-arena'),layout=$('portalBattleLayout'),end=$('endDebate'),begin=$('begin'),config=document.querySelector('#page-arena .arena-config'),custom=document.querySelector('#page-arena .custom-topic-box');if(layout){const rival=layout.querySelector('.battle-rival'),score=layout.querySelector('#scoreboard'),panel=layout.querySelector('.debate-panel');if(rival)arena.insertBefore(rival,begin);if(score)arena.insertBefore(score,begin);if(panel)arena.insertBefore(panel,begin);layout.remove();}if(end)arena.insertBefore(end,begin.nextSibling);if(config)config.hidden=false;if(custom)custom.hidden=false;portal.hidden=true;portal.classList.remove('active-match','leaving');arena.classList.remove('portal-session');}
$('begin').addEventListener('click',async()=>{
 if(state.isGuest){requireGuestSignIn();return;}
 if(state.customTopic&&window.voxoraShield){const topicOk=await window.voxoraShield.checkTopic(state.customTopic,state);if(!topicOk)return;}state.currentDebateId=null;localStorage.removeItem('voxora_active_debate');state.voiceEnabled=false;$('voiceToggle').textContent='🔇 AI voice off';$('voiceToggle').setAttribute('aria-pressed','false');if(window.speechSynthesis)window.speechSynthesis.cancel();state.character=$('rivalSelect').value;state.topic=$('topicSelect').value;state.level=$('levelSelect').value;state.side=$('sideSelect').value;state.history=[];state.pendingFinish=null;state.playerScore=0;state.opponentScore=0;state.rounds=0;state.roundResults=[];updateScoreboard();state.started=true;$('send').disabled=true;$('send').hidden=false;$('begin').disabled=true;stopTimer();
 $('messages').replaceChildren();const rival=rivals.find(x=>x.id===state.character),positions=getPositionLabels();await showBattlePortal();
 const openingText='I am '+rival.name+', and I will defend '+positions.opponent+'. My opening case is simple: we should judge this motion by its real impact, the evidence behind it, and the people affected. A strong decision must consider both immediate benefits and long-term consequences. I will challenge assumptions and support my position with clear examples. What is your strongest reason for defending '+positions.player+'?';
 const openingBubble=addBubble(rival.name+' · '+rival.role.toUpperCase()+' · OPENING CASE',openingText,'ai');
 $('feedback').classList.remove('show');$('endDebate').disabled=false;{const cfg=document.querySelector('#page-arena .arena-config'),cust=document.querySelector('#page-arena .custom-topic-box');if(cfg)cfg.hidden=true;if(cust)cust.hidden=true;}startTimer();$('send').disabled=true;$('send').textContent='CONNECTING…';
 try{const response=await fetch('/api/debate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'start',character:state.character,topic:state.topic,customTopic:state.customTopic,side:state.side,difficulty:state.level})});const data=await response.json();if(!response.ok)throw (window.voxoraShield?window.voxoraShield.apiError(data,'Could not save the debate session.'):new Error(data.error||'Could not save the debate session.'));if(!data.debate?.id)throw new Error('The server did not create a debate session.');state.currentDebateId=String(data.debate.id);state.history=Array.isArray(data.debate.transcript)?data.debate.transcript:[];state.playerScore=Number(data.debate.player_score)||0;state.opponentScore=Number(data.debate.opponent_score)||0;state.roundResults=Array.isArray(data.debate.round_results)?data.debate.round_results:[];localStorage.setItem('voxora_active_debate',state.currentDebateId);if(openingBubble&&openingBubble.isConnected)openingBubble.lastChild.textContent=data.reply||openingText;updateScoreboard();$('send').disabled=$('argument').value.trim().length<8;$('send').hidden=false;$('send').textContent='SEND ARGUMENT ↗';$('argument').focus();if(!state.started){fetch('/api/debate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'finish',debateId:state.currentDebateId})}).catch(()=>{});}}
 catch(error){const shielded=!!(window.voxoraShield&&window.voxoraShield.handleError(error,'topic',state));state.started=false;$('send').disabled=true;$('send').textContent='SEND ARGUMENT ↗';$('endDebate').disabled=true;stopTimer();if(!shielded)toast('Could not create the debate session: '+(error.message||'Please press Begin Debate again.'));closeBattlePortal();$('begin').disabled=false;}
 finally{$('begin').disabled=false;}
});
$('send').hidden=false;$('argument').addEventListener('input',()=>{const length=$('argument').value.trim().length;$('counter').textContent=$('argument').value.length+' / 1,400';$('send').disabled=!state.started||state.busy;});
async function send(){
 if(state.busy)return;if(!state.started){toast('Press Begin Debate first.');return;}
 const activeId=state.currentDebateId||localStorage.getItem('voxora_active_debate');if(activeId&&/^\d+$/.test(String(activeId)))state.currentDebateId=String(activeId);if(!state.currentDebateId&&state.started){let waited=0;while(!state.currentDebateId&&state.started&&waited<60000){await new Promise(resolve=>setTimeout(resolve,250));waited+=250;}}if(!state.currentDebateId){toast('The debate is still connecting or failed to start. Please press Begin Debate again.');return;}
 const argument=$('argument').value.trim();if(argument.length<8){toast('Add a little more detail to your argument.');return;}
 if(window.voxoraShield){const shieldOk=await window.voxoraShield.checkArgument(argument,state);if(!shieldOk)return;}state.busy=true;$('send').disabled=true;$('send').textContent='THINKING…';const playerBubble=addBubble('YOU',argument,'user');state.history.push({speaker:'player',text:argument});$('argument').value='';$('counter').textContent='0 / 1,400';
 const wait=document.createElement('div');wait.className='bubble ai';wait.textContent='Your rival is considering the argument…';$('messages').append(wait);
 try{
  const r=await fetch('/api/debate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'turn',debateId:state.currentDebateId,argument})});
  const d=await r.json();wait.remove();if(!state.started)return;if(!r.ok)throw (window.voxoraShield?window.voxoraShield.apiError(d,'AI opponent unavailable'):new Error(d.error||'AI opponent unavailable'));
  const reply=String(d.reply||'').trim();state.history=Array.isArray(d.debate.transcript)?d.debate.transcript:state.history;state.playerScore=Number(d.debate.player_score)||0;state.opponentScore=Number(d.debate.opponent_score)||0;state.roundResults=Array.isArray(d.debate.round_results)?d.debate.round_results:[];addBubble((d.character||'RIVAL')+' · DEFENDING '+String(d.opponentPosition||'THEIR SIDE').toUpperCase(),reply,'ai');
  speakRival(reply);state.turns++;$('feedback').textContent='✦ COACH TIP · '+(d.coachTip||'Support your next point with a specific example.');$('feedback').classList.add('show');
  state.rounds++;const battleRival=$('page-arena').querySelector('.battle-rival');if(battleRival){battleRival.classList.remove('reaction-win','reaction-lose','reaction-tie');const reaction=d.awarded==='PLAYER'?'reaction-lose':d.awarded==='OPPONENT'?'reaction-win':d.awarded==='TIE'?'reaction-tie':'';if(reaction){battleRival.classList.add(reaction);setTimeout(()=>battleRival.classList.remove(reaction),1100);}}if(d.awarded==='PLAYER')$('feedback').textContent+=' · You won this scoring set!';else if(d.awarded==='OPPONENT')$('feedback').textContent+=' · The rival won this scoring set.';else if(d.awarded==='TIE')$('feedback').textContent+=' · Even match-up — no point this time.';updateScoreboard();for(const id of ['playerScore','opponentScore']){const el=$(id);if(el){el.classList.remove('score-pop');void el.offsetWidth;el.classList.add('score-pop');}}const progressDone=loadProgress();if(state.playerScore>=5||state.opponentScore>=5){requestFinalVerdict('First to 5 points.');}
  progressDone.then(()=>{$('topXp').textContent=state.xp+' XP';$('statXp').textContent=state.xp;$('statBattles').textContent=state.turns;}).catch(()=>{});if(d.awarded)setTimeout(loadLeaders,4000);
 }catch(e){wait.remove();if(!state.started)return;state.history.pop();playerBubble.remove();$('argument').value=argument;if(window.voxoraShield&&window.voxoraShield.handleError(e,'argument',state))return;const msg=/rate limit|429|temporarily unavailable|AI opponent unavailable/i.test(String(e.message||''))?'The debate arena is busy right now. Your argument is safe — please try again in a moment. No XP was awarded for this attempt.':'Your rival could not reply just now. Your argument is safe — please try again. No XP was awarded for this attempt.';$('feedback').textContent='⏳ '+msg;$('feedback').classList.add('show');toast('The debate arena is busy. Your argument has been saved for retry.');}
 finally{state.busy=false;$('send').disabled=!state.started||$('argument').value.trim().length<8;$('send').hidden=false;$('send').textContent='SEND ARGUMENT ↗';if(state.pendingFinish){const why=state.pendingFinish;state.pendingFinish=null;requestFinalVerdict(why);}}
}
$('send').type='button';
// Capture at document level so the send action still works after the debate panel is moved into the full-screen portal.
$('send').disabled=!state.started;$('send').addEventListener('click',e=>{e.preventDefault();e.stopPropagation();send().catch(error=>{console.error('VOXORA send failed',error);toast('Could not send your argument: '+(error.message||'Please try again.'));});});
document.addEventListener('keydown',e=>{if(e.target&&e.target.id==='argument'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();e.stopPropagation();send().catch(error=>{console.error('VOXORA send failed',error);toast('Could not send your argument: '+(error.message||'Please try again.'));});}},true);
$('profileForm').addEventListener('submit',async e=>{
 e.preventDefault();if(state.isGuest){requireGuestSignIn();return;}const display=$('displayName').value.trim(),username=$('username').value.trim().toLowerCase();
 const payload={display_name:display,username,avatar_choice:state.avatar,clear_avatar:state.avatarChoiceChanged&&!state.customUrl};
 try{
  const r=await fetch('/api/profile',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});const d=await r.json();if(!r.ok)throw new Error(d.error||'Could not save profile');
  if($('avatarFile').files[0]){
   const fd=new FormData();fd.append('file',$('avatarFile').files[0]);
   const up=await fetch('/api/avatar',{method:'POST',body:fd});const ud=await up.json();if(!up.ok)throw new Error(ud.error||'Image upload failed');
   d.profile={...state.profile,...payload,avatar_url:ud.url};
  }else d.profile={...state.profile,...payload,avatar_url:payload.clear_avatar?null:state.profile.avatar_url};
  applyProfile(d.profile);$('profileMsg').textContent='Profile saved successfully.';toast('Your profile has been updated.');
 }catch(err){$('profileMsg').textContent=err.message;toast(err.message);}
});
$('avatarFile').addEventListener('change',()=>{
 const f=$('avatarFile').files[0];if(!f)return;
 if(f.size>5*1024*1024){toast('Image must be 5 MB or smaller.');$('avatarFile').value='';return;}
 state.customUrl=true;state.avatarChoiceChanged=false;const url=URL.createObjectURL(f);$('profileAvatar').innerHTML='<img src="'+url+'" alt="Selected avatar preview">';
 document.querySelectorAll('.avatar-option').forEach(x=>x.classList.remove('selected'));
});
async function loadLeaders(){
 const body=$('leaders');
 body.innerHTML='<tr><td colspan="4">Loading the arena rankings…</td></tr>';
 let all=[];
 try{
  const r=await fetch('/api/leaderboard?refresh='+Date.now(),{cache:'no-store',credentials:'same-origin'});
  const d=await r.json();
  if(!r.ok)throw new Error(d.error||'Leaderboard request failed (HTTP '+r.status+').');
  if(!Array.isArray(d.leaders))throw new Error('Leaderboard response did not contain a players list.');
  all=d.leaders.slice().sort((a,b)=>(Number(b.xp)||0)-(Number(a.xp)||0)||String(a.username||'').localeCompare(String(b.username||'')));
 }catch(e){
  body.innerHTML='<tr><td colspan="4">Could not load leaderboard: '+esc(e.message||'Please refresh and try again.')+'</td></tr>';
  return;
 }
 const league=String(state.leagueFilter||'All');
 const rows=league.toLowerCase()==='all'?all:all.filter(p=>String(p.league||getLeague(p.xp)).toLowerCase()===league.toLowerCase());
 if(!rows.length){
  body.innerHTML='<tr><td colspan="4">No players in this league yet. Be the first to climb!</td></tr>';
 }else{
  body.replaceChildren(...rows.map((p,i)=>{
   const tr=document.createElement('tr');
   const rank=Number(p.rank)||i+1;
   const xp=Number(p.xp)||0;
   const leagueName=String(p.league||getLeague(xp));
   const pic='<img class="leader-avatar cosmetic-'+esc(p.equipped_cosmetic||'aurora')+'" src="'+esc(p.avatar_url||avatarPath(p.avatar_choice))+'" alt="">';
   tr.innerHTML='<td><b class="rank-number">#'+rank+'</b></td><td><div class="leader-player">'+pic+'<span><b>'+esc(p.display_name||'Debater')+'</b>'+((p.isYou||(state.profile&&state.profile.username&&p.username===state.profile.username))?' <span class="you-tag">YOU</span>':'')+'<small>@'+esc(p.username||'player')+'</small></span></div></td><td><span class="league-badge '+leagueName.toLowerCase()+'">'+esc(leagueName)+'</span></td><td><b>'+xp.toLocaleString()+'</b> XP</td>';
   return tr;
  }));
 }
 const username=state.profile&&state.profile.username;
 const me=all.find(p=>username&&p.username===username);
 if(me){
  const xp=Number(me.xp)||0,turns=Number(me.turns)||0;
  $('statRank').textContent='#'+me.rank;
  $('statLeague').textContent=me.league||getLeague(xp);
  $('statXp').textContent=xp.toLocaleString();
  state.xp=xp;state.turns=turns;
  $('topXp').textContent=xp.toLocaleString()+' XP';
  $('statBattles').textContent=turns;
  updateLeagueProgress(xp);
 }
}
function esc(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
async function loadHistory(){
 $('historyRows').innerHTML='<tr><td colspan="4">Loading your saved debates…</td></tr>';
 try{const r=await fetch('/api/debates',{cache:'no-store'});const d=await r.json();if(!r.ok)throw new Error(d.error||'Could not load debate history');const rows=d.debates||[];$('historyRows').innerHTML=rows.length?rows.map(b=>'<tr><td>'+esc((rivals.find(x=>x.id===b.opponent_id)||{}).name||b.opponent_id)+'</td><td>'+esc(b.custom_topic||topicNames[b.topic_id]||b.topic_id)+'</td><td>'+new Date(b.updated_at||b.created_at).toLocaleString()+' · '+esc(b.status)+'</td><td>'+Number(b.player_score||0)+' : '+Number(b.opponent_score||0)+'</td></tr>').join(''):'<tr><td colspan="4">Your first debate will appear here.</td></tr>';}catch(e){$('historyRows').innerHTML='<tr><td colspan="4">'+esc(e.message||'Could not load history')+'</td></tr>';}
}
const clearHistoryButton=$('clearHistory');
if(clearHistoryButton){clearHistoryButton.addEventListener('click',async()=>{if(!window.confirm('Are you sure you want to permanently delete all your debate history? This cannot be undone.'))return;clearHistoryButton.disabled=true;clearHistoryButton.textContent='CLEARING…';try{const r=await fetch('/api/debates',{method:'DELETE'});const d=await r.json();if(!r.ok)throw new Error(d.error||'Could not clear debate history.');localStorage.removeItem('voxora_active_debate');state.currentDebateId=null;await loadHistory();toast('Your debate history has been cleared.');}catch(e){toast(e.message||'Could not clear debate history.');}finally{clearHistoryButton.disabled=false;clearHistoryButton.textContent='CLEAR ALL HISTORY';}});}
let ownerOnlineTimer=null;function renderOwnerOnline(users){$('ownerOnlineCount').textContent=users.length+' ONLINE';$('ownerOnlineList').innerHTML=users.length?users.map(u=>'<div class="owner-online-person"><span class="owner-online-dot"></span><span><b>'+esc(u.display_name)+'</b><small>@'+esc(u.username)+'</small></span><time>Active '+Math.max(0,Math.floor((Date.now()-new Date(u.last_seen).getTime())/1000))+'s ago</time></div>').join(''):'<p class="owner-online-empty">No one is online right now.</p>';}
async function refreshOwnerOnline(){try{const r=await fetch('/api/admin/overview',{cache:'no-store'});const d=await r.json();if(r.ok&&d.isOwner)renderOwnerOnline(d.online||[]);}catch(e){}}
async function loadOwner(){
 if(ownerOnlineTimer)clearInterval(ownerOnlineTimer);
 $('ownerStats').innerHTML='<article><small>OWNER ACCESS</small><b>Checking…</b></article>';
 try{
  const r=await fetch('/api/admin/overview',{redirect:'manual'});
  if(r.status===403||r.type==='opaqueredirect'){toast('Owner access is restricted to the VOXORA project owner.');nav('home');return;}
  const d=await r.json();if(!r.ok||!d.isOwner)throw new Error('Owner access only.');
  $('ownerStats').innerHTML=[['TOTAL USERS',d.stats.users],['ACTIVE · 24H',d.stats.active24h],['DEBATE TURNS',d.stats.debates],['RECORDED VISITS',d.stats.visits]].map(x=>'<article><small>'+x[0]+'</small><b>'+x[1]+'</b></article>').join('');
  renderOwnerOnline(d.online||[]);ownerOnlineTimer=setInterval(()=>{if($('page-owner').classList.contains('active'))refreshOwnerOnline();else{clearInterval(ownerOnlineTimer);ownerOnlineTimer=null;}},15000);
  $('ownerActivity').innerHTML=(d.recent||[]).map(a=>'<tr><td>'+esc(a.display_name)+' <small>@'+esc(a.username)+'</small></td><td>'+esc(a.event_type)+'</td><td>'+esc(a.detail)+'</td><td>'+new Date(a.created_at).toLocaleString()+'</td></tr>').join('')||'<tr><td colspan="4">No activity yet.</td></tr>';
  $('ownerTopics').innerHTML=(d.topics||[]).map(t=>'<div><span>'+esc(topicNames[t.topic_id]||t.topic_id)+'</span><b>'+t.n+'</b></div>').join('')||'No topics yet.';
 }catch(e){$('ownerStats').innerHTML='<article><small>OWNER DASHBOARD</small><b>Restricted</b></article>';toast(e.message||'Owner dashboard unavailable.');}
}
const deviceTip=$('deviceTip');if(deviceTip){const mobileDevice=(navigator.userAgentData&&navigator.userAgentData.mobile)||/Android|iPhone|iPod|IEMobile|Opera Mini/i.test(navigator.userAgent)||(/iPad/i.test(navigator.userAgent));const compactScreen=window.matchMedia('(max-width: 767px)').matches;if(mobileDevice||compactScreen){try{if(!sessionStorage.getItem('voxora-device-tip-seen'))deviceTip.hidden=false;}catch(_){deviceTip.hidden=false;}}else{deviceTip.hidden=true;}const closeDeviceTip=()=>{deviceTip.hidden=true;try{sessionStorage.setItem('voxora-device-tip-seen','1');}catch(_){}};$('deviceTipContinue').addEventListener('click',closeDeviceTip);deviceTip.addEventListener('click',e=>{if(e.target===deviceTip)closeDeviceTip();});}
let myPublicReviewId=null;async function loadPublicReviews(){const list=$('publicReviewList');if(!list)return;list.innerHTML='<p class="review-empty">Loading community reviews…</p>';try{const r=await fetch('/api/reviews',{cache:'no-store'});const d=await r.json();if(!r.ok)throw new Error(d.error||'Could not load reviews.');let mine=null;try{const m=await fetch('/api/my-review',{cache:'no-store'});if(m.ok)mine=await m.json();}catch(e){}myPublicReviewId=mine&&mine.review?Number(mine.review.id):null;const count=Number(d.count)||0,avg=Number(d.average)||0;$('publicAverageRating').textContent=count?avg.toFixed(1)+'/5':'—';$('publicAverageStars').textContent=count?'★'.repeat(Math.round(avg))+'☆'.repeat(5-Math.round(avg)):'☆☆☆☆☆';$('publicReviewCount').textContent=count+' public '+(count===1?'review':'reviews');list.innerHTML=(d.reviews||[]).length?d.reviews.map(review=>'<article class="public-review"><div class="public-review-top"><span class="public-review-stars" aria-label="'+Number(review.rating)+' out of 5 stars">'+'★'.repeat(Number(review.rating))+'☆'.repeat(5-Number(review.rating))+'</span><time>'+new Date(review.created_at).toLocaleDateString()+'</time></div><p>'+esc(review.feedback)+'</p><small>VOXORA player</small>'+(Number(review.id)===myPublicReviewId?'<div class="review-owner-actions"><button type="button" class="editor-tool" data-edit-review="'+Number(review.id)+'">EDIT REVIEW</button><button type="button" class="editor-tool review-delete" data-delete-review="'+Number(review.id)+'">DELETE REVIEW</button></div>':'')+'</article>').join(''):'<p class="review-empty">No public reviews yet. Be the first to share your experience!</p>';}catch(e){list.innerHTML='<p class="review-empty">'+esc(e.message||'Reviews are temporarily unavailable.')+'</p>';}}
$('refreshPublicReviews')?.addEventListener('click',loadPublicReviews);loadPublicReviews();
let selectedFeedbackRating=0;
let editingPublicReviewId=null;const feedbackEditor=$('feedbackText');let feedbackUndoStack=[''],feedbackUndoIndex=0,feedbackUndoTimer=null;function updateFeedbackHistoryButtons(){$('feedbackUndo').disabled=feedbackUndoIndex<=0;$('feedbackRedo').disabled=feedbackUndoIndex>=feedbackUndoStack.length-1;}function recordFeedbackDraft(){const value=feedbackEditor.value;if(feedbackUndoStack[feedbackUndoIndex]===value)return;feedbackUndoStack=feedbackUndoStack.slice(0,feedbackUndoIndex+1);feedbackUndoStack.push(value);if(feedbackUndoStack.length>100)feedbackUndoStack.shift();feedbackUndoIndex=feedbackUndoStack.length-1;updateFeedbackHistoryButtons();}feedbackEditor.addEventListener('input',()=>{clearTimeout(feedbackUndoTimer);feedbackUndoTimer=setTimeout(recordFeedbackDraft,250);});function restoreFeedbackDraft(index){feedbackUndoIndex=index;feedbackEditor.value=feedbackUndoStack[index];feedbackEditor.focus();updateFeedbackHistoryButtons();} $('feedbackUndo').addEventListener('click',()=>{clearTimeout(feedbackUndoTimer);if(feedbackUndoIndex>0)restoreFeedbackDraft(feedbackUndoIndex-1);});$('feedbackRedo').addEventListener('click',()=>{clearTimeout(feedbackUndoTimer);if(feedbackUndoIndex<feedbackUndoStack.length-1)restoreFeedbackDraft(feedbackUndoIndex+1);});$('feedbackClear').addEventListener('click',()=>{if(feedbackEditor.value){feedbackEditor.value='';recordFeedbackDraft();}});function selectFeedbackRating(value){selectedFeedbackRating=Number(value);$('feedbackRating').value=String(selectedFeedbackRating);document.querySelectorAll('.rating-star').forEach(star=>{const active=Number(star.dataset.rating)<=selectedFeedbackRating;star.classList.toggle('selected',active);star.setAttribute('aria-checked',String(Number(star.dataset.rating)===selectedFeedbackRating));});}function cancelPublicReviewEdit(){editingPublicReviewId=null;$('feedbackEditingNote').hidden=true;$('sendAppFeedback').textContent='SEND FEEDBACK';feedbackEditor.value='';$('feedbackEmail').value='';$('feedbackPublic').checked=false;selectFeedbackRating(0);feedbackUndoStack=[''];feedbackUndoIndex=0;updateFeedbackHistoryButtons();} $('cancelReviewEdit').addEventListener('click',cancelPublicReviewEdit);$('publicReviewList').addEventListener('click',async function(e){const edit=e.target.closest('[data-edit-review]');const del=e.target.closest('[data-delete-review]');if(edit){const r=await fetch('/api/my-review',{cache:'no-store'});const d=await r.json();if(!r.ok||!d.review||Number(d.review.id)!==Number(edit.dataset.editReview)){toast('Could not load your review.');return;}editingPublicReviewId=Number(d.review.id);feedbackEditor.value=d.review.feedback;feedbackUndoStack=['',feedbackEditor.value];feedbackUndoIndex=1;updateFeedbackHistoryButtons();selectFeedbackRating(d.review.rating);$('feedbackPublic').checked=true;$('feedbackEditingNote').hidden=false;$('sendAppFeedback').textContent='SAVE REVIEW';$('appFeedbackStatus').textContent='You are editing your published review.';$('appFeedbackForm').scrollIntoView({behavior:'smooth',block:'center'});}if(del){if(!confirm('Delete your public review? This cannot be undone.'))return;const r=await fetch('/api/my-review',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:Number(del.dataset.deleteReview)})});const d=await r.json();if(!r.ok){toast(d.error||'Could not delete review.');return;}if(editingPublicReviewId===Number(del.dataset.deleteReview))cancelPublicReviewEdit();toast(d.message);await loadPublicReviews();}});
document.querySelectorAll('.rating-star').forEach(btn=>btn.addEventListener('click',()=>{
 selectedFeedbackRating=Number(btn.dataset.rating);$('feedbackRating').value=String(selectedFeedbackRating);
 document.querySelectorAll('.rating-star').forEach(star=>{const active=Number(star.dataset.rating)<=selectedFeedbackRating;star.classList.toggle('selected',active);star.setAttribute('aria-checked',String(Number(star.dataset.rating)===selectedFeedbackRating));});
}));
$('appFeedbackForm').addEventListener('submit',async e=>{
 e.preventDefault();if(state.isGuest){requireGuestSignIn();return;}const button=$('sendAppFeedback'),status=$('appFeedbackStatus');
 if(!selectedFeedbackRating){status.textContent='Please select a star rating.';return;}
 const feedback=$('feedbackText').value.trim();if(feedback.length<5){status.textContent='Please add a little more detail.';return;}
 button.disabled=true;status.textContent='Sending your feedback…';
 try{const editing=Number(editingPublicReviewId||0);const r=await fetch(editing?'/api/my-review':'/api/feedback',{method:editing?'PATCH':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:editing||undefined,rating:selectedFeedbackRating,email:$('feedbackEmail').value.trim(),feedback,show_publicly:$('feedbackPublic').checked})});const d=await r.json();if(!r.ok)throw new Error(d.error||'Could not submit feedback.');status.textContent=d.message;cancelPublicReviewEdit();await loadPublicReviews();}
 catch(err){status.textContent=err.message||'Something went wrong. Please try again.';}
 finally{button.disabled=false;}
});
$('signOut').addEventListener('click',async()=>{await window.hatchable.auth.signOut();location.href='/login';});
init();
// Theme Studio: keep each signed-in player's choice on this device.
let themeUserSelected=false;
const voxoraThemes={default:'VOXORA Original',christmas:'Christmas Wonderland',nature:'Nature Escape',fire:'Fire Realm',water:'Water Realm',air:'Air Realm',aesthetic:'Aesthetic'};
function themeStorageKey(){return 'voxora_theme_'+String(state.profile?.username||'guest').toLowerCase();}
const themeHeroContent={
default:{kicker:'✦ VOXORA ORIGINAL ✦',title:'Enter the Arena',description:'Challenge minds. Test your logic. Rise through the ranks.',button:'ENTER THE DEBATE ARENA',accent:'✦　✧　✦　✧　✦',image:'/images/theme-default.svg',alt:'VOXORA original anime-inspired arena'},
christmas:{kicker:'✦ VOXORA WINTER FESTIVAL ✦',title:'Merry Christmas',description:'Let your ideas shine brighter than the winter stars.',button:'ENTER THE DEBATE ARENA',accent:'✦　❄　✧　❄　✦　❄　✧',image:'https://res.cloudinary.com/tar7u2co/image/upload/v1796308528/christ.jpg',alt:'Santa flying across a moonlit snowy village'},
/* Halloween theme removed */
nature:{kicker:'✦ VOXORA NATURE ESCAPE ✦',title:'Find Your Wild',description:'Breathe in the calm. Sharpen your mind. Let your ideas grow.',button:'ENTER THE ARENA',accent:'🍃　✦　🌿　✦　🍃',image:'https://res.cloudinary.com/tar7u2co/image/upload/v1796308521/nature.jpg',alt:'Enchanted green forest and mountain valley'},
fire:{kicker:'✦ VOXORA FIRE REALM ✦',title:'Ignite Your Spirit',description:'Bring the heat. Make bold arguments. Leave a blazing impression.',button:'IGNITE THE ARENA',accent:'🔥　✦　♨　✦　🔥',image:'https://res.cloudinary.com/tar7u2co/image/upload/v1796308514/fire.jpg',alt:'Volcanic mountains and glowing flames'},
water:{kicker:'✦ VOXORA WATER REALM ✦',title:'Dive Into Debate',description:'Stay fluid. Think deep. Let every argument make waves.',button:'DIVE INTO THE ARENA',accent:'🌊　✦　💧　✦　🌊',image:'https://res.cloudinary.com/tar7u2co/image/upload/v1796308509/water.jpg',alt:'Deep blue ocean and rolling waves'},
air:{kicker:'✦ VOXORA SKY KINGDOM ✦',title:'Rise Above',description:'See every angle. Think beyond limits. Let your ideas take flight.',button:'TAKE FLIGHT',accent:'☁　✦　🕊　✦　☁',image:'https://res.cloudinary.com/tar7u2co/image/upload/v1796308503/air.jpg',alt:'Cloud kingdom and open blue sky'},
aesthetic:{kicker:'✦ VOXORA DREAMSCAPE ✦',title:'A World of Wonder',description:'Soft colours. Clear thoughts. Beautifully unexpected debates.',button:'EXPLORE THE ARENA',accent:'🌷　✦　✨　✦　🌷',image:'https://res.cloudinary.com/tar7u2co/image/upload/v1796308497/aesthetic.jpg',alt:'Dreamy pastel fantasy landscape'}
};
function applyVoxoraTheme(theme,save=true){const selected=Object.prototype.hasOwnProperty.call(voxoraThemes,theme)?theme:'default';if(save)themeUserSelected=true;document.documentElement.dataset.theme=selected;document.body.dataset.theme=selected;const desktopTheme=window.matchMedia('(min-width:651px)').matches&&!/Android|iPhone|iPod|IEMobile|Opera Mini/i.test(navigator.userAgent);const palettes={default:['#0b0a14','#29204b','#1d1a2e'],christmas:['#071c35','#1b5885','#153b61'],nature:['#0c211b','#376c48','#214735'],fire:['#260d0a','#a43b1d','#5b2618'],water:['#071c2b','#176b91','#12435a'],air:['#13263c','#6799c5','#2b4d6d'],aesthetic:['#271c2a','#9b6b89','#4b374a']};const palette=palettes[selected]||palettes.default;const root=document.documentElement,shell=document.querySelector('.app-shell'),main=document.querySelector('.main-area');const artwork=themeHeroContent[selected].image;root.style.setProperty('background-color',palette[0],'important');document.body.style.setProperty('background','linear-gradient(180deg,rgba(5,5,12,.72),rgba(5,5,12,.84)),url(\"'+artwork+'\") center center / cover fixed no-repeat','important');document.body.style.setProperty('background-attachment',window.voxoraIsMobile?'scroll':'fixed','important');document.body.style.setProperty('min-height','100vh','important');[shell,main].forEach(el=>{if(el)el.style.setProperty('background','transparent','important');});document.querySelectorAll('[data-theme-choice]').forEach(card=>{const active=card.dataset.themeChoice===selected;card.classList.toggle('selected',active);card.setAttribute('aria-pressed',String(active));});const label=voxoraThemes[selected];const status=$('themeCurrent');if(status)status.textContent='Current theme: '+label;const hero=themeHeroContent[selected];if(hero){const set=(id,value)=>{const el=$(id);if(el)el.textContent=value;};set('themeHeroKicker',hero.kicker);set('themeHeroTitle',hero.title);set('themeHeroDescription',hero.description);set('themeHeroButton',hero.button);set('themeHeroAccent',hero.accent);const art=$('themeHeroArt');if(art){art.style.backgroundImage='linear-gradient(90deg,var(--bg) 0%,transparent 68%),url("'+hero.image+'")';art.setAttribute('aria-label',hero.alt);}}if(save){try{localStorage.setItem(themeStorageKey(),selected);}catch(e){}}}
document.querySelectorAll('[data-theme-choice]').forEach(card=>card.addEventListener('click',()=>{if(state.isGuest){requireGuestSignIn();return;}applyVoxoraTheme(card.dataset.themeChoice);const mobileThemeView=window.matchMedia('(max-width: 650px)').matches||/Android|iPhone|iPod|IEMobile|Opera Mini/i.test(navigator.userAgent);const refreshNote=$('mobileThemeRefreshNote');if(refreshNote)refreshNote.hidden=!mobileThemeView;toast(mobileThemeView?'Theme saved. Refresh this page once to apply it fully.':voxoraThemes[card.dataset.themeChoice]+' theme applied!');}));
// applyProfile restores the saved theme after the authenticated profile loads.