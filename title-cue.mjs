/** Optional local-only title cue. No audio asset, network speech, standalone
 * playback clock, or page-load sound. Call startFromGesture only from the
 * explicit Enter with music action; call cancel before other transport actions. */
export const TITLE_CUE='The Vanishing Sound';
export const TITLE_CUE_LIMIT_MS=2250;
const FALLBACK_DELAY_MS=35;
const localEnglish=v=>v?.localService===true&&/^en(?:[-_]|$)/i.test(v.lang||'');
export function chooseLocalEnglishVoice(voices=[]){
 const score=v=>{
  const n=(v.name||'').toLowerCase();
  // Prefer familiar lower-register local voices; no assumption about actual gender/pitch.
  return (/david|mark|george|ryan|daniel|alex|ravi|james|guy|fred|male\b/.test(n)?10:0)
    +(/^en[-_](us|gb|in)$/i.test(v.lang||'')?3:0)+(v.default?1:0);
 };
 return Array.from(voices||[]).filter(localEnglish).sort((a,b)=>score(b)-score(a))[0]||null;
}
const clamp01=value=>Number.isFinite(value)?Math.min(1,Math.max(0,value)):0;
export function createTitleCue({
 win=globalThis,
 synth=win.speechSynthesis,
 Utterance=win.SpeechSynthesisUtterance,
 setTimer=win.setTimeout.bind(win),
 clearTimer=win.clearTimeout.bind(win),
 isGesture=()=>!win.navigator?.userActivation||win.navigator.userActivation.isActive,
 limitMs=TITLE_CUE_LIMIT_MS,
}={}){
 let active=null,serial=0,disposed=false;
 // Warm the browser's local voice list silently, without speaking or loading media.
 try{synth?.getVoices?.()}catch{}
 function clear(entry){
  if(entry.timer!==null)clearTimer(entry.timer);
  if(entry.fallback!==null)clearTimer(entry.fallback);
  entry.timer=entry.fallback=null;
  if(entry.utterance){entry.utterance.onend=null;entry.utterance.onerror=null;}
 }
 function stopOwned(entry){
  if(!entry.utterance)return;
  // We only start if no other synthesis is queued. Cancel solely while our cue is owned.
  try{synth.cancel()}catch{}
 }
 function abort(reason='cancelled'){
  ++serial;
  const entry=active;active=null;if(!entry)return false;
  clear(entry);stopOwned(entry);entry.reason=reason;return true;
 }
 function finish(entry,reason,stop=false){
  if(active!==entry||entry.id!==serial)return;
  if(entry.timer!==null)clearTimer(entry.timer);entry.timer=null;
  if(entry.utterance){entry.utterance.onend=null;entry.utterance.onerror=null;}
  if(stop)stopOwned(entry);
  entry.utterance=null;
  const play=()=>{
   if(active!==entry||entry.id!==serial)return;
   active=null;clear(entry);
   try{const result=entry.play();result?.catch?.(()=>{})}catch{}
  };
  // Let browser cancel drain briefly before starting music. Still bounded <2.5 s.
  if(stop){entry.fallback=setTimer(play,FALLBACK_DELAY_MS);}else play();
 }
 function startFromGesture({unlock,play,volume=1}={}){
  if(disposed||active||typeof play!=='function'||!isGesture())return false;
  const entry={id:++serial,play,timer:null,fallback:null,utterance:null};active=entry;
  // Unlock/resume Web Audio synchronously while the explicit click activation is live.
  try{const result=unlock?.();result?.catch?.(()=>{})}catch{finish(entry,'unlock-failed');return true;}
  const level=clamp01(volume);
  if(!synth||typeof Utterance!=='function'||!level){finish(entry,'unavailable');return true;}
  let voice;
  try{
   // Never send title to remote synthesis; an unknown/empty local voice list is a safe fallback.
   if(synth.speaking||synth.pending){finish(entry,'busy');return true;}
   voice=chooseLocalEnglishVoice(synth.getVoices?.());
  }catch{finish(entry,'unavailable');return true;}
  if(!voice){finish(entry,'no-local-voice');return true;}
  try{
   const utterance=new Utterance(TITLE_CUE);entry.utterance=utterance;
   utterance.voice=voice;utterance.lang=voice.lang||'en-US';utterance.pitch=.64;utterance.rate=.88;
   utterance.volume=Math.min(.8,level);
   utterance.onend=()=>finish(entry,'ended');
   utterance.onerror=()=>finish(entry,'speech-error',true);
   entry.timer=setTimer(()=>finish(entry,'timeout',true),Math.max(100,Math.min(TITLE_CUE_LIMIT_MS,Number(limitMs)||TITLE_CUE_LIMIT_MS)));
   synth.speak(utterance);
  }catch{finish(entry,'speech-failed',true)}
  return true;
 }
 function dispose(){if(disposed)return;disposed=true;abort('disposed');}
 return {startFromGesture,cancel:abort,dispose,isActive:()=>!!active};
}
