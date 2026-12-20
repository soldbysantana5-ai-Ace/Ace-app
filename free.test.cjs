const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {createHash} = require('node:crypto');

const read = name => fs.readFileSync(path.join(__dirname, 'free', name));
const scope = 'https://example.org/Ace-app/free/';
const manifest = JSON.parse(read('manifest.webmanifest'));

test('installed Ace Free opens in its own directory with matching PNG icons', () => {
  for (const key of ['id','scope','start_url']) assert.equal(new URL(manifest[key], scope).href, scope);
  assert.equal(manifest.display, 'standalone');
  assert.deepEqual(manifest.icons.map(icon => icon.sizes), ['192x192','512x512']);
  for (const icon of manifest.icons) {
    const png = read(icon.src);
    assert.equal(png.toString('ascii',1,4), 'PNG');
    assert.equal(icon.sizes, png.readUInt32BE(16) + 'x' + png.readUInt32BE(20));
  }
});

test('offline cache includes local files and ignores personal Ace and API requests', async () => {
  const handlers = {};
  let files;
  const context = {
    URL,
    self: {registration:{scope}, addEventListener(type, handler) {handlers[type]=handler}},
    caches: {async open() {return {addAll(urls) {files=urls}}}}
  };
  vm.runInNewContext(read('sw.js').toString(), context);
  let pending;
  handlers.install({waitUntil(promise) { pending = promise }});
  await pending;
  assert.ok(files.includes(scope));
  for (const file of files) {
    assert.ok(file.startsWith(scope));
    assert.ok(read(file.slice(scope.length) || 'index.html').length);
  }
  for (const [method,url] of [['GET',new URL('../',scope).href],['GET',scope+'private'],
      ['GET','https://other.example/model.gguf'], ['POST',scope]]) {
    handlers.fetch({request:{method,url},respondWith(){assert.fail('unrelated request intercepted')}});
  }
});

test('bundled engine and compatibility runtime match the pinned release', () => {
  for (const [file,hash] of Object.entries({
    'index.min.js':'2ecbe275d43cfcfb853d431dc4a988bfb39252410b4d647f51db867aa7d117c7',
    'wllama.wasm':'4479bbad00e1d88b434c846313ceac3e47b4fb96107e691546e78ea3d99f62f5',
    'compat.wasm':'2e2607e958db4acb1938fdda61bced292eefbde8d79bb6e3293db2392be8cd3d'
  })) assert.equal(createHash('sha256').update(read('vendor/'+file)).digest('hex'),hash);
});
