(function(){
'use strict';
/* Device detection + device-specific tweaks.
   - window.voxoraIsMobile is true on phones/tablets (touch devices). Mobile-only tweaks key off it.
   - Desktop only: the "Use my topic" button blinks once a topic has been typed, until it is clicked. */
var ua=navigator.userAgent||'';
var mobile=!!((navigator.userAgentData&&navigator.userAgentData.mobile)||/Android|iPhone|iPod|IEMobile|Opera Mini|iPad|Mobile/i.test(ua)||(/Macintosh/i.test(ua)&&navigator.maxTouchPoints>1));
try{if(!mobile&&window.matchMedia&&window.matchMedia('(pointer:coarse)').matches&&window.innerWidth<=900)mobile=true;}catch(e){}
window.voxoraIsMobile=mobile;
document.documentElement.classList.add(mobile?'vx-mobile':'vx-desktop');

/* Mobile only: fit the page to the screen and block pinch / double-tap / focus zoom. */
if(mobile){
  try{
    var vp=document.querySelector('meta[name="viewport"]');
    var content='width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover';
    if(vp)vp.setAttribute('content',content);else{vp=document.createElement('meta');vp.name='viewport';vp.content=content;document.head.appendChild(vp);}
    ['gesturestart','gesturechange','gestureend'].forEach(function(t){document.addEventListener(t,function(e){e.preventDefault();},{passive:false});});
    document.addEventListener('touchmove',function(e){if(e.touches&&e.touches.length>1&&e.cancelable)e.preventDefault();},{passive:false});
    var lastTap=0;
    document.addEventListener('touchend',function(e){var n=Date.now();if(n-lastTap<350&&e.cancelable&&!(e.target.closest&&e.target.closest('input,textarea,select,a,button,video')))e.preventDefault();lastTap=n;},{passive:false});
  }catch(e){}
}

function init(){
  if(mobile)return;
  var input=document.getElementById('customTopic'),btn=document.getElementById('useCustomTopic');
  if(!input||!btn)return;
  var applied='';
  function refresh(){var v=input.value.trim();btn.classList.toggle('vx-blink',v.length>=8&&v!==applied);}
  input.addEventListener('input',refresh);
  btn.addEventListener('click',function(){var v=input.value.trim();if(v.length>=8)applied=v;refresh();});
  var clear=document.getElementById('clearCustomTopic'),reset=document.getElementById('resetArenaOptions'),ideas=document.getElementById('freshIdeas');
  [clear,reset].forEach(function(b){if(b)b.addEventListener('click',function(){applied='';setTimeout(refresh,0);});});
  if(ideas)ideas.addEventListener('change',function(){setTimeout(function(){applied=input.value.trim();refresh();},0);});
  refresh();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
