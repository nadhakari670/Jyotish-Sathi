// Sidereal (Lahiri) astronomy on top of astronomy-engine.
import * as A from '../vendor/astronomy.js';

export const norm = d => ((d % 360) + 360) % 360;
const RAD = Math.PI / 180;
export const PLANETS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
export const SIGN_LORDS = ['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
export const NAK = 360 / 27;

const centuries = date => A.MakeTime(date).tt / 36525;
export function meanAyanamsa(date) {
  const T = centuries(date);
  return 23.857092 + (5028.796195 * T + 1.1054348 * T * T) / 3600;
}
const nutation = date => A.e_tilt(A.MakeTime(date)).dpsi / 3600;

function tropical(body, date) {
  return A.Ecliptic(A.GeoVector(A.Body[body], date, true)).elon;
}
function meanNode(date) {
  const T = centuries(date);
  return norm(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + (T * T * T) / 467441);
}
export function sidereal(body, date) {
  if (body === 'Rahu') return norm(meanNode(date) - meanAyanamsa(date));
  if (body === 'Ketu') return norm(meanNode(date) + 180 - meanAyanamsa(date));
  return norm(tropical(body, date) - meanAyanamsa(date) - nutation(date));
}
export function ascendant(date, lat, lon) {
  const eps = A.e_tilt(A.MakeTime(date)).tobl * RAD;
  const th = norm(A.SiderealTime(date) * 15 + lon) * RAD;
  const asc = Math.atan2(Math.cos(th), -(Math.sin(th) * Math.cos(eps) + Math.tan(lat * RAD) * Math.sin(eps))) / RAD;
  return norm(asc - meanAyanamsa(date) - nutation(date));
}
export const signOf = lon => Math.floor(norm(lon) / 30);
export const nakOf = lon => Math.floor(norm(lon) / NAK);
export const padaOf = lon => Math.floor((norm(lon) % NAK) / (NAK / 4));
export const navamsaSign = lon => Math.floor(norm(lon) / (10 / 3)) % 12;
export const houseFrom = (sign, ref) => ((sign - ref + 12) % 12) + 1;

export function chart(date, lat, lon) {
  const asc = ascendant(date, lat, lon);
  const planets = {};
  for (const p of PLANETS) {
    const L = sidereal(p, date);
    let retro = p === 'Rahu' || p === 'Ketu';
    if (!retro && p !== 'Sun' && p !== 'Moon') {
      const d = norm(sidereal(p, new Date(+date + 432e5)) - sidereal(p, new Date(+date - 432e5)) + 180) - 180;
      retro = d < 0;
    }
    planets[p] = { lon: L, sign: signOf(L), deg: L % 30, nak: nakOf(L), pada: padaOf(L), nav: navamsaSign(L),
      house: houseFrom(signOf(L), signOf(asc)), retro };
  }
  return { date, asc: { lon: asc, sign: signOf(asc), deg: asc % 30, nak: nakOf(asc), pada: padaOf(asc), nav: navamsaSign(asc) }, planets };
}

/* ---------- time zones (IANA, so historical offsets such as Nepal's +5:30 before 1986 apply) ---------- */
export function tzOffsetMin(date, tz) {
  const f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric',
    day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
  const p = Object.fromEntries(f.formatToParts(date).map(x => [x.type, +x.value]));
  const asUTC = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return Math.round((asUTC - Math.floor(+date / 1000) * 1000) / 60000);
}
export function zonedToUtc(y, m, d, h, min, tz) {
  const wall = Date.UTC(y, m - 1, d, h, min);
  let t = wall - tzOffsetMin(new Date(wall), tz) * 60000;
  t = wall - tzOffsetMin(new Date(t), tz) * 60000;
  return new Date(t);
}
export function zonedParts(date, tz) {
  const t = new Date(+date + tzOffsetMin(date, tz) * 60000);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), h: t.getUTCHours(), min: t.getUTCMinutes(), wd: t.getUTCDay() };
}
export function sunTimes(y, m, d, lat, lon, tz) {
  const start = zonedToUtc(y, m, d, 0, 0, tz);
  const obs = new A.Observer(lat, lon, 0);
  const rise = A.SearchRiseSet(A.Body.Sun, obs, +1, start, 1);
  const set = rise && A.SearchRiseSet(A.Body.Sun, obs, -1, rise, 1);
  return { rise: rise ? rise.date : null, set: set ? set.date : null };
}
