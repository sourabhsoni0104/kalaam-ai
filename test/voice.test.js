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
  // Speech arrives without commas, so "hai" has to end a fact.
  ['bank khata hai gas nahi hai', { bank: 'y', gas: 'n' }],
  ['बैंक खाता है गैस नहीं है', { bank: 'y', gas: 'n' }],
  ['gas hai nahi', { gas: 'n' }],
  // How long someone has done something is not their age.
  ['5 saal se kheti kar raha hoon, umar 35 saal hai', { work: 'farm', age: 35 }],
  ['5 साल से खेती कर रहा हूँ, उम्र 35 साल है', { work: 'farm', age: 35 }],
  ['I have been farming for 10 years, I am 42 years old', { work: 'farm', age: 42 }],
  ['meri umar 28 hai', { age: 28 }], ['मेरी उम्र 28 है', { age: 28 }], ['my age is 28', { age: 28 }], ['I am 28', { age: 28 }],
  ['I am 1 of 5 brothers', {}],
  ['meri do beti hain 12 aur 6 saal ki', { girl: 'y' }],
  ['meri beti hai aur main 35 saal ka hoon', { age: 35 }],
  // A government school is not a government job.
  ['main sarkari school mein padhta hoon', { work: 'student' }],
  ['मैं सरकारी स्कूल में पढ़ती हूँ', { work: 'student' }],
  ['main sarkari naukri karta hoon', { work: 'govt' }],
  ['I am a teacher in a government school', { work: 'govt' }], ['I am a school teacher', {}],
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
