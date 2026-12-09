import test from 'node:test';
import assert from 'node:assert/strict';
import { meanAyanamsa, sidereal, ascendant, sunTimes, zonedToUtc, zonedParts, norm, signOf } from '../js/astro.js';
import { panchang, dashas, gunaMilan, karanaName } from '../js/vedic.js';
import { bsToAd, adToBs } from '../js/bs.js';
import { chart } from '../js/astro.js';
import { readAreas, AREAS } from '../js/lifeareas.js';

const KTM = { lat: 27.7172, lon: 85.324, tz: 'Asia/Kathmandu' };
const hm = t => { const p = zonedParts(t, KTM.tz); return p.h * 60 + p.min; };
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} ±${tol}`);

test('Lahiri ayanamsa at J2000', () => near(meanAyanamsa(new Date('2000-01-01T12:00:00Z')), 23.857, 0.01, 'ayanamsa'));
test('Nepal offset history', () => {
  assert.equal(zonedToUtc(1980, 1, 1, 12, 0, KTM.tz).toISOString(), '1980-01-01T06:30:00.000Z');
  assert.equal(zonedToUtc(2000, 1, 1, 12, 0, KTM.tz).toISOString(), '2000-01-01T06:15:00.000Z');
});
test('Ascendant matches the Sun at sunrise', () => {
  for (const m of [1, 4, 7, 10]) {
    const { rise } = sunTimes(2025, m, 15, KTM.lat, KTM.lon, KTM.tz);
    const diff = norm(ascendant(rise, KTM.lat, KTM.lon) - sidereal('Sun', rise) + 180) - 180;
    near(diff, 0, 1.5, 'asc - sun, month ' + m);
  }
});
test('Makar Sankranti 2026 falls on 14/15 January', () => {
  assert.equal(signOf(sidereal('Sun', new Date('2026-01-14T00:00:00Z'))), 8);
  assert.equal(signOf(sidereal('Sun', new Date('2026-01-15T00:00:00Z'))), 9);
});
// Reference: vedicmarga.com panchang for Kathmandu, 3 December 2026.
test('Panchang 2026-12-03 Kathmandu', () => {
  const p = panchang(2026, 12, 3, KTM);
  assert.equal(p.tithi.i, 24, 'Krishna Dashami');
  assert.equal(p.nak.i, 11, 'Uttara Phalguni');
  assert.equal(p.yoga.i, 1, 'Priti');
  assert.equal(karanaName(p.karana.i), 5, 'Vanija');
  near(hm(p.rise), 6 * 60 + 39, 2, 'sunrise');
  near(hm(p.set), 17 * 60 + 8, 2, 'sunset');
  near(hm(p.tithi.end), 23 * 60 + 21, 6, 'tithi end');
  near(hm(p.nak.end), 9 * 60 + 40, 6, 'nakshatra end');
  near(hm(p.yoga.end), 9 * 60 + 31, 8, 'yoga end');
  near(hm(p.karana.end), 11 * 60 + 11, 6, 'karana end');
});
test('Bikram Sambat conversion', () => {
  assert.deepEqual(bsToAd(2083, 1, 1), { y: 2026, m: 4, d: 14 });
  assert.deepEqual(adToBs(2026, 12, 3), { y: 2083, m: 8, d: 17 });
  for (let t = Date.UTC(1944, 0, 1); t < Date.UTC(2033, 0, 1); t += 97 * 864e5) {
    const d = new Date(t), a = { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() };
    const b = adToBs(a.y, a.m, a.d);
    assert.deepEqual(bsToAd(b.y, b.m, b.d), a);
  }
});
test('Dashas are continuous', () => {
  const d = dashas(123.4, new Date('1990-01-01Z'));
  d.slice(1).forEach((x, i) => near(+x.from, +d[i].to, 1000, 'gap'));
});
test('Guna milan stays within 36', () => {
  for (let a = 1; a < 360; a += 7) for (let b = 2; b < 360; b += 11) {
    const r = gunaMilan(a, b);
    r.items.forEach(i => assert.ok(i.score >= 0 && i.score <= i.max, i.key));
    assert.ok(r.total <= 36);
  }
});
test('Same-animal and swapped Yoni scores are consistent', () => {
  const mid = n => (n + 0.5) * 360 / 27;
  const yoni = (a, b) => gunaMilan(mid(a), mid(b)).items.find(i => i.key === 'yoni').score;
  for (let a = 0; a < 27; a++) {
    assert.equal(yoni(a, a), 4);
    for (let b = 0; b < 27; b++) assert.equal(yoni(a, b), yoni(b, a), `${a}/${b}`);
  }
});

test('Life areas produce complete text in both languages for many charts', () => {
  const seen = new Set();
  for (let k = 0; k < 300; k++) {
    const c = chart(new Date(Date.UTC(1960, 0, 1) + k * 97 * 864e5), 27.7, 85.3);
    for (const noTime of [false, true]) for (const lang of ['en', 'ne']) {
      const out = readAreas(c, noTime, lang, { maha: 'Saturn', antar: 'Venus' });
      assert.equal(out.length, AREAS.length);
      for (const a of out) {
        assert.ok(a.flav && a.lines.length >= 3 && a.period.length === 2 && a.tips.length === 3, a.key);
        assert.ok(!/undefined|NaN/.test(JSON.stringify(a)), a.key);
        seen.add(a.level);
      }
    }
  }
  assert.equal(seen.size, 4, 'all four levels appear');
});
