const get = id => document.getElementById(id);
const input = get('input');
const chat = get('chat');
const download = get('download');
const progress = get('progress');
let engine, cached = false, job, history = [];
let installPrompt;

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js', {scope:'./'}).catch(() => {
    console.warn('Offline startup is unavailable in this browser.');
  });
}
const standalone = matchMedia('(display-mode: standalone)');
function installVisibility() {
  get('install').hidden = standalone.matches || navigator.standalone === true;
}
installVisibility();
standalone.addEventListener?.('change', installVisibility);
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
});
window.addEventListener('appinstalled', () => {
  installPrompt = null;
  get('install').hidden = true;
  get('instructions').close();
});
get('install').onclick = async () => {
  if (installPrompt) {
    const prompt = installPrompt;
    installPrompt = null;
    try {
      await prompt.prompt();
      await prompt.userChoice;
      return;
    } catch { /* Fall through to the browser menu instructions. */ }
  }
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  get('install-help').textContent = apple
    ? 'In Safari, tap Share, then Add to Home Screen. Turn on Open as Web App if shown, then tap Add.'
    : /Android/i.test(navigator.userAgent)
      ? 'In Chrome, open the three-dot menu, tap Add to Home screen, then Install.'
      : 'In Chrome or Edge, use the install icon in the address bar or the Install option in the browser menu. In Safari on Mac, choose File → Add to Dock.';
  get('instructions').showModal();
};

function alertUser(message = '') {
  get('alert').textContent = message;
  get('alert').hidden = !message;
}
function setCached(value) {
  cached = value;
  get('privacy').textContent = cached ? 'On this device · Ace can make mistakes' : 'On-device AI · No account needed';
  get('storage').textContent = cached ? 'AI model saved in this browser (429 MB).' : '';
  get('remove').hidden = !cached;
}
function syncComposer() {
  input.style.height = 'auto';
  input.style.height = input.scrollHeight + 'px';
  get('send').disabled = !!job || !input.value.trim();
  get('send').hidden = !!job;
  get('stop').hidden = !job;
  get('new').disabled = !!job;
  get('remove').disabled = !!job;
}
const ready = (async () => {
  try {
    engine = await import('./engine.js');
    setCached(await engine.hasModel());
  } catch {
    engine = null;
    alertUser('Ace needs a current browser with device storage enabled. Try a regular Chrome, Edge or Safari tab.');
  }
})();
get('about').onclick = () => get('info').showModal();
get('remove').onclick = async () => {
  if (job || !engine) return;
  job = new AbortController();
  syncComposer();
  try {
    await engine.removeModel();
    setCached(false);
    get('storage').textContent = 'Model removed. Your chat is still here.';
  } catch {
    get('storage').textContent = 'Close other Ace Free tabs and try removing the model again.';
  } finally {
    job = null;
    syncComposer();
  }
};
get('new').onclick = () => {
  get('reset').returnValue = '';
  get('reset').showModal();
};
get('reset').onclose = () => {
  if (get('reset').returnValue !== 'clear') return;
  history = [];
  chat.replaceChildren();
  chat.hidden = get('new').hidden = true;
  get('welcome').hidden = false;
  input.value = '';
  alertUser();
  syncComposer();
};
for (const button of document.querySelectorAll('[data-text]')) {
  button.onclick = () => {
    input.value = button.dataset.text;
    syncComposer();
    input.focus();
  };
}
input.oninput = syncComposer;
input.onkeydown = event => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    get('composer').requestSubmit();
  }
};
get('stop').onclick = () => job?.abort();
get('cancel').onclick = () => {
  if (job) job.abort();
  else download.close();
};
download.oncancel = event => {
  if (job) {
    event.preventDefault();
    job.abort();
  }
};
get('start').onclick = () => run(input.value.trim(), true);
get('composer').onsubmit = async event => {
  event.preventDefault();
  await ready;
  const prompt = input.value.trim();
  if (job || !prompt || !engine) return;
  alertUser();
  if (cached) return run(prompt, false);
  showDownload();
};

function showDownload() {
  get('status').textContent = 'Your messages stay on this device. There’s no charge per reply.';
  progress.hidden = true;
  get('start').hidden = false;
  download.showModal();
}

function bubble(role, content) {
  const row = document.createElement('div');
  row.className = 'turn ' + role;
  row.setAttribute('aria-label', role === 'user' ? 'You' : 'Ace');
  const text = document.createElement('p');
  text.textContent = content;
  row.append(text);
  chat.append(row);
  chat.scrollTop = chat.scrollHeight;
  return text;
}
function addCopyButton(text) {
  if (!navigator.clipboard) return;
  const button = document.createElement('button');
  button.textContent = 'Copy';
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(text.textContent);
      button.textContent = 'Copied';
    } catch {
      button.textContent = 'Select the text to copy';
    }
    setTimeout(() => button.textContent = 'Copy', 2000);
  };
  text.parentElement.append(button);
}
async function run(prompt, downloading) {
  if (job || !prompt) return;
  job = new AbortController();
  const {signal} = job;
  syncComposer();
  if (downloading) {
    progress.hidden = false;
    get('start').hidden = true;
    progress.value = 0;
    get('status').textContent = 'Connecting to the model download…';
  } else {
    get('privacy').textContent = 'Starting Ace…';
    input.readOnly = true;
  }
  let response;
  try {
    await engine.load(signal, fraction => {
      progress.value = fraction;
      get('status').textContent = fraction < 1
        ? 'Downloading ' + Math.round(fraction * 429) + ' of 429 MB…'
        : 'Starting Ace on this device…';
    }, downloading);
    signal.throwIfAborted();
    setCached(true);
    if (download.open) download.close();
    get('welcome').hidden = true;
    get('new').hidden = chat.hidden = false;
    input.value = '';
    input.readOnly = false;
    syncComposer();
    bubble('user', prompt);
    response = bubble('assistant', 'Thinking…');
    response.parentElement.classList.add('waiting');
    response.parentElement.setAttribute('aria-busy','true');
    const result = await engine.answer(history, prompt, signal, content => {
      const follow = chat.scrollHeight - chat.clientHeight - chat.scrollTop < 70;
      response.parentElement.classList.remove('waiting');
      response.textContent = content;
      if (follow) chat.scrollTop = chat.scrollHeight;
    });
    if (!result) throw Error('Empty response');
    history = [...history, {role:'user', content:prompt}, {role:'assistant', content:result}].slice(-8);
  } catch (error) {
    if (response) {
      if (response.parentElement.classList.contains('waiting')) {
        response.textContent = signal.aborted ? 'Reply stopped.' :
          error.message.startsWith('Try a shorter') ? error.message : 'I couldn’t finish this reply. Please try again.';
      } else {
        response.textContent += signal.aborted ? '\n[Stopped]' : '\n[Reply interrupted]';
      }
      if (!signal.aborted && !input.value) input.value = prompt;
    } else {
      setCached(await engine.hasModel().catch(() => false));
      if (signal.aborted) {
        download.close();
      } else if (download.open && !cached) {
        get('status').textContent = 'Download interrupted. Check your Wi-Fi and available storage, then try again.';
        get('start').hidden = false;
      } else if (!cached) {
        showDownload();
      } else {
        download.close();
        alertUser('Ace couldn’t start. Close other tabs to free memory, check storage and try again.');
      }
    }
  } finally {
    if (response) {
      if (!response.parentElement.classList.contains('waiting')) addCopyButton(response);
      response.parentElement.classList.remove('waiting');
      response.parentElement.removeAttribute('aria-busy');
    }
    input.readOnly = false;
    job = null;
    syncComposer();
  }
}
