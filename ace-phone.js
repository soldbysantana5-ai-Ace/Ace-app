'use strict';
// Personal Ace: Android system SMS and dialer handoff.
// Only a real approval-button press may launch an external phone app.
// Sending or dialing remains the user's explicit action in that app.
(() => {
  if (['www.soldbysantana.com','soldbysantana.com'].includes(location.hostname)) return;
  const $ = id => document.getElementById(id);
  const panel=$('ace-phone-panel'), form=$('ace-phone-form'), confirmation=$('ace-phone-confirm');
  if (!panel || !form || !confirmation) return;
  const status=$('ace-phone-status'), name=$('ace-phone-name');
  const number=$('ace-phone-number'), content=$('ace-phone-content');
  const action=$('ace-phone-action'), review=$('ace-phone-review');
  const reviewButton=$('ace-phone-review-button'), approveButton=$('ace-phone-send');
  let approvedDraft=null;
  const show = message => {status.textContent=message;};
  const reset = () => {
    approvedDraft=null;
    confirmation.hidden=true;
    reviewButton.disabled=false;
    approveButton.disabled=true;
    show('');
  };
  const normalize = value => {
    const result=String(value||'').replace(/[\s().-]/g,'');
    if(/^\d{10}$/.test(result))return '+1'+result; if(/^1\d{10}$/.test(result))return '+'+result; return /^\+[1-9]\d{7,14}$/.test(result)?result:null;
  };
  action.addEventListener('change',()=>{
    $('ace-phone-content-label').textContent=action.value==='sms'?'Exact text message':'Call purpose / script';
    content.maxLength=action.value==='sms'?1000:500;
    reset();
  });
  for(const field of [name,number,content])field.addEventListener('input',reset);
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const to=normalize(number.value);
    if(!to){show('Enter a phone number with the country code, such as +1…');return;}
    if(!name.value.trim() || (action.value==='sms' && !content.value.trim())){show('Enter the recipient'+(action.value==='sms'?' and message.':'.'));return;}
    approvedDraft={action:action.value,to,recipient:name.value.trim(),content:content.value.trim()};
    review.replaceChildren();
    const intro=document.createElement('p');
    intro.textContent='Review before opening your phone app:';
    const who=document.createElement('p');
    who.textContent='To: '+approvedDraft.recipient+' ('+approvedDraft.to+')';
    const what=document.createElement('p');
    what.textContent=(approvedDraft.action==='sms'?'Exact text: ':'Call purpose: ')+approvedDraft.content;
    review.append(intro,who,what);
    confirmation.hidden=false;
    approveButton.textContent=approvedDraft.action==='sms'?'Yes, open text':'Yes, open dialer';
    approveButton.disabled=false;
    reviewButton.disabled=true;
    show('Nothing has been sent or dialed.');
  });
  $('ace-phone-cancel').addEventListener('click',reset);
  approveButton.addEventListener('click',()=>{
    if(!approvedDraft) return;
    const item=approvedDraft;
    approvedDraft=null;
    confirmation.hidden=true;
    reviewButton.disabled=false;
    approveButton.disabled=true;
    // The Android SMS app opens with a prepared draft; only the user can press Send.
    // The dialer opens with a number; only the user can press Call.
    const target=item.action==='sms'
      ? 'sms:'+item.to+'?body='+encodeURIComponent(item.content)
      : 'tel:'+item.to;
    show(item.action==='sms'
      ? 'Opening your phone messaging app. Review and tap Send there; no message has been sent by Ace.'
      : 'Opening your phone dialer. Check the number and press Call there; Ace has not dialed.');
    window.location.href=target;
  });
  $('ace-phone-close').addEventListener('click',()=>{reset();panel.close();});
  $('ace-phone-open')?.addEventListener('click',()=>{
    $('ace-tools-tray')?.close();
    reset();
    panel.showModal();
  });
})();
