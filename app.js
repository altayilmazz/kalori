import { FOODS, EXERCISES, exById } from './foods.js';
import { splitText, resolveSegment, norm } from './parser.js';

// ---------- yardımcılar ----------
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmt = n => Math.round(n || 0).toLocaleString('tr-TR');
const fmt1 = n => (Math.round((n || 0) * 10) / 10).toLocaleString('tr-TR');
const pad = n => String(n).padStart(2, '0');
const dkey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dparse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (k, n) => { const d = dparse(k); d.setDate(d.getDate() + n); return dkey(d); };
const today = () => dkey(new Date());
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const DAYN = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'], MON = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const dshort = k => { const d = dparse(k); return `${DAYN[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`; };
const dlabel = k => (k === today() ? 'Bugün' : k === addDays(today(), -1) ? 'Dün' : dshort(k));
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0; };

// ---------- veri (bu cihazda saklanır) ----------
const KEY = 'kalori.v1';
let S = { profile: { tgt: 1700, w: 80, exOn: true }, days: {}, foods: {} };
try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o) S = { ...S, ...o, profile: { ...S.profile, ...o.profile } }; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
navigator.storage?.persist?.().catch(() => {});

const day = k => S.days[k] || { items: [], ex: [] };
function putDay(k, d) {
  if (d.items.length || d.ex.length) S.days[k] = { ...d, tgt: k === today() || !d.tgt ? S.profile.tgt : d.tgt };
  else delete S.days[k];
  save();
}
const myFoods = () => Object.values(S.foods).map(f => ({ ...f, mine: true }));
const allFoods = () => [...myFoods(), ...FOODS];

function totals(k) {
  const d = day(k);
  const eat = d.items.reduce((a, i) => a + i.k * i.q, 0);
  const ex = d.ex.reduce((a, e) => a + e.kcal, 0);
  const tgt = k === today() || !d.tgt ? S.profile.tgt : d.tgt;
  return { eat, ex, tgt, net: eat - (S.profile.exOn ? ex : 0), has: d.items.length > 0 };
}
function status(t) {
  if (!t.has) return 'bos';
  if (t.net > t.tgt) return 'gecti';
  if (t.net >= t.tgt * 0.9) return 'sinir';
  return 'alti';
}
const LABEL = { bos: 'Kayıt yok', alti: 'Altında', sinir: 'Sınırda', gecti: 'Geçti' };
const COLOR = { bos: 'var(--none)', alti: 'var(--ok)', sinir: 'var(--mid)', gecti: 'var(--bad)' };

// ---------- ekranlar ----------
let view = 'gun', date = today();

function render() {
  const titles = { gecmis: 'Geçmiş', ekle: 'Ekle', ayar: 'Ayarlar' };
  $('dlabel').textContent = view === 'gun' ? dlabel(date) : titles[view];
  $('next').disabled = date >= today();
  $('prev').style.visibility = $('next').style.visibility = view === 'gun' ? '' : 'hidden';
  if (view === 'gun') renderDay();
  if (view === 'gecmis') renderHist();
  if (view === 'ekle') renderSearch();
  if (view === 'ayar') renderSet();
}

function renderDay() {
  const t = totals(date), st = status(t), d = day(date);
  $('eat').textContent = fmt(t.net);
  $('tgt').textContent = '/ ' + fmt(t.tgt);
  const C = 2 * Math.PI * 52, pct = Math.max(0, Math.min(1, t.net / t.tgt));
  $('arc').style.strokeDasharray = `${(pct * C).toFixed(1)} ${C}`;
  $('arc').style.opacity = pct > 0 ? 1 : 0;
  $('arc').style.stroke = COLOR[st === 'bos' ? 'alti' : st];
  $('chip').className = 'chip ' + st;
  $('chip').textContent = LABEL[st];
  const left = t.tgt - t.net;
  $('kalan').textContent = t.has ? (left >= 0 ? `${fmt(left)} kcal kaldı` : `${fmt(-left)} kcal fazla`) : '';
  $('list').innerHTML = [
    ...d.items.map(i => `<li><div class="n">${esc(i.n)}<small>${i.q === 1 ? esc(i.u) : fmt1(i.q) + ' × ' + esc(i.u)}</small></div><b>${fmt(i.k * i.q)}</b><button class="x" data-del="${esc(i.id)}" aria-label="Sil">×</button></li>`),
    ...d.ex.map(e => `<li class="ex"><div class="n">${esc(e.n)}<small>${e.min ? fmt(e.min) + ' dk' : 'spor'}</small></div><b>−${fmt(e.kcal)}</b><button class="x" data-dex="${esc(e.id)}" aria-label="Sil">×</button></li>`),
  ].join('');
  $('empty').hidden = d.items.length + d.ex.length > 0;
}

function renderHist() {
  const T = today();
  const keys = Object.keys(S.days).filter(k => k < T && S.days[k].items.length).sort();
  let bal = 0, eatSum = 0;
  for (const k of keys) { const t = totals(k); bal += t.tgt - t.net; eatSum += t.net; }
  const tt = totals(T);
  $('total').innerHTML = keys.length ? `
    <span>${bal >= 0 ? 'Toplam kalori açığı' : 'Toplam fazla kalori'}</span>
    <b>${fmt(Math.abs(bal))} kcal</b>
    <span>≈ ${fmt1(Math.abs(bal) / 7700)} kg ${bal >= 0 ? 'yağ kaybı' : 'fazla'}</span>
    <div class="row">${keys.length} gün · ortalama ${fmt(eatSum / keys.length)} kcal/gün${tt.has ? ` · bugünle birlikte ${(bal + tt.tgt - tt.net) >= 0 ? '−' : '+'}${fmt(Math.abs(bal + tt.tgt - tt.net))}` : ''}</div>`
    : `<span>Toplam kalori dengesi</span><b>–</b><span>Gün bittikçe burada birikir.</span>`;
  const all = Object.keys(S.days).filter(k => S.days[k].items.length).sort().reverse();
  $('days').innerHTML = all.map(k => {
    const t = totals(k), st = status(t), df = t.net - t.tgt;
    return `<li><button data-go="${k}"><span class="d">${esc(dlabel(k))}</span><span class="bar"><i style="width:${Math.min(100, t.net / t.tgt * 100).toFixed(0)}%;background:${COLOR[st]}"></i></span><span class="df ${df > 0 ? 'plus' : 'minus'}">${df > 0 ? '+' : '−'}${fmt(Math.abs(df))}</span><span class="e">${fmt(t.net)} / ${fmt(t.tgt)}</span></button></li>`;
  }).join('') || '<p class="empty">Henüz kayıt yok.</p>';
}

let results = [], openIdx = -1, openQty = 1;
function renderSearch() {
  const q = norm($('q').value.trim());
  if (q) {
    const ws = q.split(/\s+/);
    results = allFoods().filter(f => { const n = norm(f.n + ' ' + f.u + ' ' + f.a.join(' ')); return ws.every(w => n.includes(w)); })
      .sort((a, b) => norm(b.n).startsWith(q) - norm(a.n).startsWith(q)).slice(0, 40);
  } else {
    const cnt = {};
    for (const k in S.days) for (const i of S.days[k].items) (cnt[i.n + '|' + i.u] ||= { n: i.n, u: i.u, k: i.k, p: i.p, a: [], c: 0 }).c++;
    results = Object.values(cnt).sort((a, b) => b.c - a.c).slice(0, 12);
  }
  $('res').innerHTML = results.map((f, i) => i === openIdx
    ? `<li><div class="n">${esc(f.n)}<small>${esc(f.u)} · ${fmt(f.k * openQty)} kcal</small></div><div class="qty"><button data-q="-1" aria-label="Azalt">−</button><span>${fmt1(openQty)}</span><button data-q="1" aria-label="Arttır">+</button></div><button class="btn sm" data-add="${i}">Ekle</button></li>`
    : `<li data-open="${i}"><div class="n">${esc(f.n)}<small>${esc(f.u)}</small></div><b>${fmt(f.k)}</b></li>`).join('')
    || (q ? '<li><div class="n">Bulunamadı</div></li>' : '');
}

function renderSet() {
  const a = document.activeElement;
  if (a !== $('sTgt')) $('sTgt').value = S.profile.tgt;
  if (a !== $('sW')) $('sW').value = S.profile.w;
  $('sEx').checked = !!S.profile.exOn;
  $('sVoice').value = voiceMode();
  $('sVoiceSt').textContent = voiceMode() === 'ios' ? 'iPhone’un kendi tanıması: hızlı ama ana ekran uygulamasında güvenilir değil.'
    : modelState === 'hazir' ? 'Ses modeli hazır, internetsiz çalışır.' : localStorage.getItem(modelKey()) ? 'Ses modeli indirilmiş.' : `İlk mikrofon basışında bir kez indirilir (~${MODELS[voiceMode()].mb} MB). Wi-Fi önerilir.`;
  const c = S.profile.calc || {};
  for (const [id, k] of [['cSex', 'sex'], ['cAge', 'age'], ['cH', 'h'], ['cAct', 'act'], ['cGoal', 'goal']]) if (c[k] != null && a !== $(id)) $(id).value = c[k];
  $('mine').innerHTML = myFoods().sort((x, y) => x.n.localeCompare(y.n, 'tr')).map(f => `<li><div class="n">${esc(f.n)}<small>${esc(f.u)}</small></div><b>${fmt(f.k)}</b><button class="x" data-dfood="${esc(f.id)}" aria-label="Sil">×</button></li>`).join('') || '<li><div class="n note">Yeni eklediğin yemekler burada görünür.</div></li>';
}

function show(v) {
  view = v;
  for (const s of ['gun', 'gecmis', 'ekle', 'ayar']) $('v-' + s).hidden = s !== v;
  document.querySelectorAll('nav [data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  window.scrollTo(0, 0);
  render();
}

// ---------- ekleme ----------
let lastBatch = null;
function addFromText(text) {
  const { dayOffset, segments } = splitText(text, 'ogl');
  const target = dayOffset ? addDays(today(), dayOffset) : today();
  const foods = allFoods();
  const items = [], exs = [], missing = [];
  for (const seg of segments) {
    if (seg.ex) {
      const e = exById(seg.ex);
      const kcal = seg.kcal || (e.met && seg.minutes ? e.met * S.profile.w * seg.minutes / 60 : 0);
      if (kcal > 0) exs.push({ id: uid(), n: e.n, min: seg.minutes || 0, kcal: Math.round(kcal) });
      else missing.push(seg.text + ' (süre yok)');
      continue;
    }
    for (const it of resolveSegment(seg, foods, {})) {
      if (!it.food) { missing.push(it.spoken || it.words.join(' ')); continue; }
      items.push({ id: uid(), n: it.food.n, u: it.food.u, k: it.food.k, p: it.food.p || 0, q: it.q, t: Date.now() });
    }
  }
  if (items.length || exs.length) {
    const d = day(target);
    putDay(target, { ...d, items: [...d.items, ...items], ex: [...d.ex, ...exs] });
    lastBatch = { date: target, ids: [...items, ...exs].map(x => x.id) };
    date = target;
    if (view !== 'gun') show('gun'); else render();
  } else lastBatch = null;
  return { items, exs, missing, target };
}

function showResult(r) {
  const lines = [
    ...r.items.map(i => `<li><span>${esc(i.n)}${i.q !== 1 ? ' × ' + fmt1(i.q) : ''}</span><b>${fmt(i.k * i.q)}</b></li>`),
    ...r.exs.map(e => `<li><span>${esc(e.n)}</span><b>−${fmt(e.kcal)}</b></li>`),
    ...r.missing.map(m => `<li class="no"><span>Bulunamadı: ${esc(m)}</span></li>`),
  ];
  $('live').textContent = r.items.length || r.exs.length ? (r.target === today() ? 'Eklendi' : dlabel(r.target) + ' için eklendi') : 'Anlaşılmadı';
  $('added').innerHTML = lines.join('');
  $('undo').hidden = !lastBatch;
  $('sheetBtns').hidden = false;
  $('typeForm').hidden = true;
  $('sheet').hidden = false;
  clearTimeout(hideT);
  if (!r.missing.length) hideT = setTimeout(closeSheet, 5000);
}
let hideT;
function closeSheet() { $('sheet').hidden = true; clearTimeout(hideT); }

// ---------- ses ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
// iPhone Safari'nin ses tanıması dengesiz:
// - "sürekli" mod düzgün çalışmıyor, dinleme bitince sinyal gelmeyebiliyor → bitişe uygulama karar verir.
// - bir sayfa açılışında çoğu zaman yalnızca ilk dinleme çalışıyor → tek tanıyıcı kullanılır ve
//   her dinlemeden sonra sayfa sessizce yenilenir (kayıtlar telefonda durduğu için hiçbir şey kaybolmaz).
let recog = null, sess = null;
const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
const SILENCE_MS = 2000;
function getRecog() {
  if (recog) return recog;
  const r = new SR();
  r.lang = 'tr-TR';
  r.interimResults = true;
  r.continuous = false;
  r.maxAlternatives = 1;
  r.onresult = e => {
    const S0 = sess; if (!S0 || S0.done) return;
    let txt = '';
    for (let i = 0; i < e.results.length; i++) txt += e.results[i][0].transcript + ' ';
    S0.heard = (S0.base + ' ' + txt).replace(/\s+/g, ' ').trim();
    S0.last = Date.now();
    $('live').textContent = S0.heard;
    clearTimeout(S0.silenceT);
    S0.silenceT = setTimeout(() => { if (sess === S0) finish(); }, SILENCE_MS);
  };
  r.onerror = e => { if (sess && !sess.done) sess.err = e.error || 'bilinmiyor'; };
  r.onend = () => {
    const S0 = sess; if (!S0 || S0.done) return;
    const elapsed = Date.now() - S0.start;
    const blocked = S0.err === 'not-allowed' || S0.err === 'service-not-allowed' || S0.err === 'audio-capture';
    if (!blocked && elapsed < 25000 && S0.opens < 25 && (!S0.heard ? elapsed < 12000 : Date.now() - S0.last < SILENCE_MS)) {
      setTimeout(() => { if (!S0.done) listenOnce(S0); }, 150);
      return;
    }
    finish();
  };
  return (recog = r);
}
function startListening() {
  clearTimeout(hideT);
  if (!SR) return typeInstead('Bu tarayıcıda ses tanıma yok. Yazabilirsin:');
  if (sess && !sess.done) { finish(); return; } // ikinci basış: hemen bitir ve ekle
  if (sess && sess.done) { reloadSoon(); return; } // bu açılışta zaten dinlendi: tazele
  sess = { heard: '', base: '', err: '', start: Date.now(), last: 0, done: false, silenceT: null, maxT: null, opens: 0 };
  $('mic').classList.add('rec');
  $('live').textContent = 'Dinliyorum…';
  $('added').innerHTML = '';
  $('sheetBtns').hidden = true;
  $('typeForm').hidden = true;
  $('sheet').hidden = false;
  sess.maxT = setTimeout(finish, 30000);
  listenOnce(sess);
}
function listenOnce(S0) {
  S0.opens++;
  S0.base = S0.heard;
  try { getRecog().start(); } catch (e) { S0.err = e.name || 'baslatilamadi'; finish(); }
}
function finish() {
  const S0 = sess;
  if (!S0 || S0.done) return;
  S0.done = true;
  clearTimeout(S0.silenceT); clearTimeout(S0.maxT);
  $('mic').classList.remove('rec');
  try { recog && recog.stop(); } catch (e) {}
  if (S0.heard) { showResult(addFromText(S0.heard)); reloadSoon(); return; }
  const err = S0.err;
  if (err === 'not-allowed' || err === 'service-not-allowed') {
    return typeInstead(standalone
      ? 'iPhone, ana ekran uygulamasında ses tanımaya izin vermedi (kod: ' + err + '). Safari sekmesinde dene. Şimdilik yazabilirsin:'
      : 'Mikrofon ya da konuşma tanıma izni yok (kod: ' + err + '). Ayarlar > Safari > Mikrofon: İzin ver; Ayarlar > Genel > Klavye > Dikte: Açık. Şimdilik yazabilirsin:');
  }
  $('live').textContent = 'Bir şey duyamadım (kod: ' + (err || 'sonuç yok') + ', ' + S0.opens + ' deneme). Tekrar bas.';
  $('added').innerHTML = '';
  $('sheetBtns').hidden = false; $('undo').hidden = true;
  reloadSoon();
}
// Sonuç penceresini koruyarak sayfayı yenile; bir sonraki dinleme temiz başlar.
function reloadSoon() {
  try {
    sessionStorage.setItem('kalori.after', JSON.stringify({
      view, date, lastBatch, live: $('live').textContent, added: $('added').innerHTML,
      undo: !$('undo').hidden, keep: !!$('added').querySelector('.no'), at: Date.now(),
    }));
  } catch (e) {}
  setTimeout(() => location.reload(), 400);
}
function restoreAfterReload() {
  let o = null;
  try { o = JSON.parse(sessionStorage.getItem('kalori.after') || 'null'); sessionStorage.removeItem('kalori.after'); } catch (e) {}
  if (!o || Date.now() - o.at > 60000) return;
  view = o.view || 'gun'; date = o.date || today(); lastBatch = o.lastBatch || null;
  show(view);
  $('live').textContent = o.live; $('added').innerHTML = o.added;
  $('undo').hidden = !o.undo || !lastBatch;
  $('sheetBtns').hidden = false; $('typeForm').hidden = true; $('sheet').hidden = false;
  if (!o.keep) hideT = setTimeout(closeSheet, 4000);
  sess = null;
}
// ---------- ses: telefonda çalışan model (Whisper) ----------
const MODELS = { base: { id: 'Xenova/whisper-base', mb: 80 }, small: { id: 'Xenova/whisper-small', mb: 250 } };
const voiceMode = () => S.profile.voice || 'base';
let worker = null, modelState = 'yok', dl = { loaded: 0, total: 0 }, runId = 0, pending = {};
const modelKey = () => 'kalori.model.' + voiceMode();
function getWorker() {
  if (worker) return worker;
  worker = new Worker('whisper-worker.js', { type: 'module' });
  worker.onmessage = e => {
    const m = e.data;
    if (m.type === 'progress') { dl = m; if (modelState === 'iniyor' && rc == null) progressText(); }
    if (m.type === 'ready') {
      const first = modelState === 'iniyor';
      modelState = 'hazir';
      try { localStorage.setItem(modelKey(), '1'); } catch (er) {}
      if (first && rc == null) { $('live').textContent = 'Ses modeli hazır. Konuşmak için mikrofona bas.'; $('sheetBtns').hidden = false; $('undo').hidden = true; }
      if (view === 'ayar') renderSet();
    }
    if (m.type === 'text' && pending[m.id]) { pending[m.id].res(m.text); delete pending[m.id]; }
    if (m.type === 'error') {
      if (pending[m.id]) { pending[m.id].rej(new Error(m.message)); delete pending[m.id]; }
      else { modelState = 'hata'; $('live').textContent = 'Ses modeli yüklenemedi: ' + m.message; $('sheetBtns').hidden = false; $('undo').hidden = true; $('sheet').hidden = false; }
    }
  };
  worker.onerror = e => { modelState = 'hata'; $('live').textContent = 'Ses modeli başlatılamadı: ' + (e.message || 'hata'); $('sheet').hidden = false; $('sheetBtns').hidden = false; };
  return worker;
}
function loadModel() {
  if (modelState === 'hazir' || modelState === 'iniyor' || modelState === 'yukleniyor') return;
  modelState = localStorage.getItem(modelKey()) ? 'yukleniyor' : 'iniyor';
  getWorker().postMessage({ type: 'load', model: MODELS[voiceMode()].id });
}
function progressText() {
  const mb = x => Math.round(x / 1048576);
  $('live').textContent = dl.total ? `Ses modeli indiriliyor: ${mb(dl.loaded)} / ${mb(dl.total)} MB (yalnızca ilk sefer)` : 'Ses modeli indiriliyor… (yalnızca ilk sefer)';
}
function transcribe(audio) {
  const id = ++runId;
  return new Promise((res, rej) => { pending[id] = { res, rej }; getWorker().postMessage({ type: 'run', id, model: MODELS[voiceMode()].id, audio }, [audio.buffer]); });
}

// Kayıt: konuşma bitince (1,5 sn sessizlik) kendiliğinden durur.
let rc = null;
async function startRecording() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } });
  const AC = window.AudioContext || window.webkitAudioContext;
  const ctx = new AC();
  await ctx.resume();
  const src = ctx.createMediaStreamSource(stream);
  const proc = ctx.createScriptProcessor(4096, 1, 1);
  const st = { stream, ctx, src, proc, chunks: [], speech: false, t0: performance.now(), lastLoud: 0, floor: [], done: null };
  st.done = new Promise(r => (st.resolve = r));
  proc.onaudioprocess = ev => {
    const d = ev.inputBuffer.getChannelData(0);
    st.chunks.push(new Float32Array(d));
    let sum = 0; for (let i = 0; i < d.length; i++) sum += d[i] * d[i];
    const rms = Math.sqrt(sum / d.length), now = performance.now();
    if (now - st.t0 < 500) { st.floor.push(rms); return; }
    const floor = st.floor.length ? st.floor.reduce((a, b) => a + b, 0) / st.floor.length : 0.005;
    if (rms > Math.max(0.015, floor * 3)) { st.speech = true; st.lastLoud = now; }
    if ((st.speech && now - st.lastLoud > 1500) || (!st.speech && now - st.t0 > 8000) || now - st.t0 > 25000) stopRecording();
  };
  src.connect(proc);
  proc.connect(ctx.destination);
  rc = st;
  return st;
}
function stopRecording() {
  const st = rc; if (!st || st.stopped) return;
  st.stopped = true; rc = null;
  try { st.proc.disconnect(); st.src.disconnect(); } catch (e) {}
  st.stream.getTracks().forEach(t => t.stop());
  const rate = st.ctx.sampleRate;
  st.ctx.close().catch(() => {});
  let len = 0; for (const c of st.chunks) len += c.length;
  const all = new Float32Array(len); let o = 0; for (const c of st.chunks) { all.set(c, o); o += c.length; }
  // 16 kHz'e indir
  const ratio = rate / 16000, out = new Float32Array(Math.floor(all.length / ratio));
  for (let i = 0; i < out.length; i++) { const x = i * ratio, j = Math.floor(x), f = x - j; out[i] = all[j] * (1 - f) + (all[j + 1] || 0) * f; }
  st.resolve({ audio: out, speech: st.speech });
}
const JUNK = /altyaz|abone ol|izlediğiniz için|teşekkürler\.?$|^\W*$/i;

async function micModel() {
  clearTimeout(hideT);
  if (rc) { stopRecording(); return; }
  if (busy) return;
  $('added').innerHTML = ''; $('typeForm').hidden = true; $('sheet').hidden = false; $('sheetBtns').hidden = true;
  if (!navigator.mediaDevices?.getUserMedia) return typeInstead('Bu tarayıcı mikrofona erişemiyor. Yazabilirsin:');
  if (modelState === 'yok' || modelState === 'hata') {
    if (!localStorage.getItem(modelKey())) {
      modelState = 'yok';
      loadModel();
      progressText();
      return; // indirme bitince "hazır" der
    }
    loadModel();
  }
  if (modelState === 'iniyor') { progressText(); return; }
  let st;
  try { st = await startRecording(); } catch (e) {
    return typeInstead('Mikrofon açılamadı (' + (e.name || e.message) + '). Ayarlar > Safari > Mikrofon izni ver. Şimdilik yazabilirsin:');
  }
  $('mic').classList.add('rec');
  $('live').textContent = 'Dinliyorum… Bitince sus ya da mikrofona bas.';
  const { audio, speech } = await st.done;
  $('mic').classList.remove('rec');
  if (!speech || audio.length < 8000) { $('live').textContent = 'Bir şey duyamadım. Tekrar bas.'; $('sheetBtns').hidden = false; $('undo').hidden = true; return; }
  busy = true;
  $('live').textContent = modelState === 'hazir' ? 'Anlıyorum…' : 'Ses modeli açılıyor, ardından anlıyorum…';
  try {
    const text = await transcribe(audio);
    busy = false;
    if (!text || JUNK.test(text)) { $('live').textContent = 'Anlaşılmadı. Tekrar dene.'; $('sheetBtns').hidden = false; $('undo').hidden = true; return; }
    const r = addFromText(text);
    showResult(r);
    $('live').textContent = '“' + text + '” · ' + $('live').textContent;
  } catch (e) {
    busy = false;
    $('live').textContent = 'Çözülemedi: ' + e.message; $('sheetBtns').hidden = false; $('undo').hidden = true;
  }
}
let busy = false;
function onMic() { voiceMode() === 'ios' ? startListening() : micModel(); }
// daha önce indirildiyse modeli arka planda hazırla
if (voiceMode() !== 'ios' && localStorage.getItem(modelKey())) setTimeout(loadModel, 500);

function typeInstead(msg) {
  $('live').textContent = msg;
  $('added').innerHTML = '';
  $('sheetBtns').hidden = true;
  $('typeForm').hidden = false;
  $('sheet').hidden = false;
  $('typeIn').focus();
}

// ---------- olaylar ----------
document.querySelectorAll('nav [data-v]').forEach(b => b.onclick = () => { closeSheet(); show(b.dataset.v); });
$('mic').onclick = onMic;
$('ok').onclick = closeSheet;
$('undo').onclick = () => {
  if (lastBatch) {
    const d = day(lastBatch.date);
    putDay(lastBatch.date, { ...d, items: d.items.filter(i => !lastBatch.ids.includes(i.id)), ex: d.ex.filter(e => !lastBatch.ids.includes(e.id)) });
    lastBatch = null; render();
  }
  closeSheet();
};
$('typeForm').onsubmit = e => { e.preventDefault(); const t = $('typeIn').value.trim(); if (t) { $('typeIn').value = ''; showResult(addFromText(t)); } };
$('prev').onclick = () => { date = addDays(date, -1); render(); };
$('next').onclick = () => { if (date < today()) { date = addDays(date, 1); render(); } };
$('list').onclick = e => {
  const a = e.target.closest('[data-del]'), b = e.target.closest('[data-dex]');
  const d = day(date);
  if (a) putDay(date, { ...d, items: d.items.filter(i => i.id !== a.dataset.del) });
  if (b) putDay(date, { ...d, ex: d.ex.filter(x => x.id !== b.dataset.dex) });
  if (a || b) render();
};
$('days').onclick = e => { const b = e.target.closest('[data-go]'); if (b) { date = b.dataset.go; show('gun'); } };
$('q').oninput = () => { openIdx = -1; renderSearch(); };
$('res').onclick = e => {
  const o = e.target.closest('[data-open]'), q = e.target.closest('[data-q]'), ad = e.target.closest('[data-add]');
  if (o) { openIdx = +o.dataset.open; openQty = 1; }
  if (q) openQty = Math.max(0.5, openQty + 0.5 * +q.dataset.q);
  if (ad) {
    const f = results[+ad.dataset.add], d = day(date);
    putDay(date, { ...d, items: [...d.items, { id: uid(), n: f.n, u: f.u, k: f.k, p: f.p || 0, q: openQty, t: Date.now() }] });
    openIdx = -1; $('q').value = '';
    show('gun'); return;
  }
  renderSearch();
};
$('newFoodBtn').onclick = () => { $('newFood').hidden = !$('newFood').hidden; $('exForm').hidden = true; if (!$('newFood').hidden) { $('nfN').value = $('q').value.trim(); $('nfN').focus(); } };
$('exBtn').onclick = () => { $('exForm').hidden = !$('exForm').hidden; $('newFood').hidden = true; };
$('newFood').onsubmit = e => {
  e.preventDefault();
  const id = 'c' + uid();
  S.foods[id] = { id, n: $('nfN').value.trim(), u: $('nfU').value.trim() || '1 porsiyon', k: num($('nfK').value), p: num($('nfP').value), g: null, a: [] };
  save();
  for (const i of ['nfN', 'nfU', 'nfK', 'nfP']) $(i).value = '';
  $('newFood').hidden = true; $('q').value = S.foods[id].n; renderSearch();
};
$('exT').innerHTML = EXERCISES.map(x => `<option value="${x.id}">${esc(x.n)}</option>`).join('');
$('exForm').onsubmit = e => {
  e.preventDefault();
  const x = exById($('exT').value), m = num($('exM').value);
  const kcal = num($('exK').value) || (x.met * S.profile.w * m / 60);
  if (!(kcal > 0)) return;
  const d = day(date);
  putDay(date, { ...d, ex: [...d.ex, { id: uid(), n: x.n, min: m, kcal: Math.round(kcal) }] });
  $('exM').value = ''; $('exK').value = ''; $('exForm').hidden = true;
  show('gun');
};
$('sTgt').onchange = () => { const v = num($('sTgt').value); if (v >= 800) { S.profile.tgt = Math.round(v); save(); } render(); };
$('sW').onchange = () => { const v = num($('sW').value); if (v > 30) { S.profile.w = v; save(); } };
$('sEx').onchange = () => { S.profile.exOn = $('sEx').checked; save(); };
$('sVoice').onchange = () => { S.profile.voice = $('sVoice').value; save(); if (worker) { worker.terminate(); worker = null; } modelState = 'yok'; renderSet(); };
$('cGo').onclick = () => {
  const c = { sex: $('cSex').value, age: num($('cAge').value), h: num($('cH').value), act: num($('cAct').value), goal: num($('cGoal').value) };
  if (!c.age || !c.h) { $('cOut').textContent = 'Yaş ve boy gir.'; return; }
  const bmr = 10 * S.profile.w + 6.25 * c.h - 5 * c.age + (c.sex === 'f' ? -161 : 5);
  const tgt = Math.max(c.sex === 'f' ? 1200 : 1500, Math.round((bmr * c.act + c.goal) / 10) * 10);
  S.profile = { ...S.profile, calc: c, tgt }; save();
  $('cOut').textContent = `Günlük harcama ≈ ${fmt(bmr * c.act)} kcal. Hedef ${fmt(tgt)} kcal yapıldı.`;
  render();
};
$('mine').onclick = e => { const b = e.target.closest('[data-dfood]'); if (b) { delete S.foods[b.dataset.dfood]; save(); render(); } };
$('bak').onclick = () => {
  const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = `kalori-yedek-${today()}.json`;
  document.body.appendChild(a); a.click(); a.remove();
};
$('imp').onchange = async () => {
  const f = $('imp').files[0]; if (!f) return;
  try {
    const o = JSON.parse(await f.text());
    if (!o.days) throw 0;
    S = { ...S, ...o, profile: { ...S.profile, ...o.profile } }; save(); render();
    alert('Yedek yüklendi.');
  } catch (e) { alert('Bu dosya okunamadı.'); }
  $('imp').value = '';
};

// gece yarısı geçince bugüne geç; uygulamaya dönünce yenile
let lastToday = today();
const tick = () => { const t = today(); if (t !== lastToday) { if (date === lastToday) date = t; lastToday = t; } render(); };
setInterval(tick, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
render();
restoreAfterReload();
