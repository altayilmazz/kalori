// Konuşma / serbest metin çözümleyici.
// "bugün kahvaltıda bir adet simit, 3 dilim hindi füme yedim, 30 dakika yürüdüm"
// gibi bir cümleyi yemek ve spor kalemlerine ayırır. İnternet ya da yapay zeka kullanmaz.

export const norm = s =>
  String(s || '')
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşüâîû]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' })[c]);

const NUMW = {
  sifir: 0, bir: 1, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, yedi: 7, sekiz: 8, dokuz: 9,
  on: 10, yirmi: 20, otuz: 30, kirk: 40, elli: 50, altmis: 60, yetmis: 70, seksen: 80, doksan: 90,
};
const FRAC = { yarim: 0.5, ceyrek: 0.25 };

// birimler: [yazılışlar, gösterim, tür]. İki kelimelik birimler "ilk ikinci" biçiminde.
const UNITS = [
  [['su bardak', 'su bardagi'], 'su bardağı'],
  [['cay bardak', 'cay bardagi'], 'çay bardağı'],
  [['yemek kasik', 'yemek kasigi'], 'yemek kaşığı'],
  [['tatli kasik', 'tatli kasigi'], 'tatlı kaşığı'],
  [['cay kasik', 'cay kasigi'], 'çay kaşığı'],
  [['kahve fincan', 'kahve fincani'], 'fincan'],
  [['adet'], 'adet'], [['tane'], 'adet'], [['dilim'], 'dilim'], [['porsiyon'], 'porsiyon'],
  [['kase', 'kase'], 'kase'], [['tabak'], 'tabak'], [['bardak'], 'bardak'], [['fincan'], 'fincan'],
  [['kupa'], 'kupa'], [['avuc'], 'avuç'], [['kutu'], 'kutu'], [['sise'], 'şişe'], [['paket'], 'paket'],
  [['top'], 'top'], [['kare'], 'kare'], [['parca'], 'parça'], [['kepce'], 'kepçe'], [['kasik'], 'kaşık'],
  [['kadeh'], 'kadeh'], [['olcek'], 'ölçek'], [['bar'], 'bar'], [['kup'], 'küp'], [['tek'], 'tek'],
  [['gram', 'gr', 'g'], 'g', 'g'], [['kilo', 'kg'], 'kg', 'kg'], [['ml', 'mililitre'], 'ml', 'ml'],
  [['litre', 'lt'], 'litre', 'l'],
  [['dakika', 'dk', 'dakka', 'dak'], 'dakika', 'min'], [['saat', 'sa'], 'saat', 'hour'],
  [['kalori', 'kcal', 'kkal'], 'kcal', 'kcal'],
];

const VERBS = ['yedim', 'ictim', 'yedik', 'ictik', 'yemistim', 'icmistim', 'yiyorum', 'iciyorum', 'aldim', 'atistirdim', 'tukettim'];
const STOP = new Set([
  'bugun', 'dun', 'ben', 'da', 'de', 've', 'ile', 'sonra', 'ayrica', 'olarak', 'kadar', 'falan', 'filan', 'gibi',
  'yaklasik', 'civari', 'civarinda', 'biraz', 'bi', 'bide', 'artı', 'arti', 'bunun', 'yaninda', 'ustune', 'uzerine',
  'icinde', 'en', 'az', 'cok', 'sadece', 'bir', 'tane', 'yemeginde', 'yemegi', 'yemekte', 'yemek', 'ogunde', 'ogun',
  'evvelsi', 'onceki', 'gun', 'sabah', 'olan', 'yine', 'tekrar', 'hem', 'bu', 'o', 'ki', 'mi', 'icin',
]);
const SEPS = new Set([',', '.', ';', '!', '?', 've', 'sonra', 'arti', 'ayrica', 'ardindan']);

const MEAL_WORDS = [
  [/^kahvalti/, 'kah'], [/^sabah/, 'kah'],
  [/^ogle/, 'ogl'], [/^oglen/, 'ogl'],
  [/^aksam/, 'aks'], [/^gece/, 'ara'],
  [/^atistirma/, 'ara'],
];

const EX_WORDS = [
  [/^kosu ?band|^bantta|^treadmill/, 'bant'],
  [/^tempolu|^hizli yuru/, 'tempolu'],
  [/^doga yuru|^trekking|^yuruyuse? ?cik/, 'doga'],
  [/^yuru/, 'yuruyus'],
  [/^kos/, 'kosu'],
  [/^kondisyon|^sabit bisiklet/, 'kondisyon'],
  [/^bisiklet/, 'bisiklet'],
  [/^yuzdu|^yuzme|^yuzer/, 'yuzme'],
  [/^fitness|^agirlik|^spor salon|^salona|^salonda|^antrenman|^idman/, 'agirlik'],
  [/^hiit|^interval/, 'hiit'],
  [/^eliptik/, 'eliptik'],
  [/^kurek/, 'kurek'],
  [/^ip atla/, 'ip'],
  [/^merdiven/, 'merdiven'],
  [/^futbol|^mac yap|^halisaha/, 'futbol'],
  [/^basketbol|^basket/, 'basketbol'],
  [/^tenis/, 'tenis'],
  [/^pilates/, 'pilates'],
  [/^yoga/, 'yoga'],
  [/^dans/, 'dans'],
  [/^temizlik|^ev isi/, 'evisi'],
  [/^spor yap|^egzersiz/, 'agirlik'],
  [/^yaktim|^yakti/, 'diger'],
];

// Türkçe ekleri hesaba katan gevşek kelime eşleşmesi ("simidi" ~ "simit", "köfteyi" ~ "köfte").
const SOFT = { k: 'g', g: 'k', t: 'd', d: 't', p: 'b', b: 'p' };
export function tokMatch(a, b) {
  if (a === b) return 1;
  const n = Math.min(a.length, b.length);
  if (n < 3) return 0;
  let c = 0;
  while (c < n && a[c] === b[c]) c++;
  if (Math.abs(a.length - b.length) > 4) return 0;
  if (c === n) return 0.85; // biri diğerinin başı: "köfteyi" ~ "köfte"
  // son harf yumuşaması: simit/simidi, bardak/bardağı, ekmek/ekmeği
  if (c === n - 1 && n >= 4 && SOFT[a[c]] === b[c]) return 0.8;
  return 0;
}

function tokenize(text) {
  return String(text)
    .replace(/(\d)([a-zA-ZçğıöşüÇĞİÖŞÜ])/g, '$1 $2') // 80gr -> 80 gr
    .replace(/([,.;!?])(?!\d)/g, ' $1 ')
    .split(/\s+/)
    .filter(Boolean)
    .map(raw => ({ raw, n: norm(raw).replace(/['’]/g, '') }));
}

// i konumundan başlayan sayı ifadesini okur: {v, len} ya da null
function readNumber(toks, i) {
  const t = toks[i];
  if (!t) return null;
  if (/^\d+([.,]\d+)?$/.test(t.n)) {
    let v = parseFloat(t.n.replace(',', '.'));
    let len = 1;
    if (toks[i + 1] && toks[i + 1].n === 'bucuk') { v += 0.5; len++; }
    return { v, len };
  }
  if (t.n in FRAC) return { v: FRAC[t.n], len: 1 };
  let v = 0, cur = 0, len = 0, any = false;
  for (let j = i; j < toks.length; j++) {
    const w = toks[j].n;
    if (w in NUMW) { cur += NUMW[w]; any = true; len++; continue; }
    if (w === 'yuz') { cur = (cur || 1) * 100; any = true; len++; continue; }
    if (w === 'bin') { v += (cur || 1) * 1000; cur = 0; any = true; len++; continue; }
    if (w === 'bucuk' && any) { cur += 0.5; len++; continue; }
    break;
  }
  if (!any) return null;
  return { v: v + cur, len };
}

function readUnit(toks, i) {
  const a = toks[i] && toks[i].n, b = toks[i + 1] && toks[i + 1].n;
  if (!a) return null;
  const like = (w, f) => w === f || (f.length >= 4 && tokMatch(w, f) >= 0.8);
  for (const [forms, label, kind] of UNITS) {
    for (const f of forms) {
      const parts = f.split(' ');
      if (parts.length === 2) {
        if (a === parts[0] && b && like(b, parts[1])) return { label, kind: kind || 'count', len: 2 };
      } else if (like(a, f)) return { label, kind: kind || 'count', len: 1 };
    }
  }
  return null;
}

const mealOf = w => { for (const [re, m] of MEAL_WORDS) if (re.test(w)) return m; return null; };
function exerciseOf(words) {
  let found = null;
  for (let i = 0; i < words.length; i++) {
    const tail = words.slice(i).join(' ');
    for (const [re, id] of EX_WORDS) if (re.test(tail)) { if (id !== 'diger') return id; found = found || id; }
  }
  return found;
}

// Ana çözümleyici: metni parçalara ayırır.
export function splitText(text, defaultMeal) {
  const toks = tokenize(text);
  let dayOffset = 0;
  const all = toks.map(t => t.n).join(' ');
  if (/\b(evvelsi gun|onceki gun)\b/.test(all)) dayOffset = -2;
  else if (/\bdun\b/.test(all)) dayOffset = -1;

  const segs = [];
  let cur = null, curMeal = null;
  const newSeg = () => ({ qty: null, unit: null, grams: null, ml: null, minutes: null, kcal: null, words: [], raw: [], meal: curMeal, explicitMeal: !!curMeal, closed: false });
  const close = () => { if (cur) { cur.closed = true; segs.push(cur); cur = null; } };
  const lastFood = () => (cur && cur.words.length ? cur : [...segs].reverse().find(s => s.words.length || s.minutes));

  for (let i = 0; i < toks.length; ) {
    const t = toks[i];
    if (SEPS.has(t.n) || SEPS.has(t.raw)) {
      // "ve" iki sayıyı ayırıyorsa ("bir ve iki") önemsiz; yeme listesi için ayırıcıdır
      if (cur && (cur.words.length || cur.minutes)) close();
      i++; continue;
    }
    if (VERBS.includes(t.n)) { if (cur && (cur.words.length || cur.minutes || cur.kcal)) close(); i++; continue; }
    let m = mealOf(t.n), mlen = 1;
    if (!m && t.n === 'ara' && toks[i + 1] && /^ogun/.test(toks[i + 1].n)) { m = 'ara'; mlen = 2; }
    if (m) {
      const lf = lastFood();
      if (lf && lf.words.length && !lf.explicitMeal && (!cur || cur === lf || !cur.words.length)) { lf.meal = m; lf.explicitMeal = true; }
      else { curMeal = m; if (cur && !cur.words.length) { cur.meal = m; cur.explicitMeal = true; } }
      curMeal = m;
      i += mlen; continue;
    }
    const num = readNumber(toks, i);
    if (num) {
      const u = readUnit(toks, i + num.len);
      const kind = u ? u.kind : 'count';
      // sayı yeni bir kalem başlatır; ancak kalemde henüz yemek adı yoksa ölçü bilgisi olarak eklenir
      if (cur && cur.words.length) close();
      if (!cur) cur = newSeg();
      const rawTxt = toks.slice(i, i + num.len + (u ? u.len : 0)).map(x => x.raw).join(' ');
      cur.raw.push(rawTxt);
      if (kind === 'g') cur.grams = num.v;
      else if (kind === 'kg') cur.grams = num.v * 1000;
      else if (kind === 'ml') cur.ml = num.v;
      else if (kind === 'l') cur.ml = num.v * 1000;
      else if (kind === 'min') cur.minutes = (cur.minutes || 0) + num.v;
      else if (kind === 'hour') cur.minutes = (cur.minutes || 0) + num.v * 60;
      else if (kind === 'kcal') cur.kcal = num.v;
      else { cur.qty = num.v; cur.unit = u ? u.label : cur.unit; } // "bir de 2 elma": son sayı geçerli
      i += num.len + (u ? u.len : 0);
      continue;
    }
    // "yarım saat" gibi sayısız birim ya da tek başına birim ("dilim hindi")
    const u = readUnit(toks, i);
    if (u && (u.kind !== 'count' || !cur || !cur.words.length)) {
      if (!cur) cur = newSeg();
      if (u.kind === 'hour') cur.minutes = (cur.minutes || 0) + 60;
      else if (u.kind === 'count' && !cur.unit) cur.unit = u.label;
      cur.raw.push(toks.slice(i, i + u.len).map(x => x.raw).join(' '));
      i += u.len; continue;
    }
    if (STOP.has(t.n)) { i++; continue; }
    if (!cur) cur = newSeg();
    cur.words.push(t.n);
    cur.raw.push(t.raw);
    i++;
  }
  close();

  // süre/kalori bilgisi tek başına kaldıysa önceki spora bağla ("yürüdüm 30 dakika")
  const out = [];
  for (const s of segs) {
    const prev = out[out.length - 1];
    if (!s.words.length && (s.minutes || s.kcal) && prev && prev.words.length && exerciseOf(prev.words) && !prev.minutes && !prev.kcal) {
      prev.minutes = s.minutes; prev.kcal = s.kcal; prev.raw.push(...s.raw); continue;
    }
    if (!s.words.length && s.qty != null && prev && prev.words.length && prev.qty == null && !prev.grams) {
      prev.qty = s.qty; prev.unit = s.unit || prev.unit; prev.raw.push(...s.raw); continue; // "kaşar peyniri 2 dilim"
    }
    if (!s.words.length && s.grams && prev && prev.words.length && !prev.grams) { prev.grams = s.grams; prev.raw.push(...s.raw); continue; }
    if (!s.words.length && !s.minutes && !s.kcal) continue;
    // "30 dakika" sonra "yürüdüm" aynı parçada olur; sporsuz süre: sonraki parçaya devret
    out.push(s);
  }
  // sonda kalan süre-only parçalar: bir önceki/ sonraki spora ekle
  const res = [];
  for (let k = 0; k < out.length; k++) {
    const s = out[k];
    if (!s.words.length && s.minutes && out[k + 1] && exerciseOf(out[k + 1].words) && !out[k + 1].minutes) { out[k + 1].minutes = s.minutes; out[k + 1].raw.unshift(...s.raw); continue; }
    res.push(s);
  }
  return {
    dayOffset,
    segments: res.map(s => ({ ...s, meal: s.meal || defaultMeal, ex: exerciseOf(s.words), text: s.raw.join(' ') })),
  };
}

// ----- yemek eşleme -----
const STRIP_FOOD = new Set(['konserve', 'konservesi']); // bilgi taşır ama tek başına yemek değil
function nameTokens(s) {
  const n = norm(s);
  const core = n.replace(/\([^)]*\)/g, ' ').split(/[^a-z0-9]+/).filter(Boolean);
  const extra = (n.match(/\(([^)]*)\)/g) || []).join(' ').split(/[^a-z0-9]+/).filter(Boolean);
  return { core, extra };
}

function scoreName(q, name) {
  const { core, extra } = nameTokens(name);
  let matched = 0, coreHit = 0;
  const usedCore = new Set();
  for (const w of q) {
    let best = 0, bj = -1;
    core.forEach((c, j) => { const s = tokMatch(w, c); if (s > best && !usedCore.has(j)) { best = s; bj = j; } });
    if (best) { matched += best; coreHit++; usedCore.add(bj); continue; }
    let be = 0;
    extra.forEach(c => { be = Math.max(be, tokMatch(w, c)); });
    matched += be * 0.6;
  }
  if (!coreHit) return -1;
  const unmatchedCore = core.length - usedCore.size;
  const unmatchedQ = q.length - coreHit;
  return matched - 0.35 * unmatchedCore - 0.25 * unmatchedQ;
}

// foods: [{id,n,u,k,p,g,a}], learned: {normText: foodId}
export function matchFood(words, unitLabel, foods, learned = {}) {
  const q = words.filter(w => !STOP.has(w));
  if (!q.length) return { best: null, alts: [] };
  const key = q.join(' ');
  if (learned[key]) {
    const f = foods.find(x => x.id === learned[key]);
    if (f) return { best: f, score: 9, alts: rank(q, unitLabel, foods).filter(x => x.f.id !== f.id).slice(0, 4).map(x => x.f) };
  }
  const r = rank(q, unitLabel, foods);
  const top = r[0];
  const ok = top && top.s >= 0.7 && top.s >= q.length * 0.45;
  return { best: ok ? top.f : null, score: top ? top.s : 0, alts: r.slice(ok ? 1 : 0, 5).filter(x => x.s > 0.3).map(x => x.f) };
}

function rank(q, unitLabel, foods) {
  const un = unitLabel ? norm(unitLabel) : null;
  const res = [];
  // aynı adlı kayıtlar (ör. pilav: porsiyon / yemek kaşığı) arama adlarını paylaşır
  const byName = {};
  for (const f of foods) if (f.a && f.a.length) (byName[f.n] ||= []).push(...f.a);
  for (const f of foods) {
    let s = scoreName(q, f.n);
    for (const a of byName[f.n] || []) s = Math.max(s, scoreName(q, a) - 0.02);
    if (s < 0) continue;
    if (f.mine) s += 0.05;
    if (un) {
      const fu = norm(f.u);
      if (fu.includes(un)) s += 0.3;
    } else if (/adet/.test(norm(f.u))) s += 0.05;
    res.push({ f, s });
  }
  // aynı ada sahip birden çok birim varsa birim uyumuna göre sırala
  return res.sort((a, b) => b.s - a.s);
}

// Söylenen ölçünün yaklaşık gramı (yemeğin kendi birimi farklıysa çevirmek için)
const GEN_G = { 'avuç': 30, 'kase': 200, 'tabak': 300, 'su bardağı': 200, 'bardak': 200, 'çay bardağı': 100, 'yemek kaşığı': 15, 'tatlı kaşığı': 7, 'çay kaşığı': 4, 'kaşık': 15, 'kepçe': 100, 'fincan': 70, 'kupa': 250 };
// Bir parça + eşleşen yemek -> kaç birim?
export function qtyFor(seg, food) {
  if (!food) return seg.qty || 1;
  if (seg.grams && food.g) return round2(seg.grams / food.g);
  if (seg.ml && food.g) return round2(seg.ml / food.g);
  if (seg.unit && food.g && GEN_G[seg.unit] && !norm(food.u).includes(norm(seg.unit))) return round2((seg.qty || 1) * GEN_G[seg.unit] / food.g);
  return seg.qty || 1;
}
const round2 = x => Math.round(x * 100) / 100;

export function cap(s) {
  const t = String(s || '').trim();
  return t ? t[0].toLocaleUpperCase('tr') + t.slice(1) : t;
}

// Bir yemek parçasını kalemlere çevirir. Virgülsüz söylenen iki yemeği ("kuru fasulye pilav") ayırmayı dener.
export function resolveSegment(seg, foods, learned) {
  const whole = matchFood(seg.words, seg.unit, foods, learned);
  const items = [];
  const qWords = seg.words.filter(w => !STOP.has(w));
  if (qWords.length >= 2 && whole.score < 9) {
    let bestSplit = null;
    for (let k = 1; k < qWords.length; k++) {
      // "sucuklu pide", "peynirli gözleme": -lı/-li/-lu/-lü sıfatı sonraki kelimeye bağlıdır, bölme
      if (/(li|lu)$/.test(qWords[k - 1]) && qWords[k - 1].length > 4) continue;
      const L = matchFood(qWords.slice(0, k), seg.unit, foods, learned);
      const R = matchFood(qWords.slice(k), null, foods, learned);
      if (!L.best || !R.best || L.best.id === R.best.id) continue;
      const sc = L.score + R.score;
      if (sc > (whole.best ? whole.score : 0) + 0.6 && (!bestSplit || sc > bestSplit.sc)) bestSplit = { k, L, R, sc };
    }
    if (bestSplit) {
      const { k, L, R } = bestSplit;
      items.push(mk(seg, qWords.slice(0, k), L, true));
      items.push(mk({ ...seg, qty: null, unit: null, grams: null, ml: null }, qWords.slice(k), R, false));
      return items;
    }
  }
  return [mk(seg, qWords, whole, true)];
}
function mk(seg, words, m, first) {
  const name = words.join(' ');
  return {
    words, key: name, food: m.best, alts: m.alts, q: qtyFor(seg, m.best),
    spoken: first ? seg.text : name,
    qty: seg.qty, unit: seg.unit, grams: seg.grams, ml: seg.ml, meal: seg.meal,
  };
}
