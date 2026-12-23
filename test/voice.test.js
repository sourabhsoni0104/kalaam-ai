const test = require('node:test');
const assert = require('node:assert/strict');
const { understand, command } = require('../voice.js');

const CASES = [
  ['Main 35 saal ka kisan hoon, 2 acre zameen, gaon mein rehta hoon, bank account hai', { age: 35, work: 'farm', land: 'own', area: 'rural', bank: 'y' }],
  ['मैं पैंतीस साल की महिला हूँ, गाँव में रहती हूँ, गैस नहीं है', { age: 35, gender: 'f', area: 'rural', gas: 'n' }],
  ['मेरी उम्र ४२ साल है और मैं मज़दूरी करता हूँ', { age: 42, work: 'labour' }],
  ['I am a 28 year old woman, I live in a city and I run a shop', { age: 28, gender: 'f', area: 'urban', work: 'business' }],
  ['no land, have a bank account, no gas', { land: 'none', bank: 'y', gas: 'n' }],
  ['8 saal ki beti hai, meri umar 30 saal hai', { girl: 'y', age: 30 }],
  ['मेरी 12 साल की बेटी है', { girl: 'n' }],
  ['kamai 8000 mahina', { income: 'a' }],
  ['family income 2.5 lakh', { income: 'b' }],
  ['हमारी सालाना आय 5 लाख है', { income: 'c' }],
  ['batai par kheti karta hoon, 3 bigha batai ki zameen', { work: 'farm', land: 'rent' }],
  ['kaccha makan hai, hum income tax nahi dete', { house: 'n', tax: 'n' }],
  ['पक्का मकान नहीं है। आयकर नहीं देते।', { house: 'n', tax: 'n' }],
  ['I am a student from SC category', { work: 'student', group: 'sc' }],
  ['good morning', {}], ['', {}],
];
for (const [said, expected] of CASES) test(`"${said}"`, () => assert.deepEqual(understand(said), expected));

test('short replies count only for the question that was asked', () => {
  assert.deepEqual(understand('35', 'age'), { age: 35 });
  assert.deepEqual(understand('पैंतीस', 'age'), { age: 35 });
  assert.deepEqual(understand('haan', 'bank'), { bank: 'y' });
  assert.deepEqual(understand('नहीं', 'gas'), { gas: 'n' });
  assert.deepEqual(understand('nahi hai', 'land'), { land: 'none' });
  assert.deepEqual(understand('1 lakh 50', 'income'), { income: 'a' });
  assert.deepEqual(understand('haan'), {});
  assert.deepEqual(understand('35'), {});
});
test('commands', () => {
  assert.equal(command('Skip'), 'skip'); assert.equal(command('पता नहीं'), 'skip');
  assert.equal(command('बंद करो'), 'stop'); assert.equal(command('nahi'), undefined);
});
test('both scripts load together in one page', () => {
  const { readFileSync } = require('node:fs');
  const read = (f) => readFileSync(`${__dirname}/../${f}`, 'utf8');
  require('node:vm').runInNewContext(`${read('schemes.js')}\n${read('voice.js')}\nunderstand('35 saal'); evaluate({});`);
});
