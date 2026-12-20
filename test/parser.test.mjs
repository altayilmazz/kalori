// Çözümleyici testleri: npm test
import assert from 'node:assert/strict';
import { splitText, resolveSegment } from '../parser.js';
import { FOODS } from '../foods.js';

function run(text) {
  const { dayOffset, segments } = splitText(text, 'ogl');
  const out = [];
  for (const s of segments) {
    if (s.ex) out.push({ ex: s.ex, min: s.minutes, kcal: s.kcal, meal: s.meal });
    else for (const it of resolveSegment(s, FOODS, {})) out.push({ n: it.food && it.food.n, q: it.q, meal: s.meal });
  }
  return { dayOffset, out };
}
const cases = [
  ['bugün bir adet simit yedim, 3 dilim hindi füme yedim, 1 adet 80 gram hindi fileto konserve yedim',
    [['Simit', 1], ['Hindi füme', 3], ['Hindi fileto konserve', 0.8]]],
  ['Bugün bir adet simit yedim 3 dilim hindi füme yedim 1 adet 80 gram hindi fileto konserve yedim',
    [['Simit', 1], ['Hindi füme', 3], ['Hindi fileto konserve', 0.8]]],
  ['kahvaltıda 2 yumurta, 2 dilim beyaz peynir ve bir çay', [['Yumurta (haşlanmış)', 2, 'kah'], ['Beyaz peynir', 2, 'kah'], ['Çay', 1, 'kah']]],
  ['öğlen mercimek çorbası ve yarım porsiyon pilav yedim', [['Mercimek çorbası', 1, 'ogl'], ['Pirinç pilavı', 0.5, 'ogl']]],
  ['bir buçuk porsiyon kuru fasulye pilav ve ayran', [['Kuru fasulye', 1.5], ['Pirinç pilavı', 1], ['Ayran', 1]]],
  ['2 dilim sucuklu pide ve peynirli gözleme', [['Sucuklu pide', 2], ['Gözleme (peynirli)', 1]]],
  ['3 tane falafel ve bir latte', [['Falafel', 3], ['Latte', 1]]],
  ['bir avuç fındık', [['Fındık', 21.43]]],
  ['bir paket cips ve iki bira', [['Cips', 1], ['Bira', 2]]],
  ['100 gram sucuk', [['Sucuk', 10]]],
  ['tavuk dürüm ve ayran', [['Tavuk döner dürüm', 1], ['Ayran', 1]]],
  ['yarım porsiyon iskender', [['İskender', 0.5]]],
  ['bir tabak mercimek çorbası', [['Mercimek çorbası', 1.2]]],
  ['türk kahvesi', [['Türk kahvesi', 1]]],
  ['iki dilim karpuz', [['Karpuz', 2]]],
  ['sezar salata', [['Sezar salata', 1]]],
  ['3 yemek kaşığı pilav', [['Pirinç pilavı', 3]]],
  ['2 dilim hindi füme', [['Hindi füme', 2]]],
  ['kaşar peyniri 2 dilim', [['Kaşar peyniri', 2]]],
  ['iki dilim pizza ve bir kutu kola', [['Pizza', 2], ['Kola', 1]]],
  ['200 gram tavuk göğsü', [['Tavuk göğsü (ızgara)', 2]]],
  ['10 badem ve bir muz yedim ara öğünde', [['Badem', 10], ['Muz', 1, 'ara']]],
];
let fail = 0;
for (const [text, exp] of cases) {
  const { out } = run(text);
  try {
    assert.equal(out.length, exp.length, 'kalem sayısı');
    exp.forEach(([n, q, meal], i) => { assert.equal(out[i].n, n); assert.equal(out[i].q, q); if (meal) assert.equal(out[i].meal, meal); });
    console.log('✓', text);
  } catch (e) { fail++; console.log('✗', text, '\n   ', e.message, JSON.stringify(out)); }
}
const ex = run('yarım saat koştum ve 45 dakika fitness yaptım').out;
try { assert.deepEqual(ex.map(x => [x.ex, x.min]), [['kosu', 30], ['agirlik', 45]]); console.log('✓ spor'); } catch (e) { fail++; console.log('✗ spor', JSON.stringify(ex)); }
assert.equal(run('dün akşam iki dilim pizza').dayOffset, -1);
console.log(fail ? `${fail} test başarısız` : 'Tüm testler geçti');
process.exit(fail ? 1 : 0);
