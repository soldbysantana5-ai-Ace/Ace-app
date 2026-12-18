const assert=require('node:assert/strict'), vm=require('node:vm'), fs=require('node:fs');
const src=fs.readFileSync(require("node:path").join(__dirname, "ace.js"),"utf8");
function test(host) {
  const fields=new Map, timers=new Map(), local=new Map([['ace.memory','secret notes']]), session=new Map([['ace.access','long enough for simulated token']]); let seq=0, rec, utter, req;
  const els=id=>{if(!fields.has(id))fields.set(id,{value:'',toggleAttribute(){},focus(){},append(){},add(){},replaceChildren(){},setAttribute(){},remove(){},showModal(){},events:{},addEventListener(e,f){this.events[e]=f;}});return fields.get(id);};
  const st=m=>({getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)});
  class Recognition {constructor(){ rec=this; this.calls=0; } start(){this.calls++; this.onstart();} abort(){this.onend();} stop(){this.onend();}}
  const synth={getVoices:()=>[],speak:u=>utter=u,cancel(){}};
  const ctx=vm.createContext({document:{getElementById:els,querySelector:()=>els('h1'),createElement:()=>els('msg'),addEventListener(){}},location:{hostname:host},window:{SpeechRecognition:Recognition,speechSynthesis:synth,SpeechSynthesisUtterance:class {},localStorage:st(local),sessionStorage:st(session),addEventListener(){}},SpeechSynthesisUtterance:class{},Option:class{},AbortController, setTimeout:(f,t)=>{timers.set(++seq,[f,t]);return seq;},clearTimeout:i=>timers.delete(i),fetch:(url,o)=>new Promise(resolve=>{req={url,o,resolve}})});
  vm.runInContext(src,ctx);
  const run=t=>{for(const [id,[f,delay]] of [...timers])if(delay===t || (t===300 && delay<=300)){timers.delete(id);f()}};
  return {els,run,get rec(){return rec},get utter(){return utter},get req(){return req}};
}
(async ()=>{
 const a=test('soldbysantana5-ai-ace.github.io');
 a.els('speaker-btn').events.click();
 a.rec.onspeechstart(); a.rec.onresult({results:[[{transcript:'Hey A'}]]}); a.run(3000); assert.equal(a.req,undefined);
 a.rec.onresult({results:[Object.assign([{transcript:'Hey Ace'}],{isFinal:true})]}); a.rec.onspeechend(); a.run(3000);
 assert.equal(a.rec.calls,1);
 assert.equal(JSON.parse(a.req.o.body).memory,'secret notes');
 assert.match(a.req.o.headers.Authorization,/^Bearer /);
 a.req.resolve({ok:true,json:async()=>({reply:'What are we working on?'})});
 await new Promise(setImmediate);
 assert(a.utter); assert.equal(a.rec.calls,1);
 a.utter.onend(); a.run(450); assert.equal(a.rec.calls,2);
 a.els('speaker-btn').events.click(); a.run(300); assert.equal(a.rec.calls,2);
 const b=test('www.soldbysantana.com'); b.els('input').value='Hi'; b.els('form').events.submit({preventDefault(){}});
 assert.equal(b.els('settings-btn').hidden,true);
 assert.equal(b.req.url,'/api/ace-storefront/');
 assert.equal(Object.hasOwn(JSON.parse(b.req.o.body),'memory'),false);
 assert.equal(Object.hasOwn(b.req.o.headers,'Authorization'),false);
 console.log('Speakerphone and storefront separation passed with simulated browser APIs.');
})();
