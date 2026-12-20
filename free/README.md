# Ace Free

An installable, text-only version of Ace for recent browsers. It runs a small language model on the device. It requires no account, API key, paid inference endpoint or build step. The personal app at the repository root stays separate.

## Use

Open the `free/` directory on an HTTPS site, or serve this directory on localhost with `python3 -m http.server 3000 --bind 127.0.0.1`. Opening the HTML file directly will not work. On GitHub Pages, the project route is `/Ace-app/free/`. This route only exists once the directory has been published.

Choose **Install Ace** for browser-specific instructions or an installation prompt. You can also use Ace in a normal tab. Installing before the first chat can avoid downloading the model twice on devices that keep separate storage for installed apps.

Send a message and choose **Download & chat**. Allow about 450 MB for the first download and additional free memory for inference. Use Wi-Fi. The first response can take a while, particularly on phones. A device with too little memory or storage may be unable to start the model.

The browser stores the model and the app files for later use. After one successful reply, the app can reopen offline while those files remain available. Clearing site data or browser eviction can remove them. **About Ace → Remove model** deletes the model from Ace’s browser cache.

## Scope and privacy

- The first download requests a pinned public model from Hugging Face and its file hosts. The site and download hosts can see normal network information like an IP address. Chat text is processed locally.
- The app uses recent turns for context in memory. **New chat** or a reload clears the visible conversation and starts a fresh context. The app does not read the personal app’s notes, tokens or chat history.
- The service worker is scoped to this directory. It caches a fixed set of app files and the selected WebAssembly runtime. Bump the cache version in `sw.js` when changing those files.
- This small model can give incorrect answers. It has no access to live information, email, microphone, calendar or personal Ace services.

## Runtime and sources

The icon uses the existing Ace artwork. The public model is [Qwen2.5-0.5B-Instruct, Q4_0 GGUF](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/tree/9217f5db79a29953eb74d5343926648285ec7e67), under the [Apache 2.0 license](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/blob/9217f5db79a29953eb74d5343926648285ec7e67/LICENSE). The 428,730,208-byte model file is fetched only after confirmation. It is excluded from the repository.

The bundled JavaScript and WebAssembly are unmodified files from [wllama](https://github.com/ngxson/wllama) 4.1.0. See [wllama’s license](./vendor/LICENCE) and [llama.cpp’s license](./vendor/LLAMA-LICENSE.txt).

| Local file | Original npm file |
| --- | --- |
| vendor/index.min.js | @wllama/wllama@4.1.0/esm/index.min.js |
| vendor/wllama.wasm | @wllama/wllama@4.1.0/esm/wasm/wllama.wasm |
| vendor/compat.wasm | @wllama/wllama-compat@4.1.0/wasm/wllama.wasm |

## Checks

Run `node --test free.test.cjs` from the repository root. For a browser check, use a fresh regular tab, cancel the first download and verify the draft remains. Then complete the download, ask a question, switch offline and reload. Verify a second reply, stop a longer answer, clear the chat and remove the model. Check installation in a regular browser profile because private browsing can block it.
