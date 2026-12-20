// Ses → yazı. Whisper modeli telefonun içinde çalışır; ilk kullanımda indirilir ve saklanır.
import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js';

env.allowLocalModels = false;
env.useBrowserCache = true;

let pipe = null, current = null, loading = null;
const files = {};

function load(model) {
  if (pipe && current === model) return Promise.resolve(pipe);
  if (loading && current === model) return loading;
  current = model;
  loading = pipeline('automatic-speech-recognition', model, {
    dtype: 'q8',
    device: 'wasm',
    progress_callback: p => {
      if (p.status === 'progress' && p.file) {
        files[p.file] = { loaded: p.loaded || 0, total: p.total || 0 };
        const all = Object.values(files);
        const loaded = all.reduce((a, f) => a + f.loaded, 0), total = all.reduce((a, f) => a + f.total, 0);
        self.postMessage({ type: 'progress', loaded, total });
      }
    },
  }).then(p => { pipe = p; loading = null; self.postMessage({ type: 'ready' }); return p; })
    .catch(e => { loading = null; current = null; throw e; });
  return loading;
}

self.onmessage = async e => {
  const { type, model, audio, id } = e.data;
  try {
    const p = await load(model);
    if (type === 'run') {
      const out = await p(audio, { language: 'turkish', task: 'transcribe' });
      self.postMessage({ type: 'text', id, text: (out && out.text || '').trim() });
    }
  } catch (err) {
    self.postMessage({ type: 'error', id, message: String((err && err.message) || err) });
  }
};
