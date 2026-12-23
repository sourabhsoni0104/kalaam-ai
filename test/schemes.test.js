const test = require('node:test');
const assert = require('node:assert/strict');
const { QUESTIONS, SCHEMES, evaluate, documents } = require('../schemes.js');
const of = (answers) => Object.fromEntries(evaluate(answers).map((r) => [r.scheme.id, r.s]));

test('with no answers nothing is promised or refused', () => {
  assert.ok(evaluate({}).every((r) => r.s === 'check'));
});
test('a landowning farmer who pays no tax', () => {
  const r = of({ age: 35, area: 'rural', work: 'farm', land: 'own', tax: 'n', bank: 'y' });
  assert.deepEqual([r.kisan, r.fasal, r.gramg, r.suraksha, r.jyoti, r.jandhan], ['yes', 'yes', 'yes', 'yes', 'yes', 'no']);
});
test('tax payers and tenants do not get PM Kisan, but tenants may insure crops', () => {
  assert.equal(of({ land: 'own', tax: 'y' }).kisan, 'no');
  const r = of({ land: 'rent', tax: 'n' });
  assert.deepEqual([r.kisan, r.fasal], ['no', 'check']);
});
test('health cover from 70 ignores income', () => {
  assert.equal(of({ age: 70, income: 'd' }).ayushman, 'yes');
  assert.equal(of({ age: 69, income: 'a' }).ayushman, 'check');
});
test('age limits are inclusive', () => {
  const at = (age) => of({ age, bank: 'y', work: 'labour', tax: 'n' });
  assert.deepEqual([at(18).suraksha, at(70).suraksha, at(71).suraksha], ['yes', 'yes', 'no']);
  assert.deepEqual([at(50).jyoti, at(51).jyoti], ['yes', 'no']);
  assert.deepEqual([at(40).shram, at(41).shram], ['check', 'no']);
});
test('housing: owners are out, towns have an income limit, villages use a list', () => {
  assert.equal(of({ house: 'y' }).awas, 'no');
  assert.equal(of({ house: 'n', area: 'urban', income: 'c' }).awas, 'yes');
  assert.equal(of({ house: 'n', area: 'urban', income: 'd' }).awas, 'no');
  assert.equal(of({ house: 'n', area: 'rural', income: 'a' }).awas, 'check');
});
test('every text has both languages and every link is https', () => {
  for (const s of SCHEMES) {
    for (const t of [s.name, s.gives, ...s.docs]) assert.equal(t.filter(Boolean).length, 2, s.id);
    assert.match(s.url, /^https:/);
  }
  for (const q of QUESTIONS) for (const t of [q.q, ...Object.values(q.opts || {})]) assert.equal(t.length, 2, q.id);
});
test('every combination of answers gives a reason in both languages', () => {
  const pick = (seed, list) => list[seed % list.length];
  for (let i = 0; i < 20000; i++) {
    let seed = (i * 2654435761) >>> 0;
    const a = {};
    for (const q of QUESTIONS) {
      const v = q.opts ? pick(seed, [...Object.keys(q.opts), undefined]) : pick(seed, [5, 18, 40, 50, 70, 90, undefined]);
      if (v !== undefined) a[q.id] = v;
      seed = (seed * 1103515245 + 12345) >>> 0; seed ^= seed >>> 13;
    }
    for (const r of evaluate(a)) assert.ok(r.why[0] && r.why[1] && r.s in { yes: 1, no: 1, check: 1 });
  }
});
test('documents are counted once per likely scheme', () => {
  const docs = documents(evaluate({ age: 30, bank: 'y' }));
  assert.deepEqual(docs.map((d) => [d.doc[0], d.n]), [['Aadhaar', 2], ['Bank passbook', 2]]);
});
