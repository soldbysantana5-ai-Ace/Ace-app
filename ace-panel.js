(() => {
  const byId = id => document.getElementById(id);
  const panel = byId('ace-panel'), handle = byId('ace-drag'), reopen = byId('ace-reopen');
  if (!panel || !handle || !reopen) return;
  const margin = 8;
  const phoneFull = () => window.matchMedia('(max-width:700px), (hover:none) and (pointer:coarse)').matches;
  let snapped = null, drag = null, size = 1;
  const smaller=byId('ace-smaller'), larger=byId('ace-larger');
  function resize(step){
    size=Math.min(2,Math.max(0,size+step));
    panel.dataset.panelSize=['compact','normal','expanded'][size];
    smaller.disabled=size===0;
    larger.disabled=size===2;
    fit();
  }
  if(smaller && larger){
    smaller.addEventListener('click',()=>resize(-1));
    larger.addEventListener('click',()=>resize(1));
  }
  const viewport = () => {
    const v = window.visualViewport;
    return { left: v?.offsetLeft ?? 0, top: v?.offsetTop ?? 0, width: v?.width ?? window.innerWidth, height: v?.height ?? window.innerHeight };
  };
  const clamp = (value, lower, upper) => Math.min(Math.max(value, lower), Math.max(lower, upper));
  function place(x, y) {
    const v = viewport(), r = panel.getBoundingClientRect();
    snapped = {x: clamp(x, v.left + margin, v.left + v.width - r.width - margin),
               y: clamp(y, v.top + margin, v.top + v.height - r.height - margin)};
    panel.style.setProperty('--panel-x', snapped.x + 'px');
    panel.style.setProperty('--panel-y', snapped.y + 'px');
  }
  function fit() {
    const v = viewport();
    panel.style.setProperty('--viewport-height', v.height + 'px');
    if (phoneFull()) { snapped=null; panel.style.removeProperty('--panel-x'); panel.style.removeProperty('--panel-y'); return; }
    if (panel.hidden) return;
    const r = panel.getBoundingClientRect();
    if (snapped || r.top < v.top + margin || r.bottom > v.top + v.height - margin ||
        r.left < v.left + margin || r.right > v.left + v.width - margin) {
      place(snapped?.x ?? r.left, snapped?.y ?? r.top);
    }
  }
  handle.addEventListener('pointerdown', e => {
    if (phoneFull() || !e.isPrimary || e.button !== 0) return;
    const r = panel.getBoundingClientRect();
    drag = { id:e.pointerId, x:e.clientX-r.left, y:e.clientY-r.top };
    handle.setPointerCapture(e.pointerId);
  });
  handle.addEventListener('pointermove', e => {
    if (drag?.id === e.pointerId) place(e.clientX-drag.x, e.clientY-drag.y);
  });
  for (const event of ['pointerup','pointercancel','lostpointercapture']) {
    handle.addEventListener(event,e => { if (drag?.id===e.pointerId) drag=null; });
  }
  handle.addEventListener('keydown', e => {
    if (phoneFull()) return;
    if (e.key === 'Home') {
      e.preventDefault(); snapped=null;
      panel.style.removeProperty('--panel-x'); panel.style.removeProperty('--panel-y'); fit();
      return;
    }
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if (!delta) return;
    e.preventDefault();
    const r=panel.getBoundingClientRect(), step=e.shiftKey?40:12;
    place(r.left+delta[0]*step,r.top+delta[1]*step);
  });
  function hide(closed) {
    document.dispatchEvent(new Event('ace-panel-hide'));
    panel.hidden=true;
    reopen.textContent=closed?'Open Ace':'Restore Ace';
    reopen.hidden=false;
    reopen.focus();
  }
  [byId('ace-minimize'),byId('ace-minimize-header')].forEach(b=>b?.addEventListener('click',()=>hide(false)));
  byId('ace-close').addEventListener('click',()=>hide(true));
  reopen.addEventListener('click',()=>{
    panel.hidden=false;
    reopen.hidden=true;
    fit();
    handle.focus();
  });
  window.addEventListener('resize',fit);
  window.visualViewport?.addEventListener('resize',fit);
  window.visualViewport?.addEventListener('scroll',fit);
  fit();
})();
