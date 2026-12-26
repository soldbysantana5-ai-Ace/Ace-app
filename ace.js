'use strict';
const byId = id => document.getElementById(id);
const chat = byId('chat'), form = byId('form'), input = byId('input'), mic = byId('speaker-btn');
const dialog = byId('settings'), goSettings = byId('settings-btn');
const storefront = location.hostname === 'www.soldbysantana.com' || location.hostname === 'soldbysantana.com';
// V2 sellable customer Ace: same app, invite-code gated. Branding switchable:
// change name/avatar here later (e.g. Max) without touching logic.
const BRAND = { name: 'Ace', avatar: './ace-hooded-gold.webp', greeting: "What's up? I'm Ace — Santana built me." };
const customer = !storefront && new URLSearchParams(location.search).has('customer');
const personalServer='https://ace-brain.onrender.com';
const endpoint = storefront ? '/api/ace-storefront/' : customer ? 'https://ace-brain.onrender.com/api/ace-customer' : 'https://ace-brain.onrender.com/api/ace-personal';
const avatar = './ace-front.webp';
byId('icon-fav').href = avatar;
if (storefront) byId('icon-apple').href = avatar;
const personalPlaybackRate = 1.2;
const onlineVoicePlaybackRate = 1;
const requestMessageLimit = storefront ? 11 : 8;
let lastWarm=0;
function warmBrain(){ if(storefront||Date.now()-lastWarm<20000)return; lastWarm=Date.now(); fetch(personalServer+'/health',{cache:'no-store'}).catch(()=>{}); }
byId('ace-img').src = BRAND.avatar;
// A5/V2 avatar: custom picture is cover-cropped square, clipped into a
// rounded head silhouette (not a flat rectangle), ghost mouth overlay is
// removed entirely for custom faces, speaking = subtle bob/scale instead.
function applyAvatar(data){
  const ring=byId('avatar-ring'), img=byId('ace-img');
  if(data){ img.src=data; ring.dataset.custom='1'; }
  else { img.src=BRAND.avatar; delete ring.dataset.custom; }
  byId('ace-mouth-frame').style.display=data?'none':'';
}
if(!storefront && !customer){
  const savedAvatar=(()=>{try{return localStorage.getItem('ace.avatar')||''}catch{return ''}})();
  if(savedAvatar)applyAvatar(savedAvatar);
  const label=document.createElement('label');
  label.textContent='Ace avatar — pick a picture and he becomes it ';
  const file=document.createElement('input');
  file.type='file'; file.accept='image/*'; file.id='ace-avatar-file';
  const faceReset=document.createElement('button'); faceReset.type='button'; faceReset.textContent='Reset Ace face';
  faceReset.style.cssText='display:block;margin:6px auto;padding:8px 16px;border-radius:999px;border:1px solid #c9a227;background:#1a1a1a;color:#ffd867;font-weight:700';
  const clearAvatar=()=>{ try{localStorage.removeItem('ace.avatar')}catch{} applyAvatar(''); };
  faceReset.onclick=clearAvatar;
  byId('status-text')?.after(faceReset);
  const reset=document.createElement('button');
  reset.type='button'; reset.textContent='Back to original Ace';
  reset.onclick=clearAvatar;
  file.onchange=()=>{
    const f=file.files?.[0]; if(!f)return;
    const url=URL.createObjectURL(f), img=new Image();
    img.onload=()=>{
      // Cover-crop to square, biased to upper-center where faces usually are.
      const side=Math.min(img.width,img.height);
      const sx=(img.width-side)/2, sy=Math.max(0,(img.height-side)*0.18);
      const c=document.createElement('canvas'); c.width=c.height=640;
      c.getContext('2d').drawImage(img,sx,sy,side,side,0,0,640,640);
      const data=c.toDataURL('image/jpeg',.88);
      applyAvatar(data); try{localStorage.setItem('ace.avatar',data)}catch{}
      URL.revokeObjectURL(url);
    };
    img.src=url;
  };
  label.append(file,reset);
  byId('voice').closest('label').before(label);
}
goSettings.hidden = storefront || customer;
if (storefront) document.querySelector('h1').textContent = 'Ace · Sold by Santana';
const read = (area, key) => { try { return window[area].getItem(key) || ''; } catch { return ''; } };
const save = (area, key, value) => { try { value ? window[area].setItem(key,value) : window[area].removeItem(key); } catch {} };

const styleKey='ace.personal.style.v1';
const styles={classic:'Classic Ace',after:'After Hours Ace (18+)',business:'Business Ace'};
let styleId='classic';
let stylePicker;
if(!storefront && !customer){
  const savedStyle=read('localStorage',styleKey);
  if(Object.hasOwn(styles,savedStyle)) styleId=savedStyle;
  const label=document.createElement('label');
  label.textContent='Personality ';
  stylePicker=document.createElement('select');
  stylePicker.id='ace-personality';
  for(const [id,title] of Object.entries(styles))stylePicker.add(new Option(title,id));
  stylePicker.value=styleId;
  const hint=document.createElement('small');
  hint.textContent='Try “Ace, switch to business mode.” Your voice stays the same. After Hours uses adult language.';
  label.append(stylePicker,hint);
  byId('voice').closest('label').before(label);
  goSettings.addEventListener('click',()=>{stylePicker.value=styleId});
}
function chooseStyle(id){
  if(storefront || !Object.hasOwn(styles,id))return;
  stylePicker.value=styleId=id;
  save('localStorage',styleKey,id);
  return read('localStorage',styleKey)===id;
}
function styleCommand(cmd){
  const q=cmd.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[¿?!.,-]/g,' ').trim().replace(/\s+/g,' ');
  const es=conversationLanguage()==='es';
  if(/^(who do you report (?:back )?to|who do you work for|a quien (?:reportas|le reportas))$/.test(q))
    return es?'Trabajo para ti. Para generar respuestas, Ace Brain envía tu pregunta, contexto reciente y preferencias a OpenAI. La voz en línea también procesa el texto de mis respuestas.':
      (styleId==='business'?'I work for you. ':'I work for you, Santana. ')+'For AI replies, Ace Brain sends your question, recent context and preferences to OpenAI. Online speech also processes my reply text.';
  const m=q.match(/^(?:(?:switch|change|go)(?: back)? to |(?:cambia|cambiar) (?:a |al )?(?:modo )?)(classic|clasico|business|negocios|after hours|afterhours|nocturno)(?: ace)?(?: mode)?(?: please| por favor)?$/);
  if(!m)return;
  const id=/^(classic|clasico)$/.test(m[1])?'classic':/^(business|negocios)$/.test(m[1])?'business':'after';
  const saved=chooseStyle(id);
  return (es?{classic:'Volvemos al clásico.',business:'Modo de negocios activado.',after:'Modo nocturno activado.'}:
    {classic:'Classic Ace is back.',business:'Business mode is on.',after:'After Hours. What’s up, bro?'})[id]+(saved?'':es?' Solo por ahora.':' For this session only.');
}

let notes = (storefront || customer) ? '' : read('localStorage','ace.memory');
let tasks = (storefront || customer) ? '' : read('localStorage','ace.tasks');
let safeguards = (storefront || customer) ? '' : read('localStorage','ace.safeguards');
const month = () => new Date().toISOString().slice(0,7);
function usage() {
  try { const saved = JSON.parse(read('localStorage','ace.usage')); if(saved?.month===month() && Number.isFinite(saved.replies) && Number.isFinite(saved.tokens)) return saved; } catch {}
  return {month:month(), replies:0, tokens:0};
}
function showUsage() { const u=usage(); byId('usage').textContent='This month on this device: '+u.replies+' replies, '+u.tokens+' text tokens reported by the server. Not cellular usage or a bill.'; }
let access = storefront ? '' : customer ? read('localStorage','ace.customer.token') : (read('sessionStorage','ace.access') || read('sessionStorage','aceAccessKey'));
const deviceKey='ace.device.v1';
function activeToken(s){
  const m=/^ace1\.(\d{13})\.[a-f0-9]{32}\.[\w-]{43}$/.exec(s);
  return !!m && +m[1]>Date.now();
}
if(!storefront && !customer){
 const stored=read('localStorage',deviceKey);
 if(activeToken(stored))access=stored;
 else if(stored)save('localStorage',deviceKey,'');
 if(access.startsWith('ace1.')&&!activeToken(access))access='';
}
function forgetAccess(){
 access='';
 save('localStorage',deviceKey,'');
 for(const k of ['ace.access','aceAccessKey'])save('sessionStorage',k,'');
}
async function rememberDevice(code){
 const r=await fetch(personalServer+'/api/ace-personal/device',{method:'POST',headers:{Authorization:'Bearer '+code},cache:'no-store',signal:AbortSignal.timeout(60000)});
 if(!r.ok)throw Error(r.status===401?'Check your personal access code.':'Unable to remember this device. Try again.');
 const {token}=await r.json();
 if(!activeToken(token))throw Error('Invalid session. Try again.');
 return token;
}
let chosenVoice = customer ? 'ace-en' : read('localStorage','ace.voice');
const synth = window.speechSynthesis;
const presets={ 'ace-en':{lang:'en-US',label:'Ace · Natural conversational'}, 'ace-es':{lang:'es-MX',label:'Ace · Español natural'} };
const preset=v=>Object.hasOwn(presets,v)?presets[v]:null;
let cloudEnabled=customer || (!storefront && read('localStorage','ace.voiceOnline')==='yes');
let previewAudio, speakerContext, onlineJob, onlineSource;
function stopPreview() { if(previewAudio){previewAudio.pause();previewAudio=null;} }
function voiceDisclosure(){
  if(byId('cloud-disclosure'))byId('cloud-disclosure').hidden=!preset(byId('voice').value);
}
function selectedVoiceLocale(){
  return preset(chosenVoice)?.lang || synth?.getVoices().find(v=>v.voiceURI===chosenVoice)?.lang || '';
}
function recognitionLanguage(){
  return selectedVoiceLocale() || 'en-US';
}
function conversationLanguage(){
  const locale=selectedVoiceLocale().toLowerCase().split(/[-_]/)[0];
  return locale==='es' || locale==='en' ? locale : undefined;
}
function voices(useSaved=false) {
  const select = byId('voice');
  const current=useSaved?chosenVoice:(select.value || chosenVoice);
  select.replaceChildren(new Option('Device default',''));
  if(!storefront && byId('cloud-disclosure')) for(const [id,v] of Object.entries(presets)) select.add(new Option(v.label,id));
  for (const v of synth?.getVoices() || []) select.add(new Option(v.name + ' (' + v.lang + ')', v.voiceURI));
  select.value=current;
  if(select.value!==current) select.value='';
  voiceDisclosure();
}
voices(true);
synth?.addEventListener?.('voiceschanged',()=>voices());
byId('voice').addEventListener('change',()=>{stopPreview();synth?.cancel();if(byId('voice-status'))byId('voice-status').textContent='';voiceDisclosure();});
goSettings.onclick = () => {
  if (storefront) return; end();
  if(byId('keep-context'))byId('keep-context').checked=rememberChat;
  if(byId('pause'))byId('pause').value=pause(); byId('memory').value=notes; byId('access').value='';
  if(byId('trust')){
    byId('trust').checked=activeToken(read('localStorage',deviceKey))||read('localStorage','ace.tabOnly')!=='yes';
    byId('login-info').textContent=activeToken(read('localStorage',deviceKey))?'Remembered until '+new Date(+access.split('.')[1]).toLocaleDateString():access?'Signed in for this tab.':'Enter your code once to sign in.';
    byId('access').placeholder=access?'Leave blank to keep current access':'Personal access code';
    byId('forget').hidden=!access;
  }
  byId('tasks').value=tasks; byId('safeguards').value=safeguards;
  if(byId('cloud-consent'))byId('cloud-consent').checked=cloudEnabled;
  if(byId('voice-status'))byId('voice-status').textContent=''; showUsage(); voices(true); void window.ACE_PROTOCOL?.load(access); dialog.showModal();
};
if(!storefront && byId('forget'))byId('forget').onclick=()=>{
 forgetAccess();window.ACE_PROTOCOL?.clear();byId('access').value='';history=[];chat.replaceChildren();dialog.close();end('Signed out. Open Settings to sign in.');
};
byId('settings-form').addEventListener('submit', async event => {
  if (event.submitter?.value !== 'save') return;
  const pick=byId('voice').value;
  if(preset(pick) && !byId('cloud-consent')?.checked){
    event.preventDefault();
    byId('voice-status').textContent='For live Ace voice, check “Use online speech,” or choose a device voice.';
    return;
  }
  const trust=byId('trust');
  const entry=byId('access').value.trim();
  let nextAccess=entry||access;
  if(trust&&!storefront){
    event.preventDefault();
    if(trust.checked && nextAccess && !activeToken(nextAccess)){
      const controls=Array.from(event.target.elements);
      const cancel=e=>e.preventDefault();
      dialog.addEventListener('cancel',cancel);
      controls.forEach(el=>el.disabled=true);
      byId('login-info').textContent='Signing in…';
      try{nextAccess=await rememberDevice(nextAccess)}
      catch(err){byId('login-info').textContent=err.message;byId('login-info').scrollIntoView({block:'center'});return}
      finally{controls.forEach(el=>el.disabled=false);dialog.removeEventListener('cancel',cancel)}
    }
    save('localStorage','ace.tabOnly',trust.checked?'':'yes');
    const stored=trust.checked?nextAccess:'';
    save('localStorage',deviceKey,stored);
    if(read('localStorage',deviceKey)!==stored){byId('login-info').textContent='Check browser storage permissions.';return}
    if(!vault.saveEdits())return;
    dialog.close();
  }
  if(byId('pause'))save('localStorage','ace.pause.quick.v2',byId('pause').value);
  if(!storefront)chooseStyle(stylePicker.value);
  notes = byId('memory').value.trim().slice(0,3000);
  tasks = byId('tasks').value.trim().slice(0,1500);
  safeguards = byId('safeguards').value.trim().slice(0,1000);
  access=nextAccess;byId('access').value='';
  if(!storefront && byId('keep-context')){
    const wasEnabled=rememberChat;
    rememberChat=byId('keep-context').checked;
    save('localStorage','ace.resume',rememberChat?'yes':'');
    if(!rememberChat)save('localStorage','ace.recent','');
    else if(!history.length)resumeChat();
    else if(!wasEnabled)persistChat();
  }
  chosenVoice=pick;
  cloudEnabled=Boolean(preset(pick) && byId('cloud-consent')?.checked);
  save('localStorage','ace.voiceOnline',cloudEnabled?'yes':'');
  save('localStorage','ace.memory',notes);
  save('sessionStorage','ace.access',trust?.checked?'':access);
  save('sessionStorage','aceAccessKey','');
  save('localStorage','ace.tasks',tasks);
  save('localStorage','ace.safeguards',safeguards);
  save('localStorage','ace.voice',chosenVoice);
});
byId('hear-voice').onclick=()=>{
  stopPreview(); synth?.cancel();
  const selection=byId('voice').value, fixed=preset(selection), status=byId('voice-status') || {textContent: ''};
  if(fixed){
    const source=window.ACE_VOICE_SAMPLES?.[selection];
    if(!source){status.textContent='Refresh the page to reload the voice samples.';return;}
    const audio=new Audio(source);
    audio.playbackRate=onlineVoicePlaybackRate;
    previewAudio=audio; status.textContent='Playing '+fixed.label+'…';
    audio.onended=()=>{if(previewAudio===audio){previewAudio=null;status.textContent='';}};
    const fail=()=>{if(previewAudio===audio){previewAudio=null;status.textContent='Preview unavailable. Try again.';}};
    audio.onerror=fail;
    audio.play().catch(fail);
    return;
  }
  if(!synth || !window.SpeechSynthesisUtterance){status.textContent='Device voices aren’t available here.';return;}
  const v=synth.getVoices().find(v=>v.voiceURI===selection);
  if(selection && !v){status.textContent='This device voice was not found.';return;}
  const demo=new SpeechSynthesisUtterance(v?.lang?.startsWith('es')?'Qué tal, Santana. Soy Ace. Dime en qué estás trabajando.':'Hey Santana. Ace here. What are we working on?');
  demo.rate=personalPlaybackRate; demo.lang=v?.lang || 'en-US'; if(v)demo.voice=v;
  demo.onerror=()=>{status.textContent='This device voice could not play.';};
  try{synth.speak(demo);}catch{status.textContent='This device voice could not play.';}
};
dialog.addEventListener('close',()=>{stopPreview();synth?.cancel();});
let history = [], handsFree = false, state = 'idle', active = false, halted = false, timer, restart, spoken, request;
let rememberChat=!storefront && read('localStorage','ace.resume')==='yes';
function persistChat(){
  if(!rememberChat || !access || read('localStorage','ace.resume')!=='yes')return;
  const data=JSON.stringify(history.slice(-10));
  save('localStorage','ace.recent',data);
  if(read('localStorage','ace.recent')!==data)add('Chat could not be saved in this browser.','ace');
}
function resumeChat(){
  if(!rememberChat || !access)return;
  try{
    const saved=JSON.parse(read('localStorage','ace.recent')||'[]');
    if(Array.isArray(saved)&&saved.length<=10&&saved.every(m=>m&&['user','assistant'].includes(m.role)&&typeof m.content==='string'))history=saved;
  }catch{}
}
resumeChat();
if(!storefront && byId('clear-context'))byId('clear-context').onclick=()=>{
  if(request){byId('voice-status').textContent='Wait for the reply before clearing.';return}
  if(!confirm('Clear this chat and its saved context? Your notes will stay.'))return;
  history=[];save('localStorage','ace.recent','');chat.replaceChildren();
  byId('voice-status').textContent=read('localStorage','ace.recent')?'Could not erase browser storage.':'Recent chat cleared.';
};
let transcript = '', prefix='', lastEnded = 0, micReady=0;
const pause=()=>read('localStorage','ace.pause.quick.v2')||(read('localStorage','ace.pause')==='review'?'review':'450');
const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
const rec = Speech ? new Speech() : null;
let finalWords='', speechInProgress=false, finishingTurn=false, voiceGuard, finishGuard, reviewReady=false;
// S9 no-beep: personal Live keeps ONE continuous recognizer open across turns.
// Android beeps on every recognition start/stop, so we never stop/start between turns.
let turnFinal='', restartDelay=300;
const keepMicOpen=()=>!storefront && handsFree && !wakeOnly;
let mouthFrame=0, mouthClose;
function mouthShape(amount){
  const ring=byId('avatar-ring');
  ring.toggleAttribute('data-mouth-active',amount>0);
  ring.style?.setProperty('--ace-mouth-open',String(Math.min(1.45, .35+Math.max(0,amount))));
}
function stopMouth(){
  if(mouthFrame)window.cancelAnimationFrame?.(mouthFrame);
  mouthFrame=0;clearTimeout(mouthClose);mouthShape(0);
}
function followAudio(context,buffer){
  stopMouth();
  if(!window.requestAnimationFrame || !buffer?.getChannelData || !buffer.sampleRate)return;
  const channel=buffer.getChannelData(0), rate=buffer.sampleRate, start=context.currentTime;
  const tick=()=>{
    const offset=Math.max(0,Math.floor((context.currentTime-start)*rate*onlineVoicePlaybackRate));
    if(!handsFree || context.state!=='running' || offset>=channel.length){stopMouth();return;}
    const end=Math.min(channel.length,offset+Math.floor(rate*.026));
    const step=Math.max(1,Math.floor((end-offset)/64));let power=0,n=0;
    for(let i=offset;i<end;i+=step){power+=channel[i]*channel[i];n++;}
    const rms=Math.sqrt(power/Math.max(n,1));
    mouthShape(rms>.018?Math.min(1.1,(rms-.018)*5):0);
    mouthFrame=window.requestAnimationFrame(tick);
  };
  mouthFrame=window.requestAnimationFrame(tick);
}
function mouth(on) {
  if(!on)stopMouth();
  byId('avatar-ring').toggleAttribute('data-talking', on);
}
let showingVoiceStage=false;
function display(next,label) {
  const voiceOnly=handsFree && !reviewReady;
  const revealChat=showingVoiceStage && !voiceOnly;
  showingVoiceStage=voiceOnly;
  mic.setAttribute('data-voice-only',String(voiceOnly));
  mic.setAttribute('data-voice-review',String(handsFree && reviewReady));
  mic.setAttribute('aria-label',handsFree?'Stop Live':'Start Live');
  mic.title=handsFree?'Stop Live':'Start Live';
  byId('status-text').setAttribute('aria-live',voiceOnly?'off':'polite');
  if(next!=='speaking')mouth(false);
  state=next;
  byId('avatar-ring').className=next;
  byId('status-text').textContent=label;
  byId('mode-badge').textContent=handsFree ? 'Live' : 'Standby';
  const liveLabel=byId('ace-live-label');
  if (liveLabel) liveLabel.textContent=handsFree ? 'Stop Live' : 'Live';
  else mic.textContent=handsFree ? 'Stop Live' : 'Live';
  mic.setAttribute('aria-pressed',String(handsFree));
  if(revealChat)chat.scrollTop=chat.scrollHeight;
}
function add(text,role) {
  const div=document.createElement('div');
  div.className='msg '+role;
  div.textContent=text;
  chat.append(div);
  chat.scrollTop=chat.scrollHeight;
  return div;
}
function schedule() {
  clearTimeout(restart);
  if (handsFree && !reviewReady && !active && (state === 'idle' || keepMicOpen()) && !document.hidden) restart=setTimeout(start,Math.max(0,micReady-Date.now(),restartDelay-(Date.now()-lastEnded)));
}
function start() {
  if (!handsFree || document.hidden) return;
  if (active) { if(keepMicOpen() && !halted && state!=='speaking' && state!=='thinking') display('listening','Listening…'); return; }
  if (state!=='idle' && !keepMicOpen()) return;
  prefix=transcript; halted=false; finalWords=prefix; turnFinal=''; speechInProgress=false; finishingTurn=false;
  try { rec.lang=wakeOnly?'en-US':recognitionLanguage(); active=true; rec.start(); } catch { active=false; end('Couldn’t start the mic. Tap again or type.'); }
}
let wakeOnly=false;
function wakeState(on,msg){
  wakeOnly=on;
  if(!byId('wake-btn'))return;
  byId('wake-btn').textContent=on?'Stop listening':'Enable Hey Ace';
  byId('wake-btn').setAttribute('aria-pressed',String(on));
  byId('wake-info').textContent=msg;
}
function end(label='Live voice off') {
  if(wakeOnly)wakeState(false,'Mic off. '+label);
  handsFree=false; halted=true;reviewReady=false;
  clearTimeout(timer);clearTimeout(voiceGuard);clearTimeout(finishGuard);clearTimeout(restart);
  transcript='';
  const old=spoken; spoken=null;
  if(onlineJob){onlineJob.abort();onlineJob=null;}
  if(onlineSource){try{onlineSource.stop();}catch{}onlineSource=null;}
  if (old) synth?.cancel();
  if (active) try { rec.abort(); } catch {}
  if (request?.voice) request.controller.abort();
  display(request && !request.voice ? 'thinking' : 'idle',label);
}
const INTERRUPT=/\b(?:hold up|hold on|stop|chill|wait a minute|wait wait|pause|be quiet|shut up|ace stop|stop talking|that's enough|that is enough|para|espera|cállate|silencio)\b/i;
function stopAceTalking(){
  // Santana barged in: cut the voice mid-sentence, stay in Live, listen to him.
  if(onlineJob){onlineJob.abort();onlineJob=null;}
  if(onlineSource){try{onlineSource.stop();}catch{}onlineSource=null;}
  spoken=null; try{synth?.cancel();}catch{}
  if(request?.voice){try{request.controller.abort();}catch{}request=null;}
  mouth(false); transcript='';finalWords='';turnFinal='';halted=false;micReady=0;
  display('listening','Listening…');
}
function finishVoiceTurn(){
  clearTimeout(timer);clearTimeout(voiceGuard);clearTimeout(finishGuard);
  const captured=transcript;
  const confirmed=finalWords;
  if(!handsFree || halted || !captured)return;
  if(storefront && (!confirmed || captured!==confirmed || pause()==='review')){
    reviewReady=true;halted=true;
    if(active)try{rec.abort();}catch{}
    display('idle','Check the words, then tap Send.');
    input.value=captured;
    return;
  }
  transcript=''; finalWords=''; turnFinal=''; finishingTurn=false;
  void send(confirmed||captured,true);
}
function requestRecognitionFinal(){
  if(!handsFree || halted || !transcript || finishingTurn)return;
  if(keepMicOpen()){ clearTimeout(timer);clearTimeout(voiceGuard); return finishVoiceTurn(); }
  clearTimeout(timer);clearTimeout(voiceGuard);
  if(!active || (finalWords && transcript===finalWords))return finishVoiceTurn();
  finishingTurn=true;
  finishGuard=setTimeout(()=>{
    if(!handsFree || halted || !finishingTurn)return;
    // If the device never calls onend, abort the mic before entering the reply path.
    try{rec.abort();}catch{}
    finishVoiceTurn();
  },1200);
  try { rec.stop(); } catch {
    try { rec.abort(); } catch {}
    finishVoiceTurn();
  }
}
function voicePauseMs(){ return pause()==='review'?3000:Math.max(400,Number(pause())||450); }
function waitForPause(){
  clearTimeout(timer);
  if(!handsFree || halted || !transcript || finishingTurn || wakeOnly)return;
  if(speechInProgress)return;
  timer=setTimeout(requestRecognitionFinal,voicePauseMs());
}
if (rec) {
  rec.lang='en-US'; rec.continuous=true; rec.interimResults=true;
  rec.onspeechstart=()=>{warmBrain();speechInProgress=true;clearTimeout(timer);clearTimeout(voiceGuard);};
  rec.onspeechend=()=>{speechInProgress=false;waitForPause();};
  rec.onstart=()=>{ restartDelay=300; if(handsFree && !halted && (state==='idle'||keepMicOpen())) display('listening','Listening…'); else if(!keepMicOpen()) try { rec.abort(); } catch {} };
  rec.onresult=e=>{
    if (!handsFree) return;
    if (halted && state!=='speaking' && state!=='thinking' && !request) return;
    if (!keepMicOpen() && state!=='listening') return;
    if(wakeOnly){
      const last=e.results[e.results.length-1];
      if(!last?.isFinal)return;
      const heard=last[0].transcript.trim();
      if(!/^(?:(?:hey|yo)[, ]+ace|ace)\b|^hey[.!?]*$/i.test(heard))return;
      const rest=heard.replace(/^(?:(?:hey|yo)[, ]+ace|ace|hey)[,.!? ]*/i,'');
      wakeState(false,'Mic off.');halted=true;
      try{rec.abort()}catch{}
      byId('ace-reopen').click();
      if(rest){input.value=rest;end('Check the words, then tap Send.');return}
      const greeting=conversationLanguage()==='es'?'¿Qué tal, Enrique?':'Yeah, Enrique?';
      add(greeting,'ace');speak(greeting);return;
    }
    if(keepMicOpen()){
      // While Ace talks/thinks, ignore echo — EXCEPT Santana barging in:
      // "hold up", "stop", "chill" cuts Ace off mid-sentence, Live stays on.
      if(request || state==='thinking' || state==='speaking'){
        let heard='';
        for(let i=e.resultIndex;i<e.results.length;i++) heard=(heard+' '+e.results[i][0].transcript).trim();
        if(INTERRUPT.test(heard)) stopAceTalking();
        return;
      }
      if(Date.now()<micReady) return;
      let interim='';
      for(let i=e.resultIndex;i<e.results.length;i++){
        const r=e.results[i];
        if(r.isFinal) turnFinal=(turnFinal+' '+r[0].transcript).trim();
        else interim=(interim+' '+r[0].transcript).trim();
      }
      finalWords=turnFinal;
      transcript=(turnFinal+' '+interim).trim();
    } else {
      const results=Array.from(e.results);
      transcript=(prefix+' '+results.map(r=>r[0].transcript).join(' ')).trim();
      finalWords=(prefix+' '+results.filter(r=>r.isFinal).map(r=>r[0].transcript).join(' ')).trim();
    }
    if (!transcript) return;
    if (/^(?:ace[,. ]+)?(?:hang up|goodbye)[.!?]*$/i.test(finalWords)) return end();
    if (/^(?:ace[,. ]+)?(?:hold up|hold on|stop|chill|pause|be quiet|shut up|stop talking|that's enough|that is enough|deja de hablar|silencio|cállate|para)[.!?]*$/i.test(finalWords)){ transcript='';finalWords='';turnFinal=''; display('listening','Listening…'); return; }
    byId('status-text').textContent=transcript.slice(-100);
    clearTimeout(voiceGuard);
    // Some mobile speech engines omit speechend; wait for transcript activity to settle.
    const finalGuardMs=!storefront && pause()!=='review' ? voicePauseMs()+150 : Math.max(1600,voicePauseMs()+400);
    if(!finishingTurn)voiceGuard=setTimeout(requestRecognitionFinal,(finalWords && transcript===finalWords ? finalGuardMs : Math.max(4200,voicePauseMs()+1500)));
    waitForPause();
  };
  rec.onerror=e=>{
    if(halted || !handsFree || ['aborted','no-speech'].includes(e.error)) return;
    if(!storefront && !['not-allowed','service-not-allowed'].includes(e.error)){
      // True error/end only: onend restarts once with backoff. No per-turn restart.
      return;
    }
    end(e.error==='not-allowed' || e.error==='service-not-allowed' ? 'Mic access denied. Allow the mic or type below.' : 'Mic unavailable. You can still type below.');
  };
  rec.onend=()=>{
    active=false; speechInProgress=false;clearTimeout(finishGuard);lastEnded=Date.now();
    if(keepMicOpen()){
      restartDelay=Math.min(5000,restartDelay*2);
      if(!halted && transcript && !request && state!=='speaking') finishVoiceTurn();
      // If engine ended while Ace thinks/speaks, wait: reset() restarts once after.
      if(!request && state!=='speaking' && state!=='thinking') schedule();
      return;
    }
    if (handsFree && !halted && transcript) {
      if(finishingTurn)return finishVoiceTurn();
      display('idle',transcript.slice(-100));
      waitForPause();
      return;
    }
    if (state==='listening') display('idle','Waiting for speech…');
    schedule();
  };
}
function spokenText(text){
  return text.replace(/\[([^\]]+)\]\(https?:\/\/[^)]+\)/g,'$1')
    .replace(/https?:\/\/\S+/g,'').replace(/^\s*[-•]\s+/gm,'')
    .replace(/[*#`]/g,'').replace(/([^.!?:\s])\s*\n+/g,'$1. ').replace(/\s+/g,' ').trim();
}
function splitSpeech(text){
  const clean=spokenText(text).replace(/https?:\/\/\S+/g,'').replace(/[*_#]/g,'').replace(/\s+/g,' ').trim();
  const result=[];
  let remaining=clean;
  while(remaining && result.length<12){
    const limit=result.length===0?200:600;
    const cut=remaining.slice(0,limit), space=cut.lastIndexOf(' ');
    const allBounds=[...cut.matchAll(/[.!?][”’"']?(?=\s|$)/g)];
    const boundary=result.length===0?allBounds[0]:allBounds.at(-1);
    const sentenceEnd=boundary?boundary.index+boundary[0].length:0;
    const n=remaining.length<=limit?remaining.length:sentenceEnd>=(result.length===0?15:40)?sentenceEnd:space>=40?space:limit;
    result.push(remaining.slice(0,n));remaining=remaining.slice(n).trimStart();
  }
  return result;
}
async function speakOnline(text,selection) {
  if(!handsFree || !speakerContext || !cloudEnabled) return reset();
  const controller=new AbortController(); onlineJob=controller;
  display('speaking','Ace is speaking…');
  try{
    const parts=splitSpeech(text);
    async function prepare(part){
      if(controller.signal.aborted || !handsFree)return;
      const r=await fetch(personalServer+(customer?'/api/ace-customer-voice':'/api/ace-personal-voice'),{method:'POST',signal:AbortSignal.any([controller.signal,AbortSignal.timeout(30000)]),headers:{Authorization:'Bearer '+access,'Content-Type':'application/json'},body:JSON.stringify({voice:selection,text:part,consent:true})});
      if(r.status===401)forgetAccess();
      if(!r.ok || !r.headers.get('content-type')?.startsWith('audio/'))throw new Error('Voice unavailable');
      return speakerContext.decodeAudioData(await r.arrayBuffer());
    }
    const queue=part=>prepare(part).catch(()=>null);
    let pending=parts.length?queue(parts[0]):null;
    for(let i=0;i<parts.length;i++){
      const buffer=await pending;
      if(!buffer)throw new Error('Audio unavailable');
      if(i+1<parts.length)pending=queue(parts[i+1]);
      if(controller.signal.aborted || !handsFree)return;
      const source=speakerContext.createBufferSource();
      source.playbackRate.value=onlineVoicePlaybackRate;
      onlineSource=source;source.buffer=buffer;source.connect(speakerContext.destination);
      try {await new Promise((resolve,reject)=>{source.onended=resolve;try{source.start();mouth(speakerContext.state==='running');followAudio(speakerContext,buffer);}catch(error){reject(error);}});}
      finally{if(onlineSource===source){onlineSource=null;mouth(false);}source.disconnect();}
    }
    if(onlineJob===controller)reset();
  }catch{if(onlineJob===controller){
    if(!storefront && handsFree && synth && window.SpeechSynthesisUtterance){
      const u=new SpeechSynthesisUtterance(spokenText(text)||text); u.lang='en-US'; spoken=u;
      display('speaking','Ace is speaking…');
      u.onend=u.onerror=()=>{if(spoken===u){spoken=null;reset();}};
      try{synth.speak(u);}catch{spoken=null;reset();}
    } else end('Ace voice is unavailable. You can still read or type.');
  }}
  finally{if(onlineJob===controller)onlineJob=null;}
}
function speak(text) {
  if(!storefront && preset(chosenVoice))return void speakOnline(text,chosenVoice);
  if (!handsFree || !synth || !window.SpeechSynthesisUtterance) return reset();
  const utter=new SpeechSynthesisUtterance(spokenText(text)||text);
  utter.rate=storefront?1.02:personalPlaybackRate;
  const voice=synth.getVoices().find(v=>v.voiceURI===chosenVoice);
  if(chosenVoice && !voice){spoken=null;return end('That device voice is missing. Choose another in Settings.');}
  if(voice){utter.voice=voice;utter.lang=voice.lang;} else {utter.lang='en-US';}
  spoken=utter;
  display('speaking','Ace is speaking…');
  const done=()=>{ if (spoken!==utter) return; spoken=null; reset(); };
  utter.onstart=()=>{if(spoken===utter)mouth(true);};
  utter.onboundary=e=>{
    if(spoken!==utter || (e.name && e.name!=='word'))return;
    clearTimeout(mouthClose);mouthShape(.65);
    mouthClose=setTimeout(()=>mouthShape(0),Math.min(240,90+(e.charLength||4)*15));
  };
  utter.onend=utter.onerror=done;
  try { synth.speak(utter); } catch { done(); }
}
function reset(label) {
  if(!storefront && handsFree){halted=false;reviewReady=false;}
  if(state==='speaking')micReady=Date.now()+450;
  transcript='';finalWords='';turnFinal='';
  if(keepMicOpen() && active){ display('listening','Listening…'); return; }
  display('idle',label || (handsFree ? 'Getting the mic ready…' : 'Type or tap Live'));
  schedule();
}
function calendarDraft(q,now=new Date()){
  const m=q.match(/^remind me (today|tomorrow) at (\d{1,2})(?::([0-5]\d))?\s*([ap])\.?m\.? to (.+)$/i);
  let url='https://calendar.google.com/calendar/render?action=TEMPLATE&text=';
  if(!m||+m[2]<1||+m[2]>12)return ['Choose the time and notification, then save in Calendar.', 'Review reminder',url+encodeURIComponent(q)];
  const d=new Date(now),hour=+m[2]%12+(m[4].toLowerCase()==='p'?12:0);
  if(m[1].toLowerCase()==='tomorrow')d.setDate(d.getDate()+1);
  d.setHours(hour,Number(m[3]||0),0,0);
  if(d<=now||d.getHours()!==hour)return ['That time has passed or is unavailable. Pick a time in Calendar.','Review reminder',url+encodeURIComponent(q)];
  const stamp=t=>t.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
  return ['Review '+d.toLocaleString()+', choose a notification and save in Calendar.','Review reminder',url+encodeURIComponent(m[5])+'&dates='+stamp(d)+'/'+stamp(new Date(+d+900000))];
}
function setBob(on){ byId('avatar-ring').toggleAttribute('data-bobbing',!!on); }
const PLAYLISTS={
 chill:['Chill Santana Mix',['Bob Marley — Three Little Birds','Bill Withers — Ain\'t No Sunshine','Al Green — Let\'s Stay Together','Sade — Smooth Operator','Marvin Gaye — What\'s Going On','Jack Johnson — Better Together','Norah Jones — Come Away With Me','Otis Redding — Sittin\' On The Dock Of The Bay']],
 hype:['Hype Santana Mix',['DMX — Party Up','Eminem — Lose Yourself','50 Cent — In Da Club','T.I. — Bring Em Out','Lil Jon — Get Low','Fat Joe — Lean Back','Nelly — Hot In Herre','Outkast — Hey Ya!']],
 oldschool:['Old School Santana Mix',['Run-DMC — Walk This Way','LL Cool J — Mama Said Knock You Out','Salt-N-Pepa — Push It','Tone Loc — Wild Thing','Young MC — Bust A Move','Digital Underground — The Humpty Dance','Rob Base — It Takes Two','DJ Jazzy Jeff & The Fresh Prince — Summertime']],
 spanish:['Spanish Santana Mix',['Daddy Yankee — Gasolina','Don Omar — Danza Kuduro','Marc Anthony — Vivir Mi Vida','Shakira — Hips Don\'t Lie','Luis Fonsi — Despacito','J Balvin — Mi Gente','Bad Bunny — Tití Me Preguntó','Karol G — Provenza']],
 rock:['Rock Santana Mix',['AC/DC — Back In Black','Guns N\' Roses — Sweet Child O\' Mine','Metallica — Enter Sandman','Bon Jovi — Livin\' On A Prayer','Queen — Another One Bites The Dust','Led Zeppelin — Rock And Roll','Journey — Don\'t Stop Believin\'','Tom Petty — Free Fallin\'']],
};
function personalAction(raw) {
  const cmd=raw.trim().replace(/^(?:hey\s+)?ace[, ]+/i,'').replace(/^please\s+/i,'');
  const localStyle=styleCommand(cmd);
  if(localStyle)return [localStyle];
  const m=cmd.match(/^(?:remember(?: that)?|take a note|save a note|make a note|note this)[,: ]+([\s\S]+)$/i);
  if(m){
    const entry=m[1].trim();
    if(!entry || /^(?:what|when|where|how|why|who|to)\b/i.test(entry)||entry.endsWith('?')) return;
    const current=read('localStorage','ace.memory');
    if(current!==notes) return ['Memory changed. Reload before adding a note.'];
    if(current.split('\n').includes(entry)) return ['That note is already saved.'];
    const next=[current,entry].filter(Boolean).join('\n');
    if(next.length>3000) return ['Note not saved. Shorten it or clear space in Settings.'];
    save('localStorage','ace.memory',next);
    if(read('localStorage','ace.memory')!==next) return ['Couldn’t save that note in this browser.'];
    notes=next;
    return ['Saved in this browser. You can edit it in Settings.'];
  }
  const q=cmd.replace(/[.!?]+$/,'');
  if(/^(?:show|list|open) (?:my )?(?:notes|memory)$/i.test(q)) return [notes?'Here are your saved notes.':'No saved notes in this browser.',null,null,notes];
  if(/^(?:stop bobbing|stop vibing|cut the music|music off|stop music|stop the music)$/i.test(q)){ setBob(false); document.getElementById('ace-player')?.remove(); return ['Music off. Head still.']; }
  if(/^(?:bob your head|vibe(?: with me)?|chill to the music|feel the music)$/i.test(q)){ setBob(true); return ['Say less. I\'m vibing with you, Santana.']; }
  if(/\bplaylist\b/i.test(q)){
    const key=/chill|relax|mellow|smooth/.test(q)?'chill':/hype|workout|gym|party|turn up/.test(q)?'hype':/old ?school|throwback|classic hip/.test(q)?'oldschool':/spanish|reggaeton|salsa|latin/.test(q)?'spanish':/rock/.test(q)?'rock':'chill';
    const [name,tracks]=PLAYLISTS[key]; setBob(true);
    return ['Built you the '+name+', Santana. Tap to play it on Spotify — I\'ll bob my head while it rides.','Play '+name,'https://open.spotify.com/search/'+encodeURIComponent(name+' playlist'),tracks.map((s,i)=>(i+1)+'. '+s).join('\n'),'https://w.soundcloud.com/player/?url='+encodeURIComponent('https://soundcloud.com/search?q='+name+' playlist mix')+'&auto_play=true&visual=true'];
  }
  const music=q.match(/^(?:play|put on|search for) (.+?)(?: on (spotify|youtube|suno))?$/i);
  if(music && !/^(?:a |the )?(?:chill|hype|old school|spanish|rock) playlist$/i.test(music[1])){
    setBob(true);
    let song=music[1].replace(/^me (?:some )?/i,''); if(/^(?:music|some music|a song|something)$/i.test(song)) song='chill hits mix'; const where=(music[2]||'youtube').toLowerCase();
    if(where==='spotify') return ['Playing it through Spotify, Santana — tap and it rides. I\'ll bob along.','Play on Spotify','https://open.spotify.com/search/'+encodeURIComponent(song)];
    if(where==='suno') return ['Opening Suno for you, Santana.','Open Suno','https://suno.com/search?q='+encodeURIComponent(song)];
    return ['Got you, Santana — playing '+song+' right here. Tap the player if it needs a nudge. I\'ll bob along.','Open on YouTube','https://www.youtube.com/results?search_query='+encodeURIComponent(song),null,'https://w.soundcloud.com/player/?url='+encodeURIComponent('https://soundcloud.com/search?q='+song)+'&auto_play=true&visual=true'];
  }
  if(/^(?:open|show|view|check) (?:my )?(?:google )?calendar$/i.test(q)) return ['Tap to view your calendar. I can’t read your events here.','Google Calendar','https://calendar.google.com/'];
  if(/^(?:remind me|set a reminder)\b/i.test(q)) return calendarDraft(q);
  if(/^set (?:an? )?alarm\b/i.test(q)) return ['No alarm set. Open Clock on your phone to set it.'];
  const contacts=()=>{try{return JSON.parse(read('localStorage','ace.contacts')||'{}')}catch{return{}}};
  const saveContact=q.match(/^([a-z][a-z ]*?)(?:'s)? number is (\+?[\d ()-]{7,22})$/i);
  if(saveContact){
    const num=saveContact[2].replace(/[ ()-]/g,'');
    if(!/^\+?\d{7,15}$/.test(num)) return ['That number does not look right, Santana.'];
    const all=contacts(); all[saveContact[1].trim().toLowerCase()]=num;
    save('localStorage','ace.contacts',JSON.stringify(all));
    return ['Saved '+saveContact[1].trim()+' — say "call '+saveContact[1].trim()+'" anytime.'];
  }
  const phone=q.match(/^(call|text) (.+)$/i);
  if(phone){
    const who=phone[2].trim(), digits=who.replace(/[ ()-]/g,'');
    const known=contacts()[who.toLowerCase()];
    const number=/^\+?\d{7,15}$/.test(digits)?digits:known;
    if(!number) return ['I do not have '+who+'\'s number yet, Santana. Tell me: "'+who+'\'s number is" and the number, and I will save it.'];
    if(/^call$/i.test(phone[1])) return ['Tap to call '+(known?who:number)+'.','Call '+(known?who:number),'tel:'+number];
    return ['Tap to text '+(known?who:number)+'.','Text '+(known?who:number),'sms:'+number];
  }
  const email=cmd.match(/^email ([\w.+-]+@[\w.-]+\.[a-z]{2,})(?: (.+))?$/i);
  if(email) return ['Review and send in your email app.','Email '+email[1],'mailto:'+encodeURIComponent(email[1]).replace('%40','@')+'?body='+encodeURIComponent(email[2]||'')];
  if(/^(?:open (?:facebook )?messenger|send (?:a )?facebook message|facebook message)\b/i.test(q)) return ['Choose your recipient and send in Messenger.','Open Messenger','https://www.messenger.com/'];
}
async function send(raw,voice=false) {
  const text=raw.trim().slice(0,2000);
  if (!text || request || state==='speaking') return;
  if (!storefront && !access) { end(customer ? 'Enter your invite code to start.' : 'Open Settings and enter your access code first.'); if(customer) showRedeem(); return; }
  clearTimeout(timer);clearTimeout(voiceGuard);clearTimeout(finishGuard);transcript='';finalWords='';turnFinal='';halted=true;reviewReady=false;
  if (active && storefront) try { rec.abort(); } catch {}
  if(!storefront && byId('compose') && /^(?:(?:hey )?ace[, ]+)?(?:please )?(?:(?:send|write|compose) (?:an? )?)?email(?:$|\s+(?!is\b|was\b|means\b))/i.test(text)){
    const match=text.match(/\bemail\s+(?:to )?([\w.+-]+@[\w.-]+\.[a-z]{2,})(?:\s+([\s\S]+))?$/i);
    openMail(match?.[1]||'',match?.[2]||(!match?text:''));input.value='';return;
  }
  const action=!storefront && personalAction(raw);
  if(action && customer) action[0]=action[0].replaceAll(', Santana','').replaceAll(' Santana','');
  if(action){
    const [reply,label,url,detail,embed]=action;
    add(text,'user'); input.value='';
    const bubble=add(reply,'ace');
    if(detail) { const body=document.createElement('div'); body.style.whiteSpace='pre-wrap'; body.textContent=detail; bubble.append(body); }
    if(url){
      const link=document.createElement('a');
      link.href=url; link.textContent=label; link.target='_blank'; link.rel='noopener noreferrer';
      link.style.cssText='display:block;padding:12px;color:#ffd867;text-decoration:underline;overflow-wrap:anywhere';
      bubble.append(link);
    }
    if(embed){
      document.getElementById('ace-player')?.remove();
      const frame=document.createElement('iframe');
      frame.id='ace-player'; frame.src=embed; frame.allow='autoplay; encrypted-media; picture-in-picture'; frame.allowFullscreen=true;
      frame.style.cssText='width:100%;aspect-ratio:16/9;border:0;border-radius:12px;margin-top:8px';
      bubble.append(frame);
    }
    chat.scrollTop=chat.scrollHeight;
    speak(reply); return;
  }
  const localFaq=storefront ? window.SBS_MATCH_STOREFRONT_FAQ?.(text) : null;
  if(localFaq){
    add(text,'user'); input.value='';
    history=[...history,{role:'user',content:text},{role:'assistant',content:localFaq}].slice(-10);
    persistChat();
    add(localFaq,'ace');
    chat.scrollTop=chat.scrollHeight;
    display('idle','Ready when you are');
    speak(localFaq);
    return;
  }
  if(storefront){
    const language=conversationLanguage();
    const reply=language==='es'
      ? 'No tengo esa respuesta en la información guardada del sitio. Escríbele a Santana por SoldBySantana.com y él te lo confirma.'
      : 'I don’t have that answer in the site’s saved information. Message Santana through SoldBySantana.com and he can confirm it.';
    add(text,'user'); input.value='';
    history=[...history,{role:'user',content:text},{role:'assistant',content:reply}].slice(-10);
    persistChat();
    add(reply,'ace');
    chat.scrollTop=chat.scrollHeight;
    display('idle','Ready when you are');
    speak(reply);
    return;
  }
  const controller=new AbortController(), job={controller,voice};
  request=job;
  const timeout=setTimeout(()=>controller.abort(),45000);
  add(text,'user'); input.value='';
  display('thinking','Ace is thinking…');
  const loader=add('Thinking…','ace');
  try {
    const userMessage={role:'user',content:text};
    const recent=history.slice(1-requestMessageLimit);
    const messages=[...recent.map(m=>({role:m.role,content:m.content.slice(0,2000)})).filter(m=>m.content.trim()),userMessage];
    const response=await fetch(endpoint,{method:'POST',signal:controller.signal,cache:'no-store',headers:{'Content-Type':'application/json',...(storefront?{}:{Authorization:'Bearer '+access})},body:JSON.stringify(storefront?{messages}:customer?{messages,language:conversationLanguage()}:{messages,personality:styleId,live:handsFree,memory:notes,tasks,safeguards,language:conversationLanguage(),replyLanguage:conversationLanguage()==='es'?'es-MX':conversationLanguage()==='en'?'en-US':undefined})});
    if (!response.ok) { const e=await response.json().catch(()=>({})); throw new Error(e.reply||e.error||String(response.status)); }
    const data=await response.json();
    if (typeof data.reply!=='string' || !data.reply.trim()) throw new Error('empty');
    if (!storefront) { const u=usage(); u.replies++; if(Number.isSafeInteger(data.usage?.total_tokens) && data.usage.total_tokens>=0) u.tokens+=data.usage.total_tokens; save('localStorage','ace.usage',JSON.stringify(u)); }
    if(!storefront)data.reply=cleanAceReply(data.reply);
    history=[...history,userMessage,{role:'assistant',content:data.reply}].slice(-10);
    persistChat();
    loader.textContent=data.reply;
    const signupUrl='https://www.soldbysantana.com';
    const signup=!storefront && /(^|\s)(https:\/\/www\.soldbysantana\.com\/?)(?=$|\s|[.,!?](?:\s|$))/.exec(data.reply);
    if(signup){
      const start=signup.index+signup[1].length;
      const link=document.createElement('a');
      link.href=signupUrl;
      link.textContent=signup[2];
      link.target='_blank';
      link.rel='noopener noreferrer';
      link.style.color='inherit';
      loader.replaceChildren(data.reply.slice(0,start),link,data.reply.slice(start+signup[2].length));
    }
    request=null;
    if(!storefront && !handsFree && (read('localStorage','ace.askSpeech')==='yes' || /\b(private|confidential|secret|privad[oa]|confidencial)\b/i.test(text)) && !confirm('Read this reply out loud?'))end('Reply on screen only.');
    else speak(data.reply);
  } catch(error) {
    request=null;
    if (controller.signal.aborted && voice && !handsFree) { loader.remove(); return; }
    loader.textContent=customer && error.message.length>3 ? error.message : error.message==='401' ? 'Open Settings and check your Ace access code.' : 'Ace couldn’t reply. Try again in a moment.';
    if (error.message==='401'){if(customer){access='';save('localStorage','ace.customer.token','');showRedeem();}else if(!storefront)forgetAccess();end(customer?'Enter your invite code':'Check the access code in Settings');}
    else reset();
  } finally { clearTimeout(timeout); if(request===job) request=null; }
}
byId('avatar-ring').addEventListener('click',()=>{ if(state==='speaking'||state==='thinking'||request) return stopAceTalking(); setBob(!byId('avatar-ring').hasAttribute('data-bobbing')); });
mic.addEventListener('click',()=>{
  if (handsFree) return end();
  const fixed=!storefront && preset(chosenVoice);
  if (!rec || (!fixed && !synth)) return display('idle','Live voice isn’t supported here. You can still type.');
  if(fixed && !cloudEnabled)return display('idle','Choose online speech in Settings first.');
  if(fixed){
    try{
      const Context=window.AudioContext || window.webkitAudioContext;
      speakerContext ||= new Context();
      void speakerContext.resume().catch(()=>{if(handsFree)end('Audio is blocked. Tap Live again or type.');});
    }catch{return display('idle','Audio is blocked. You can still type.');}
  }
  if (!storefront && !access) return display('idle','Open Settings and enter your access code first.');
  if (request) return;
  warmBrain(); handsFree=true; display('idle','Starting the mic…'); start();
});
form.addEventListener('submit',e=>{e.preventDefault(); void send(input.value,reviewReady && handsFree);});
document.addEventListener('visibilitychange',()=>{ if(document.hidden && handsFree) end(); });
window.addEventListener('pagehide',()=>end());

document.addEventListener('ace-panel-hide',()=>{
  stopPreview();end('Live voice off');
  if(!storefront && byId('wake-box')){
    byId('wake-box').hidden=false;
    wakeState(false,'Mic off. Keep this tab visible. Your browser may process speech online.');
  }
});
if(!storefront && byId('wake-btn')){
 byId('ace-reopen').addEventListener('click',()=>{
   if(wakeOnly)end();
   byId('wake-box').hidden=true;
 });
 byId('wake-btn').onclick=()=>{
   if(wakeOnly){end();return}
   if(request||active)return wakeState(false,'Wait a moment, then try again.');
   if(!access)return wakeState(false,'Open Ace and sign in through Settings first.');
   if(!rec)return wakeState(false,'Speech recognition unavailable in this browser.');
   wakeState(true,'Mic on. Say “Hey Ace” and wait for the reply. Browser speech processing may be online.');
   mic.click();
   if(!handsFree)wakeState(false,byId('status-text').textContent);
 };
}

function encodeMail(to,subject,body){
  const b64=t=>btoa(Array.from(new TextEncoder().encode(t),x=>String.fromCharCode(x)).join(''));
  const subjectLine=Array.from(subject).map((_,i,a)=>i%12?'':'=?UTF-8?B?'+b64(a.slice(i,i+12).join(''))+'?=').filter(Boolean).join('\r\n ');
  return b64(['To: '+to,'Subject: '+subjectLine,'MIME-Version: 1.0','Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',b64(body).match(/.{1,76}/g).join('\r\n')].join('\r\n')).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
let openMail;
if(!storefront && byId('compose')){
 const box=byId('compose'),to=byId('recipient'),subject=byId('subject'),body=byId('letter'),id=byId('google-id'),status=byId('mail-status'),connect=byId('connect'),deliver=byId('deliver'),draft=byId('draft');
 const scope='https://www.googleapis.com/auth/gmail.send';
 let token='',session=0,busy=false;
 function clearAuth(){session++;token='';deliver.disabled=true;connect.disabled=false}
 function refresh(){draft.href='mailto:'+encodeURIComponent(to.value).replace('%40','@')+'?subject='+encodeURIComponent(subject.value)+'&body='+encodeURIComponent(body.value)}
 box.oninput=e=>{refresh();if(e.target===id)clearAuth()};
 box.onclose=()=>{clearAuth();to.value=subject.value=body.value=''};
 box.oncancel=e=>{if(busy)e.preventDefault()};
 byId('dismiss').onclick=()=>{if(!busy)box.close()};
 byId('mail-open').hidden=false;
 byId('mail-open').onclick=()=>{if(dialog.open)dialog.close();openMail();};
 openMail=(address='',message='')=>{
  end('Live paused for email');clearAuth();to.value=address;subject.value='';body.value=message;
  id.value=read('localStorage','ace.googleClient');byId('setup').open=!id.value;
  status.textContent='Review the draft. Nothing sent.';refresh();box.showModal()
 };
 connect.onclick=()=>{
  const client_id=id.value.trim();
  if(!/^\d+-[a-z0-9-]+\.apps\.googleusercontent\.com$/i.test(client_id)){byId('setup').open=true;status.textContent='Enter your public Web client ID.';return}
  save('localStorage','ace.googleClient',client_id);
  if(!window.google?.accounts?.oauth2){
    connect.disabled=true;status.textContent='Loading Google sign-in…';
    const tag=document.createElement('script');tag.src='https://accounts.google.com/gsi/client';
    tag.onload=()=>{connect.disabled=false;status.textContent='Tap Connect Gmail again to choose your account.'};
    tag.onerror=()=>{connect.disabled=false;status.textContent='Google sign-in unavailable. Use the email app link.'};
    document.head.append(tag);return
  }
  clearAuth();const n=session;
  const fail=()=>{if(n===session){clearAuth();status.textContent='Gmail connection failed or canceled. Nothing sent.'}};
  try{google.accounts.oauth2.initTokenClient({client_id,scope,include_granted_scopes:false,prompt:'select_account',error_callback:fail,callback:r=>{
    if(n!==session||!box.open)return;
    if(!r.access_token||!google.accounts.oauth2.hasGrantedAllScopes(r,scope))return fail();
    token=r.access_token;deliver.disabled=false;status.textContent='Gmail connected. Check the details before sending.';
  }}).requestAccessToken()}catch{fail()}
 };
 deliver.onclick=async()=>{
  if(!token||busy)return;
  if(!to.reportValidity()||!subject.value.trim()||!body.value.trim()){status.textContent='Enter one recipient, a subject and a message.';return}
  if(!confirm('Send this email via Gmail to '+to.value+'?\n'+subject.value+'\n\n'+body.value))return;
  busy=true;const bearer=token;clearAuth();
  const controls=[connect,id,to,subject,body,byId('dismiss')];controls.forEach(el=>el.disabled=true);draft.hidden=true;
  status.textContent='Sending…';
  try{
   const res=await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send',{method:'POST',headers:{Authorization:'Bearer '+bearer,'Content-Type':'application/json'},body:JSON.stringify({raw:encodeMail(to.value,subject.value,body.value)}),signal:AbortSignal.timeout(30000)});
   if(res.ok&&(await res.json()).id){status.textContent='Gmail accepted your email to '+to.value+'.';to.value=subject.value=body.value='';refresh()}
   else status.textContent='Send not confirmed. Check Gmail Sent before trying again.'
  }catch{status.textContent='Send not confirmed. Check Gmail Sent before trying again.'}
  finally{busy=false;controls.forEach(el=>el.disabled=false);draft.hidden=false}
 };
}



function cleanAceReply(reply){
  return reply.split(/(\x60{3}[\s\S]*?\x60{3}|\x60[^\x60]*\x60|https?:\/\/\S+)/g)
    .map((part,i)=>i%2?part:part.replace(/\s*—\s*/g,', ').replace(/–/g,'-')
      .replace(/\bSantanai\b/gi,'Santana').replace(/(^|(?:hey|okay|thanks|sure|got it|yo)[, ]+|, )boss(?=[,.!? ]|$)/gi,'$1bro')).join('');
}

const vault=storefront?null:installVault();
function installVault(){
  const memory=byId('memory'), key='ace.private.v1';
  const box=document.createElement('details');
  box.innerHTML='<summary>Personal memory vault</summary>'+
    '<p>Regular notes above go to chat. Private notes stay in this browser. Anyone with browser access can read them. Backups include both, unencrypted.</p>'+
    '<label>Private notes, one per line<textarea rows="4" maxlength="12000"></textarea></label>'+
    '<label><input type="checkbox"> Ask before reading chat replies aloud</label>'+
    '<label>Find a note<input type="search"></label><pre style="white-space:pre-wrap"></pre>'+
    '<button type="button">Back up saved notes</button> <button type="button">Restore primary</button> <button type="button">Restore mirror</button>'+
    '<label>Restore from file<input type="file" accept=".json"></label><p role="status"></p>';
  memory.closest('label').after(box);
  const priv=box.querySelector('textarea'), [quiet,search,file]=box.querySelectorAll('input');
  const [backup,primary,mirror]=box.querySelectorAll('button'), status=box.querySelector('[role=status]');
  const keys=['ace.vault.primary','ace.vault.mirror'];
  let initial='';
  function reset(){
    initial=priv.value=read('localStorage',key);
    quiet.checked=read('localStorage','ace.askSpeech')==='yes';
    search.value=status.textContent=box.querySelector('pre').textContent='';
    box.open=false;
  }
  reset();
  goSettings.addEventListener('click',reset);
  search.oninput=()=>{box.querySelector('pre').textContent=search.value?
    (memory.value+'\n'+priv.value).split('\n').filter(x=>x.toLowerCase().includes(search.value.toLowerCase())).join('\n'):''};
  function saveEdits(){
    if(initial!==read('localStorage',key)||notes!==read('localStorage','ace.memory')){
      alert('Notes changed in another tab. Reload first.');return false;
    }
    if((initial && initial!==priv.value || notes && notes!==memory.value.trim()) &&
       !confirm('Replace the saved notes with these edits?'))return false;
    try{
      localStorage.setItem('ace.askSpeech',quiet.checked?'yes':'no');
      localStorage.setItem(key,priv.value);

      initial=priv.value;
      return true;
    }catch{alert('Storage unavailable. Could not save.');return false}
  }
  async function hash(data){
    const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(data));
    return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
  }
  backup.onclick=async()=>{
    try{
      if(memory.value!==notes||priv.value!==initial||(localStorage.getItem('ace.memory')||'')!==notes ||initial!==(localStorage.getItem(key)||''))throw Error();
      const data=JSON.stringify({version:1,at:new Date().toISOString(),notes,privateNotes:initial});
      const raw=JSON.stringify({data,sha256:await hash(data)});
      for(const k of keys)localStorage.setItem(k,raw);
      const link=document.createElement('a');
      link.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
      link.download='ace-backup-'+Date.now()+'.json';link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),60000);
      status.textContent='Saved two browser copies. Keep the download somewhere safe.';
    }catch{status.textContent='Backup incomplete. Save edits first and check browser storage.'}
  };
  async function restore(get){
    try{
      const {data,sha256}=JSON.parse(await get());
      if(typeof data!=='string'||await hash(data)!==sha256)throw Error();
      const v=JSON.parse(data);
      if(v.version!==1||typeof v.notes!=='string'||typeof v.privateNotes!=='string'||v.notes.length>3000||v.privateNotes.length>12000)throw Error();
      if(!confirm('Load backup into the editor? Unsaved edits will be replaced. Review regular notes before saving because chat receives them.'))return;
      memory.value=v.notes;priv.value=v.privateNotes;search.oninput();
      status.textContent='Review both fields, then Save to apply.';
    }catch{status.textContent='Missing or invalid backup. Notes unchanged.'}
  }
  primary.onclick=()=>restore(()=>localStorage.getItem(keys[0]));
  mirror.onclick=()=>restore(()=>localStorage.getItem(keys[1]));
  file.onchange=()=>{const f=file.files[0];file.value='';if(f)restore(()=>{if(f.size>200000)throw Error();return f.text()})};
  return {saveEdits};
}
// V2 customer redeem: code binds to this device server-side; no share UI for customers.
function customerDeviceId(){
  let id=read('localStorage','ace.customer.device');
  if(!id){ id='dev-'+[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join(''); save('localStorage','ace.customer.device',id); }
  return id;
}
function showRedeem(){
  if(document.getElementById('ace-redeem'))return;
  const box=document.createElement('div'); box.id='ace-redeem';
  box.style.cssText='position:fixed;inset:0;background:rgba(5,8,14,.94);display:grid;place-items:center;z-index:99;padding:20px';
  box.innerHTML='<div style="max-width:360px;width:100%;text-align:center;color:#fff"><h2 style="color:#ffd867">'+BRAND.name+'</h2>'
    +'<p>Enter the invite code Santana sold you. It locks to this phone and cannot be shared.</p>'
    +'<input id="ace-redeem-code" placeholder="ACE-XXXX-XXXX" autocomplete="off" style="width:100%;padding:14px;border-radius:12px;border:1px solid #c9a227;background:#0d1119;color:#fff;text-align:center;font-size:18px;text-transform:uppercase">'
    +'<button id="ace-redeem-btn" style="width:100%;margin-top:12px;padding:14px;border:0;border-radius:12px;background:#d4af37;color:#0b132b;font-weight:800">Start using '+BRAND.name+'</button>'
    +'<p id="ace-redeem-msg" role="status"></p></div>';
  document.body.append(box);
  byId('ace-redeem-btn').onclick=async()=>{
    const code=byId('ace-redeem-code').value.trim().toUpperCase();
    byId('ace-redeem-msg').textContent='Checking your code…';
    try{
      const r=await fetch(personalServer+'/api/ace-customer/redeem',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code,deviceId:customerDeviceId()})});
      const data=await r.json().catch(()=>({}));
      if(!r.ok||!data.token)throw Error(data.error||'That code did not work.');
      access=data.token; save('localStorage','ace.customer.token',access); box.remove();
      end(BRAND.greeting+' You have '+data.credits+' credits.');
    }catch(e){ byId('ace-redeem-msg').textContent=e.message; }
  };
}
if(customer){
  document.title=BRAND.name;
  const first=document.querySelector('.msg.ace'); if(first)first.textContent=BRAND.greeting;
  if(!access)showRedeem();
}
