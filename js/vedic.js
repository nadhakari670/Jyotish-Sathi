// Panchang, dasha, dosha, transit and guna-milan rules. Pure functions, no DOM.
import { norm, sidereal, signOf, nakOf, houseFrom, chart, sunTimes, NAK, SIGN_LORDS } from './astro.js';

/* ---------- Panchang ---------- */
const elong = t => norm(sidereal('Moon', t) - sidereal('Sun', t));
const INDEX = {
  tithi: t => Math.floor(elong(t) / 12),
  karana: t => Math.floor(elong(t) / 6),
  nak: t => nakOf(sidereal('Moon', t)),
  yoga: t => Math.floor(norm(sidereal('Moon', t) + sidereal('Sun', t)) / NAK),
};
function endOf(kind, from) {
  const f = INDEX[kind], start = f(from);
  let lo = +from, hi = lo;
  do { lo = hi; hi += 36e5; } while (f(new Date(hi)) === start && hi - from < 40 * 36e5);
  while (hi - lo > 30000) { const mid = (lo + hi) / 2; f(new Date(mid)) === start ? (lo = mid) : (hi = mid); }
  return new Date(hi);
}
export const karanaName = k => k === 0 ? 10 : k >= 57 ? k - 50 : (k - 1) % 7; // index into KARANAS

const RAHU = [8, 2, 7, 5, 6, 4, 3], YAMA = [5, 4, 3, 2, 1, 7, 6], GULIKA = [7, 6, 5, 4, 3, 2, 1];
export function panchang(y, m, d, place) {
  const { rise, set } = sunTimes(y, m, d, place.lat, place.lon, place.tz);
  if (!rise || !set) return null;
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const part = (set - rise) / 8;
  const seg = n => [new Date(+rise + (n - 1) * part), new Date(+rise + n * part)];
  const noon = (+rise + +set) / 2, muh = (set - rise) / 15;
  const el = k => ({ i: INDEX[k](rise), end: endOf(k, rise) });
  return { wd, rise, set, tithi: el('tithi'), nak: el('nak'), yoga: el('yoga'), karana: el('karana'),
    moonSign: signOf(sidereal('Moon', rise)), sunSign: signOf(sidereal('Sun', rise)),
    rahu: seg(RAHU[wd]), yama: seg(YAMA[wd]), gulika: seg(GULIKA[wd]),
    abhijit: wd === 3 ? null : [new Date(noon - muh / 2), new Date(noon + muh / 2)] };
}

/* ---------- Personal daily guidance ---------- */
export function daily(natalMoonLon, at) {
  const moon = sidereal('Moon', at), ns = signOf(natalMoonLon);
  const chandra = houseFrom(signOf(moon), ns);
  const tara = ((nakOf(moon) - nakOf(natalMoonLon) + 27) % 9);          // 0 = Janma … 8 = Parama Mitra
  const moonScore = [1, 3, 6, 7, 10, 11].includes(chandra) ? 2 : [2, 5, 9].includes(chandra) ? 1 : 0;
  const taraScore = [1, 3, 5, 7, 8].includes(tara) ? 2 : tara === 0 ? 1 : 0;
  const total = moonScore + taraScore;
  return { chandra, tara, moonScore, taraScore, level: total >= 3 ? 'good' : total === 2 ? 'mixed' : 'care' };
}
export function transits(natalMoonLon, at) {
  const ns = signOf(natalMoonLon);
  const good = { Jupiter: [2, 5, 7, 9, 11], Saturn: [3, 6, 11], Rahu: [3, 6, 11] };
  return Object.keys(good).map(p => {
    const sign = signOf(sidereal(p, at)), house = houseFrom(sign, ns);
    return { planet: p, sign, house, good: good[p].includes(house) };
  });
}

/* ---------- Vimshottari dasha ---------- */
export const DASHA_ORDER = ['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'];
const DASHA_YEARS = [7, 20, 6, 10, 7, 18, 16, 19, 17];
const YEAR = 365.25 * 864e5;
export function dashas(moonLon, birth) {
  const first = nakOf(moonLon) % 9;
  const done = (norm(moonLon) % NAK) / NAK;
  let start = +birth - done * DASHA_YEARS[first] * YEAR;
  const out = [];
  for (let k = 0; k < 9; k++) {
    const i = (first + k) % 9, len = DASHA_YEARS[i] * YEAR;
    let s = start;
    const sub = [];
    for (let j = 0; j < 9; j++) {
      const n = (i + j) % 9, l = len * DASHA_YEARS[n] / 120;
      if (s + l > +birth) sub.push({ lord: DASHA_ORDER[n], from: new Date(Math.max(s, +birth)), to: new Date(s + l) });
      s += l;
    }
    out.push({ lord: DASHA_ORDER[i], from: new Date(Math.max(start, +birth)), to: new Date(start + len), sub });
    start += len;
  }
  return out;
}

/* ---------- Doshas ---------- */
export function manglik(c) {
  const mars = c.planets.Mars;
  const houses = [1, 4, 7, 8, 12];
  const fromLagna = houses.includes(mars.house);
  const fromMoon = houses.includes(houseFrom(mars.sign, c.planets.Moon.sign));
  const softened = [0, 7, 9].includes(mars.sign); // own sign or exalted
  return { fromLagna, fromMoon, softened, house: mars.house };
}
export function kaalSarpa(c) {
  const r = c.planets.Rahu.lon;
  const side = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'].map(p => norm(c.planets[p].lon - r) < 180);
  return side.every(Boolean) || side.every(x => !x);
}
export function sadeSati(natalMoonSign, now) {
  const phaseAt = t => { const h = houseFrom(signOf(sidereal('Saturn', new Date(t))), natalMoonSign); return h === 12 ? 1 : h === 1 ? 2 : h === 2 ? 3 : 0; };
  const STEP = 10 * 864e5, periods = [];
  for (let t = +now - 9 * YEAR; t < +now + 31 * YEAR; t += STEP) {
    if (!phaseAt(t)) continue;
    const last = periods[periods.length - 1];
    if (last && t - last.to < YEAR) last.to = t; else periods.push({ from: t, to: t });
  }
  const current = periods.find(p => p.from <= +now && p.to >= +now);
  const next = periods.find(p => p.from > +now);
  const h = houseFrom(signOf(sidereal('Saturn', now)), natalMoonSign);
  return { phase: phaseAt(+now), current, next, dhaiya: h === 4 || h === 8 };
}

/* ---------- Ashtakoot guna milan ---------- */
const VARNA = [3,2,1,4,3,2,1,4,3,2,1,4];
function vashyaOf(lon) {
  const s = signOf(lon), second = lon % 30 >= 15;
  if (s === 0 || s === 1) return 0;
  if (s === 8) return second ? 0 : 1;
  if (s === 9) return second ? 2 : 0;
  if (s === 3 || s === 11) return 2;
  if (s === 4) return 3;
  if (s === 7) return 4;
  return 1;
}
const VASHYA = [[2,1,1,0,1],[1,2,.5,0,1],[1,.5,2,1,1],[0,0,1,2,0],[1,1,1,0,2]];
const YONI_OF = [0,1,2,3,3,4,5,2,5,6,6,7,8,9,8,9,10,10,4,11,12,11,13,0,13,7,1];
const YONI = ['42232221013321','24332222312320','23421213312031','33242111122202','22124212210211','22212402213321','22111042222212',
 '12312224303221','03312223412221','11121120141121','32220323214221','33022322212432','22301212222342','10121121111224']
 .map(r => [...r].map(Number));
const FRIENDS = { Sun:[['Moon','Mars','Jupiter'],['Venus','Saturn']], Moon:[['Sun','Mercury'],[]], Mars:[['Sun','Moon','Jupiter'],['Mercury']],
  Mercury:[['Sun','Venus'],['Moon']], Jupiter:[['Sun','Moon','Mars'],['Mercury','Venus']], Venus:[['Mercury','Saturn'],['Sun','Moon']],
  Saturn:[['Mercury','Venus'],['Sun','Moon','Mars']] };
const rel = (a, b) => FRIENDS[a][0].includes(b) ? 2 : FRIENDS[a][1].includes(b) ? 0 : 1;
const GANA_OF = [0,1,2,1,0,1,0,0,2,2,1,1,0,2,0,2,0,2,2,1,1,0,2,2,1,1,0];
const GANA = [[6,6,0],[5,6,0],[1,0,6]]; // [groom][bride]
export const nadiOf = n => [0,1,2,2,1,0][n % 6];

export function gunaMilan(brideMoon, groomMoon) {
  const bs = signOf(brideMoon), gs = signOf(groomMoon), bn = nakOf(brideMoon), gn = nakOf(groomMoon);
  const taraOk = (a, b) => ![3, 5, 7].includes((((b - a + 27) % 27) + 1) % 9);
  const bl = SIGN_LORDS[bs], gl = SIGN_LORDS[gs];
  let maitri = 5;
  if (bl !== gl) {
    const pair = [rel(bl, gl), rel(gl, bl)].sort().join('');
    maitri = { '22': 5, '12': 4, '11': 3, '02': 1, '01': .5, '00': 0 }[pair];
  }
  const dist = houseFrom(gs, bs);
  const items = [
    ['varna', VARNA[gs] >= VARNA[bs] ? 1 : 0, 1],
    ['vashya', VASHYA[vashyaOf(groomMoon)][vashyaOf(brideMoon)], 2],
    ['tara', (taraOk(bn, gn) ? 1.5 : 0) + (taraOk(gn, bn) ? 1.5 : 0), 3],
    ['yoni', YONI[YONI_OF[bn]][YONI_OF[gn]], 4],
    ['maitri', maitri, 5],
    ['gana', GANA[GANA_OF[gn]][GANA_OF[bn]], 6],
    ['bhakoot', [2, 12, 5, 9, 6, 8].includes(dist) ? 0 : 7, 7],
    ['nadi', nadiOf(bn) === nadiOf(gn) ? 0 : 8, 8],
  ].map(([key, score, max]) => ({ key, score, max }));
  return { items, total: items.reduce((a, x) => a + x.score, 0) };
}

/* ---------- Birth chart with uncertainty from an approximate time ---------- */
export function birthReport(utc, windowMin, place) {
  const c = chart(utc, place.lat, place.lon);
  const seen = { asc: new Set(), moon: new Set(), nak: new Set() };
  for (let m = -windowMin; ; m += 10) {
    const x = Math.min(m, windowMin);
    const t = new Date(+utc + x * 60000);
    const k = chart(t, place.lat, place.lon);
    seen.asc.add(k.asc.sign); seen.moon.add(k.planets.Moon.sign); seen.nak.add(k.planets.Moon.nak);
    if (x >= windowMin) break;
  }
  return { chart: c, options: { asc: [...seen.asc], moon: [...seen.moon], nak: [...seen.nak] } };
}
