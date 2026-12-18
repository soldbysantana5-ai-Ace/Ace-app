'use strict';
const byId = id => document.getElementById(id);
const chat = byId('chat'), form = byId('form'), input = byId('input'), mic = byId('speaker-btn');
const dialog = byId('settings'), goSettings = byId('settings-btn');
const storefront = location.hostname === 'www.soldbysantana.com' || location.hostname === 'soldbysantana.com';
const endpoint = storefront ? '/api/ace-storefront/' : 'https://ace-brain.onrender.com/api/ace-personal';
const avatar = './ace-portrait.svg';
byId('ace-img').src = byId('icon-apple').href = byId('icon-fav').href = avatar;
goSettings.hidden = storefront;
if (storefront) document.querySelector('h1').textContent = 'Ace · Sold by Santana';
const read = (area, key) => { try { return window[area].getItem(key) || ''; } catch { return ''; } };
const save = (area, key, value) => { try { value ? window[area].setItem(key,value) : window[area].removeItem(key); } catch {} };
let notes = storefront ? '' : read('localStorage','ace.memory');
let tasks = storefront ? '' : read('localStorage','ace.tasks');
let safeguards = storefront ? '' : read('localStorage','ace.safeguards');
const month = () => new Date().toISOString().slice(0,7);
function usage() {
  try { const saved = JSON.parse(read('localStorage','ace.usage')); if(saved?.month===month() && Number.isFinite(saved.replies) && Number.isFinite(saved.tokens)) return saved; } catch {}
  return {month:month(), replies:0, tokens:0};
}
function showUsage() { const u=usage(); byId('usage').textContent='This month on this device: '+u.replies+' replies, '+u.tokens+' text tokens reported by the server. Not cellular usage or a bill.'; }
let access = storefront ? '' : (read('sessionStorage','ace.access') || read('sessionStorage','aceAccessKey'));
let chosenVoice = read('localStorage','ace.voice');
const synth = window.speechSynthesis;
function voices() {
  const select = byId('voice');
  select.replaceChildren(new Option('Device default',''));
  for (const v of synth?.getVoices() || []) select.add(new Option(v.name + ' (' + v.lang + ')', v.voiceURI));
  select.value = chosenVoice;
}
voices();
synth?.addEventListener?.('voiceschanged',voices);
goSettings.onclick = () => { if (storefront) return; end(); byId('memory').value=notes; byId('access').value=access; byId('tasks').value=tasks; byId('safeguards').value=safeguards; showUsage(); voices(); dialog.showModal(); };
byId('settings-form').addEventListener('submit', event => {
  if (event.submitter?.value !== 'save') return;
  notes = byId('memory').value.trim().slice(0,3000);
  tasks = byId('tasks').value.trim().slice(0,1500);
  safeguards = byId('safeguards').value.trim().slice(0,1000);
  access = byId('access').value.trim();
  chosenVoice = byId('voice').value;
  save('localStorage','ace.memory',notes);
  save('sessionStorage','ace.access',access);
  save('sessionStorage','aceAccessKey','');
  save('localStorage','ace.tasks',tasks);
  save('localStorage','ace.safeguards',safeguards);
  save('localStorage','ace.voice',chosenVoice);
});
byId('hear-voice').onclick=()=>{ if(!synth || !window.SpeechSynthesisUtterance) return; synth.cancel(); const demo=new SpeechSynthesisUtterance('Hey Santana. Ace here. What are we working on?'); const v=synth.getVoices().find(v=>v.voiceURI===byId('voice').value); if(v) demo.voice=v; synth.speak(demo); };
dialog.addEventListener('close',()=>synth?.cancel());
let history = [], handsFree = false, state = 'idle', active = false, halted = false, timer, restart, spoken, request;
let transcript = '', lastEnded = 0;
const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
const rec = Speech ? new Speech() : null;
function display(next,label) {
  state=next;
  byId('avatar-ring').className=next;
  byId('status-text').textContent=label;
  byId('mode-badge').textContent=handsFree ? 'Speakerphone ON' : 'Standby';
  mic.textContent=handsFree ? 'End Speakerphone' : 'Start Speakerphone';
  mic.setAttribute('aria-pressed',String(handsFree));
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
  if (handsFree && !active && state === 'idle' && !document.hidden) restart=setTimeout(start,Math.max(0,300-(Date.now()-lastEnded)));
}
function start() {
  if (!handsFree || active || state!=='idle' || document.hidden) return;
  transcript=''; halted=false;
  try { active=true; rec.start(); } catch { active=false; end('Couldn’t start the mic. Tap again or type.'); }
}
function end(label='Speakerphone off') {
  handsFree=false; halted=true;
  clearTimeout(timer); clearTimeout(restart);
  transcript='';
  const old=spoken; spoken=null;
  if (old) synth?.cancel();
  if (active) try { rec.abort(); } catch {}
  if (request?.voice) request.controller.abort();
  display(request && !request.voice ? 'thinking' : 'idle',label);
}
if (rec) {
  rec.lang='en-US'; rec.continuous=true; rec.interimResults=true;
  rec.onstart=()=>{ if(handsFree && !halted && state==='idle') display('listening','Listening…'); else try { rec.abort(); } catch {} };
  rec.onresult=e=>{
    if (!handsFree || halted || state!=='listening') return;
    transcript=Array.from(e.results).map(r=>r[0].transcript).join(' ').trim();
    clearTimeout(timer);
    if (!transcript) return;
    if (/^(?:ace[,. ]+)?(?:stop talking|be quiet|shut up)[.!?]*$/i.test(transcript)) return end();
    byId('status-text').textContent=transcript.slice(-80);
    timer=setTimeout(()=>{ if(handsFree && !halted && state==='listening') void send(transcript,true); },1500);
  };
  rec.onerror=e=>{
    if(halted || !handsFree || ['aborted','no-speech'].includes(e.error)) return;
    end(e.error==='not-allowed' || e.error==='service-not-allowed' ? 'Mic access denied. Allow the mic or type below.' : 'Mic unavailable. You can still type below.');
  };
  rec.onend=()=>{
    active=false; lastEnded=Date.now();
    if (handsFree && !halted && state==='listening' && transcript) { void send(transcript,true); return; }
    if (state==='listening') display('idle','Waiting for speech…');
    schedule();
  };
}
function speak(text) {
  if (!handsFree || !synth || !window.SpeechSynthesisUtterance) return reset();
  const utter=new SpeechSynthesisUtterance(text);
  utter.rate=1.02;
  const voice=synth.getVoices().find(v=>v.voiceURI===chosenVoice);
  if(voice) utter.voice=voice;
  spoken=utter;
  display('speaking','Ace is speaking…');
  const done=()=>{ if (spoken!==utter) return; spoken=null; reset(); };
  utter.onend=utter.onerror=done;
  try { synth.speak(utter); } catch { done(); }
}
function reset(label) {
  display('idle',label || (handsFree ? 'Getting the mic ready…' : 'Type or start Speakerphone'));
  schedule();
}
async function send(raw,voice=false) {
  const text=raw.trim().slice(0,2000);
  if (!text || request || state==='speaking') return;
  if (!storefront && !access) { end('Open Settings and enter your access code first.'); return; }
  clearTimeout(timer); transcript=''; halted=true;
  if (active) try { rec.abort(); } catch {}
  const controller=new AbortController(), job={controller,voice};
  request=job;
  const timeout=setTimeout(()=>controller.abort(),45000);
  add(text,'user'); input.value='';
  display('thinking','Ace is thinking…');
  const loader=add('Thinking…','ace');
  try {
    const messages=[...history,{role:'user',content:text}].slice(-11);
    const response=await fetch(endpoint,{method:'POST',signal:controller.signal,cache:'no-store',headers:{'Content-Type':'application/json',...(storefront?{}:{Authorization:'Bearer '+access})},body:JSON.stringify(storefront?{messages}:{messages,memory:notes,tasks,safeguards})});
    if (!response.ok) throw new Error(String(response.status));
    const data=await response.json();
    if (typeof data.reply!=='string' || !data.reply.trim()) throw new Error('empty');
    if (!storefront) { const u=usage(); u.replies++; if(Number.isSafeInteger(data.usage?.total_tokens) && data.usage.total_tokens>=0) u.tokens+=data.usage.total_tokens; save('localStorage','ace.usage',JSON.stringify(u)); }
    history=[...messages,{role:'assistant',content:data.reply}].slice(-10);
    loader.textContent=data.reply;
    request=null; speak(data.reply);
  } catch(error) {
    request=null;
    if (controller.signal.aborted && voice && !handsFree) { loader.remove(); return; }
    loader.textContent=error.message==='401' ? 'Open Settings and check your Ace access code.' : 'Ace couldn’t reply. Try again in a moment.';
    if (error.message==='401') end('Check the access code in Settings');
    else reset();
  } finally { clearTimeout(timeout); if(request===job) request=null; }
}
mic.addEventListener('click',()=>{
  if (handsFree) return end();
  if (!rec || !synth) return display('idle','Speakerphone isn’t supported here. You can still type.');
  if (!storefront && !access) return display('idle','Open Settings and enter your access code first.');
  if (request) return;
  handsFree=true; display('idle','Starting the mic…'); start();
});
form.addEventListener('submit',e=>{e.preventDefault(); void send(input.value);});
document.addEventListener('visibilitychange',()=>{ if(document.hidden && handsFree) end(); });
window.addEventListener('pagehide',()=>end());
