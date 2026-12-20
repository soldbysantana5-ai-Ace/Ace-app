import { Wllama } from './vendor/index.min.js';

// Pin the public model revision. This app never sends messages to a remote inference API.
const modelUrl = 'https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/9217f5db79a29953eb74d5343926648285ec7e67/qwen2.5-0.5b-instruct-q4_0.gguf';
const fileSize = 428730208;
const system = {
  role: 'system',
  content: 'You are Ace, a helpful assistant. Be concise, accurate and friendly. Use the user’s language unless asked to translate. Do not invent details. You cannot browse the internet or perform actions outside this chat.'
};
const engine = new Wllama({ default: './vendor/wllama.wasm' }, {
  allowOffline: true, suppressNativeLog: true
});
engine.setCompat({ wasm: './vendor/compat.wasm' });

export async function hasModel() {
  const saved = await engine.modelManager.getModels();
  return saved.some(m => m.url === modelUrl && m.size === fileSize);
}

export async function removeModel() {
  if (engine.isModelLoaded()) await engine.exit();
  await engine.cacheManager.delete(modelUrl);
}

export async function load(signal, update, mayDownload) {
  if (engine.isModelLoaded()) return;
  // A device can evict browser storage between visits or while the tab is open.
  // Never start a large transfer without the user's download gesture.
  const model = mayDownload ? await engine.modelManager.getModelOrDownload({ url: modelUrl }, {
    connections: 1, retries: 1, signal,
    progressCallback({loaded}) { update(Math.min(1, loaded / fileSize)); }
  }) : (await engine.modelManager.getModels()).find(m => m.url === modelUrl);
  if (!model) throw Error('Model no longer stored');
  signal.throwIfAborted();
  if (model.size !== fileSize) {
    await model.remove();
    throw Error('The model file is incomplete. Please try the download again.');
  }
  update(1);
  await engine.loadModel(model, {
    n_ctx: 2048, n_threads: 1, n_parallel: 1, n_gpu_layers: 0, n_batch: 128,
    n_ubatch: 128, warmup: false
  });
}

export async function answer(history, prompt, signal, append) {
  // Keep whole pairs of prior turns, leaving room for the chat template and reply.
  const messages = [...history.slice(-8), {role:'user',content:prompt}];
  let tokens;
  do {
    tokens = await engine.tokenize(messages.map(m => m.content).join('\n'));
    if (tokens.length <= 1536) break;
    if (messages.length === 1) throw Error('Try a shorter message so Ace has space to reply.');
    messages.splice(0, 2);
  } while (true);
  signal.throwIfAborted();
  let text = '';
  const stream = await engine.createChatCompletion({
    messages: [system, ...messages], stream: true, abortSignal: signal,
    max_tokens: 288, temperature: 0.4, top_p: 0.9, repeat_penalty: 1.12
  });
  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content;
    if (delta) {
      text += delta;
      append(text);
    }
  }
  return text.trim();
}
