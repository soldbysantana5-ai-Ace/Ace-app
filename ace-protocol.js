(() => {
  const list=document.getElementById('ace-faq-list');
  const status=document.getElementById('ace-faq-status');
  const addButton=document.getElementById('ace-faq-add');
  const saveButton=document.getElementById('ace-faq-save');
  if(!list||!status||!addButton||!saveButton)return;
  const endpoint='https://ace-brain.onrender.com/api/ace-personal/faqs';
  let token='',items=[],busy=false;
  const setStatus=text=>{status.textContent=text;};
  function setEnabled(enabled){
    addButton.disabled=saveButton.disabled=!enabled||busy;
    list.querySelectorAll('textarea,button').forEach(el=>el.disabled=!enabled||busy);
  }
  const emptyFaq=()=>({id:'faq-'+Math.random().toString(36).slice(2,10),en:{questions:[''],answer:''},es:{questions:[''],answer:''}});
  function area(label,key,value,placeholder){
    const wrapper=document.createElement('label');
    wrapper.append(document.createTextNode(label));
    const field=document.createElement('textarea');
    field.dataset.key=key;
    field.value=value;
    field.placeholder=placeholder;
    wrapper.append(field);
    return wrapper;
  }
  function render(){
    list.replaceChildren();
    items.forEach((faq,index)=>{
      const card=document.createElement('section');
      card.className='ace-faq-card';
      card.dataset.id=faq.id;
      const title=document.createElement('h3');
      title.textContent='FAQ '+(index+1);
      card.append(title);
      card.append(area('English question phrases (one per line)','en-questions',(faq.en?.questions||[]).join('\n'),'Example: how do I sell an item'));
      card.append(area('English answer','en-answer',faq.en?.answer||'','Answer in English'));
      card.append(area('Preguntas en español (una por línea)','es-questions',(faq.es?.questions||[]).join('\n'),'Ejemplo: ¿cómo vendo un artículo?'));
      card.append(area('Respuesta en español','es-answer',faq.es?.answer||'','Respuesta en español'));
      const remove=document.createElement('button');
      remove.type='button';
      remove.textContent='Remove this FAQ';
      remove.setAttribute('aria-label','Remove FAQ '+(index+1));
      remove.addEventListener('click',()=>{items=cardItems().filter(x=>x.id!==faq.id);render();});
      card.append(remove);
      list.append(card);
    });
    setEnabled(Boolean(token));
  }
  function cardItems(){
    return [...list.querySelectorAll('.ace-faq-card')].map(card=>{
      const value=key=>card.querySelector('[data-key="'+key+'"]').value;
      const questions=key=>value(key).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
      return {id:card.dataset.id,en:{questions:questions('en-questions'),answer:value('en-answer').trim()},es:{questions:questions('es-questions'),answer:value('es-answer').trim()}};
    });
  }
  function currentItems(){
    const result=cardItems();
    for(const faq of result){
      if(!faq.en.questions.length||!faq.es.questions.length||!faq.en.answer||!faq.es.answer)throw Error('Each FAQ needs question phrases and an answer in both languages.');
      if([...faq.en.questions,...faq.es.questions].some(q=>q.length>140)||faq.en.answer.length>1400||faq.es.answer.length>1400)throw Error('A question or answer is too long. Keep questions under 140 characters and answers under 1,400.');
    }
    if(result.length>20)throw Error('Ace’s Protocol can hold up to 20 FAQs.');
    return result;
  }
  async function writeFaqs(faqs,successText){
    if(!token)throw Error('Sign in to Personal Ace first.');
    busy=true;setEnabled(Boolean(token));setStatus('Saving and syncing…');
    try{
      const response=await fetch(endpoint,{method:'PUT',cache:'no-store',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({faqs})});
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw Error(response.status===401?'Your Ace session expired. Sign in again.':data.error||'Sync is not ready. Check Ace-Brain’s database setup.');
      items=Array.isArray(data.faqs)?data.faqs:faqs;
      render();
      window.SBS_SET_STOREFRONT_FAQS?.(items.map(f=>({id:f.id,triggers:{en:f.en.questions,es:f.es.questions},answer:{en:f.en.answer,es:f.es.answer}})));
      setStatus(successText);
    }finally{busy=false;setEnabled(Boolean(token));}
  }
  async function load(nextToken){
    token=typeof nextToken==='string'?nextToken:'';
    items=[];render();
    if(!token){setStatus('Sign in to Personal Ace to load this private FAQ editor.');return;}
    setStatus('Loading Ace’s Protocol…');
    try{
      const response=await fetch(endpoint,{headers:{Authorization:'Bearer '+token},cache:'no-store'});
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw Error(response.status===401?'Sign in to Personal Ace again to edit this room.':data.error||'FAQ sync is not ready.');
      items=Array.isArray(data.faqs)?data.faqs:[];
      if(!items.length&&Array.isArray(window.SBS_STOREFRONT_FAQS)&&window.SBS_STOREFRONT_FAQS.length){
        items=window.SBS_STOREFRONT_FAQS.map(f=>({id:f.id,en:{questions:[...(f.triggers?.en||[])],answer:f.answer?.en||''},es:{questions:[...(f.triggers?.es||[])],answer:f.answer?.es||''}}));
        render();
        setStatus('Loading the existing bilingual FAQs and syncing them to shared storage…');
        await writeFaqs(items,'Existing FAQs synced. Edit or add entries, then tap Save & sync.');
        return;
      }
      render();setStatus('Loaded '+items.length+' bilingual FAQs. Save changes to update Storefront Ace.');
    }catch(error){items=[];render();setStatus(error.message||'FAQ sync is not ready.');}
  }
  addButton.addEventListener('click',()=>{items=cardItems();items.push(emptyFaq());render();list.lastElementChild?.scrollIntoView({block:'nearest'});});
  saveButton.addEventListener('click',async()=>{
    try{await writeFaqs(currentItems(),'Saved. Storefront Ace will use these FAQs for new questions.');}
    catch(error){setStatus(error.message||'Could not sync the FAQ changes.');}
  });
  window.ACE_PROTOCOL={load,clear:()=>{token='';items=[];render();setStatus('Sign in to Personal Ace to load this private FAQ editor.');}};
})();