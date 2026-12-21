'use strict';
// Personal Ace: owner-confirmed SMS and outbound call controls.
// No credentials are stored in source code, browser storage, or logs.
(() => {
  if (['www.soldbysantana.com','soldbysantana.com'].includes(location.hostname)) return;
  const $ = id => document.getElementById(id);
  const panel = $('ace-phone-panel'), status = $('ace-phone-status');
  const form = $('ace-phone-form'), confirmation = $('ace-phone-confirm');
  if (!panel || !form || !confirmation) return;
  const endpoint='https://jjkbczczwdccaohnohxm.supabase.co/functions/v1/ace-phone-dispatch';
  const name=$('ace-phone-name'), number=$('ace-phone-number'), content=$('ace-phone-content');
  const action=$('ace-phone-action'), secret=$('ace-phone-action-token');
  const review=$('ace-phone-review'), reviewButton=$('ace-phone-review-button');
  const sendButton=$('ace-phone-send'), cancelButton=$('ace-phone-cancel'), closeButton=$('ace-phone-close');
  let proposed=null, busy=false;
  function message(text){status.textContent=text;}
  function resetApproval() {
    proposed=null;
    confirmation.hidden=true;
    reviewButton.disabled=false;
    sendButton.disabled=true;
    message('');
  }
  const cleanPhone = raw => {
    const value=String(raw||'').replace(/[\s().-]/g,'');
    return /^\+[1-9]\d{7,14}$/.test(value)?value:null;
  };
  action.addEventListener('change',()=>{
    $('ace-phone-content-label').textContent=action.value==='sms'?'Exact text message':'Call purpose / script';
    content.maxLength=action.value==='sms'?1000:500;
    resetApproval();
  });
  for(const field of [name,number,content,secret])field.addEventListener('input',resetApproval);
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(busy)return;
    const to=cleanPhone(number.value);
    if(!to){message('Enter the full phone number including country code, for example +1…');return;}
    if(!name.value.trim() || !content.value.trim()){message('Enter the recipient and message or call purpose.');return;}
    if(secret.value.length<32){message('Phone gateway is not connected. Enter your private action token here, not in chat.');return;}
    proposed={action:action.value,to,recipient:name.value.trim(),content:content.value.trim()};
    review.replaceChildren();
    const intro=document.createElement('p');intro.textContent='Review this exact request before authorizing:';
    const whom=document.createElement('p');whom.textContent='To: '+proposed.recipient+' ('+proposed.to+')';
    const what=document.createElement('p');what.textContent=(proposed.action==='sms'?'Text: ':'Call purpose: ')+proposed.content;
    review.append(intro,whom,what);
    confirmation.hidden=false;
    sendButton.textContent=proposed.action==='sms'?'Yes, send it':'Make the call';
    sendButton.disabled=false;
    reviewButton.disabled=true;
    message('Nothing has been sent or dialed.');
  });
  cancelButton.addEventListener('click',resetApproval);
  sendButton.addEventListener('click',async()=>{
    if(!proposed || busy)return;
    // Explicit click after reviewing a frozen payload is required for every action.
    const approved=proposed;
    proposed=null;
    busy=true;
    sendButton.disabled=true;
    reviewButton.disabled=true;
    message('Submitting approved request to phone bridge…');
    try{
      const result=await fetch(endpoint,{
        method:'POST',redirect:'error',cache:'no-store',
        signal:AbortSignal.timeout(15000),
        headers:{'content-type':'application/json','x-ace-phone-auth':secret.value},
        body:JSON.stringify({...approved,confirmed:true})
      });
      if(result.status===202)message('Request accepted by bridge. Delivery or call connection is not yet verified.');
      else if(result.status===503)message('The phone bridge is not configured yet. No call or text was sent.');
      else if(result.status===401)message('Phone gateway authorization failed. Nothing sent.');
      else message('Could not complete the request. No successful delivery was confirmed.');
    }catch{message('Phone gateway unavailable. Delivery is not verified; do not retry automatically.');}
    finally{
      busy=false;
      confirmation.hidden=true;
      reviewButton.disabled=false;
      // Never retain an action token in the app after submission.
      secret.value='';
    }
  });
  closeButton.addEventListener('click',()=>{resetApproval();secret.value='';panel.close();});
  $('ace-phone-open')?.addEventListener('click',()=>{
    $('ace-tools-tray')?.close();
    resetApproval();
    panel.showModal();
  });
})();
