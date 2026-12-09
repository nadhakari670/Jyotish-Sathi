import { chart, zonedToUtc, zonedParts, navamsaSign, SIGN_LORDS } from './astro.js';
import * as V from './vedic.js';
import { bsToAd, adToBs, bsMonthDays, BS_START, BS_END } from './bs.js';
import { PLACES, searchLocal, searchOnline } from './places.js';
import * as C from './content.js';
import * as I from './interpret.js';
import * as LA from './lifeareas.js';
import { t, pick, num, setLang, getLang, LEARN } from './i18n.js';

/* ---------- state (kept only on this device) ---------- */
const KEY = 'jyotish-saathi-v1';
const defaults = { lang: 'en', theme: 'auto', profiles: [], active: null, bride: '', groom: '' };
let S = { ...defaults };
try { S = { ...defaults, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

let tab = 'today', dayOffset = 0, chartKind = 'd1', guestPlace = null;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const profile = id => S.profiles.find(p => p.id === (id ?? S.active));

/* ---------- formatting ---------- */
const sign = i => pick(C.SIGNS[i]);
const nak = i => pick(C.NAKSHATRAS[i]);
const planet = p => C.PLANET[p][getLang() === 'ne' ? 1 : 0];
const clock = (d, tz) => { const p = zonedParts(d, tz); const h = p.h % 12 || 12; const s = `${num(h)}:${num(String(p.min).padStart(2, '0'))}`;
  if (getLang() === 'en') return `${s} ${p.h < 12 ? 'AM' : 'PM'}`;
  return `${p.h < 4 ? 'राति' : p.h < 12 ? 'बिहान' : p.h < 16 ? 'दिउँसो' : p.h < 20 ? 'साँझ' : 'राति'} ${s}`; };
const adText = ({ y, m, d }) => `${pick(C.AD_MONTH_NAMES[m - 1])} ${num(d)}, ${num(y)}`;
const bsText = b => b ? `${num(b.d)} ${pick(C.BS_MONTH_NAMES[b.m - 1])} ${num(b.y)}` : '';
const monthYear = d => `${pick(C.AD_MONTH_NAMES[d.getUTCMonth()])} ${num(d.getUTCFullYear())}`;
const placeName = p => getLang() === 'ne' ? p.ne : p.en;

/* ---------- derived birth data ---------- */
const cache = new Map();
function report(p) {
  const key = JSON.stringify(p);
  if (!cache.has(key)) {
    const utc = zonedToUtc(p.date.y, p.date.m, p.date.d, p.hour, p.minute, p.place.tz);
    const window = p.timeMode === 'exact' ? 5 : p.timeMode === 'approx' ? 60 : p.part === 'noIdea' ? 719 : 180;
    const r = V.birthReport(utc, window, p.place);
    cache.set(key, { ...r, utc, noTime: p.timeMode === 'unknown' });
  }
  return cache.get(key);
}

/* ---------- components ---------- */
const card = (body, title, foot) => `<section class="group">${title ? `<h2>${title}</h2>` : ''}<div class="card">${body}</div>${foot ? `<p class="foot">${foot}</p>` : ''}</section>`;
const row = (label, value, sub) => `<div class="row"><span>${label}</span><span class="val">${value}${sub ? `<small>${sub}</small>` : ''}</span></div>`;
const badge = (text, tone) => `<span class="badge ${tone}">${text}</span>`;
const segmented = (name, options, value) => `<div class="seg" role="radiogroup">${options.map(([v, l]) =>
  `<button type="button" role="radio" aria-checked="${v === value}" data-seg="${name}" data-v="${v}">${l}</button>`).join('')}</div>`;
const welcome = () => card(`<div class="hero"><div class="om">ॐ</div><h3>${t('welcome')}</h3><p>${t('welcomeSub')}</p><button class="primary" data-act="add">${t('addDetails')}</button></div>`);

// North Indian chart: fixed house polygons, signs rotate with the first house.
const HOUSE_XY = [[150,78],[75,34],[34,78],[78,150],[34,225],[75,268],[150,225],[225,268],[266,225],[222,150],[266,78],[225,34]];
const NUM_XY = [[150,132],[75,62],[62,75],[132,150],[62,225],[75,238],[150,168],[225,238],[238,225],[168,150],[238,75],[225,62]];
function kundaliSvg(first, items) {
  let out = `<svg class="kundali" viewBox="0 0 300 300" role="img" aria-label="${t('kundali')}"><path d="M1 1H299V299H1Z M1 1L299 299 M299 1L1 299 M150 1L299 150L150 299L1 150Z"/>`;
  for (let h = 0; h < 12; h++) {
    const s = (first + h) % 12;
    out += `<text class="sn" x="${NUM_XY[h][0]}" y="${NUM_XY[h][1] + 4}">${num(s + 1)}</text>`;
    const here = items.filter(i => i.sign === s).map(i => i.label);
    const lines = []; for (let i = 0; i < here.length; i += 2) lines.push(here.slice(i, i + 2).join(' '));
    lines.forEach((line, i) => { out += `<text class="pl" x="${HOUSE_XY[h][0]}" y="${HOUSE_XY[h][1] + (i - (lines.length - 1) / 2) * 15 + 4}">${line}</text>`; });
  }
  return out + '</svg>';
}

/* ---------- screens ---------- */
function todayScreen() {
  const me = profile();
  const place = me?.current || guestPlace || PLACES[0];
  const nowP = zonedParts(new Date(), place.tz);
  const base = new Date(Date.UTC(nowP.y, nowP.m - 1, nowP.d + dayOffset));
  const d = { y: base.getUTCFullYear(), m: base.getUTCMonth() + 1, d: base.getUTCDate() };
  const p = V.panchang(d.y, d.m, d.d, place);
  let html = `<div class="datebar"><button data-act="prev" aria-label="${t('prevDay')}">‹</button><div><strong>${bsText(adToBs(d.y, d.m, d.d))}</strong><span>${pick(C.WEEKDAYS[base.getUTCDay()])}, ${adText(d)}</span></div><button data-act="next" aria-label="${t('nextDay')}">›</button></div>`;
  if (dayOffset) html += `<button class="link center" data-act="today">${t('backToday')}</button>`;
  html += `<label class="inline">${t('location')}<select data-change="current">${PLACES.map((x, i) => `<option value="${i}" ${x.en === place.en ? 'selected' : ''}>${esc(placeName(x))}</option>`).join('')}${PLACES.some(x => x.en === place.en) ? '' : `<option selected>${esc(placeName(place))}</option>`}</select></label>`;
  if (!me) html += welcome();
  else {
    const r = report(me);
    const at = dayOffset ? zonedToUtc(d.y, d.m, d.d, 12, 0, place.tz) : new Date();
    const g = V.daily(r.chart.planets.Moon.lon, at);
    const [title, text] = C.DAY_TEXT[g.level];
    const lord = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'][base.getUTCDay()];
    html += card(`<div class="verdict ${g.level}"><span class="dot"></span><h3>${pick(title)}</h3></div><p class="pad">${pick(text)}</p>`
      + row(t('chandra', { n: num(g.chandra) }), badge(g.moonScore ? t('favourable') : t('patience'), g.moonScore ? 'ok' : 'warn'))
      + row(`${t('tara')}: ${pick(C.TARA[g.tara])}`, badge(g.taraScore ? t('favourable') : t('patience'), g.taraScore ? 'ok' : 'warn'))
      + row(t('luckyColor'), pick(C.GRAHA_GUIDE[lord].color)) + row(t('mantra'), `<span lang="ne">${C.GRAHA_GUIDE[lord].mantra}</span>`),
      `${t('yourDay')} · ${esc(me.name || t('me'))}`,
      r.options.moon.length > 1 || r.options.nak.length > 1 ? t('unsure') : '');
  }
  if (!p) return html;
  const until = e => { const q = zonedParts(e, place.tz); const next = q.d !== d.d ? ` (${num(q.d)} ${pick(C.AD_MONTH_NAMES[q.m - 1])})` : ''; return t('until', { t: clock(e, place.tz) + next }); };
  const range = r => r ? `${clock(r[0], place.tz)} – ${clock(r[1], place.tz)}` : t('none');
  html += card(row(t('tithi'), C.tithiName(p.tithi.i, getLang()), until(p.tithi.end))
    + row(t('nakshatra'), nak(p.nak.i), until(p.nak.end))
    + row(t('yoga'), pick(C.YOGAS[p.yoga.i]), until(p.yoga.end))
    + row(t('karana'), pick(C.KARANAS[V.karanaName(p.karana.i)]), until(p.karana.end))
    + row(t('vara'), pick(C.WEEKDAYS[p.wd])) + row(t('rashi'), sign(p.moonSign))
    + row(t('sunrise'), clock(p.rise, place.tz)) + row(t('sunset'), clock(p.set, place.tz)), t('panchang'), t('atSunrise'));
  html += card(row(t('abhijit'), range(p.abhijit)) + row(t('rahu'), range(p.rahu)) + row(t('yama'), range(p.yama)) + row(t('gulika'), range(p.gulika)), t('timings'));
  return html;
}

function uncertainty(r) {
  const lines = [];
  const list = (a, f) => a.map(f).join(', ');
  if (r.options.moon.length > 1) lines.push(t('mayBe', { what: t('rashi'), list: list(r.options.moon, sign) }));
  if (r.options.nak.length > 1) lines.push(t('mayBe', { what: t('nakshatra'), list: list(r.options.nak, nak) }));
  if (!r.noTime && r.options.asc.length > 1) lines.push(t('mayBe', { what: t('lagna'), list: list(r.options.asc, sign) }));
  if (r.noTime) lines.push(t('noLagna'));
  if (!lines.length) return '';
  return `<div class="notice"><strong>${t('unsure')}</strong>${lines.map(l => `<p>${l}</p>`).join('')}</div>`;
}

// Collapsible plain-language reading of each planet.
function interpretation(r) {
  const part = (key, body) => body ? `<h4>${pick(I.UI[key])}</h4><p>${body}</p>` : '';
  const items = Object.entries(r.chart.planets).map(([name, p]) => {
    const x = I.readPlanet(name, p, getLang(), !r.noTime);
    const where = sign(p.sign) + (r.noTime ? '' : ' · ' + t('house', { n: num(p.house) }));
    const warn = name === 'Moon' && r.options.moon.length > 1 ? `<p>${pick(I.UI.unsure)}</p>` : '';
    return `<details class="planet"><summary><strong>${planet(name)}</strong> <span>${where}</span> ${x.badge ? badge(x.badge, x.tone) : ''}</summary><div class="reading">${warn}${part('stands', x.stands)}${part('style', x.style)}${part('area', x.area)}${part('strength', x.strength)}${part('tip', x.tip)}</div></details>`;
  }).join('');
  return card(`<details><summary>${pick(I.UI.title)}</summary><p class="pad">${pick(I.UI.intro)}</p>${r.noTime ? `<p class="pad">${pick(I.UI.daySign)}</p>` : ''}${items}</details>`);
}

function kundaliScreen() {
  const me = profile(); if (!me) return welcome();
  const r = report(me), c = r.chart, moon = c.planets.Moon;
  const bd = me.date;
  let html = `<p class="who">${esc(me.name || t('me'))} · ${bsText(adToBs(bd.y, bd.m, bd.d))} (${adText(bd)})${r.noTime ? '' : ' · ' + clock(r.utc, me.place.tz)} · ${esc(placeName(me.place))}</p>`;
  html += uncertainty(r);
  const tile = (k, v, s = '') => `<div class="tile"><span>${k}</span><strong>${v}</strong><small>${s}</small></div>`;
  html += `<div class="tiles">${tile(t('rashi'), sign(moon.sign))}${tile(t('lagna'), r.noTime ? '—' : sign(c.asc.sign))}${tile(t('nakshatra'), nak(moon.nak), `${t('pada')} ${num(moon.pada + 1)}`)}${tile(t('syllable'), getLang() === 'ne' ? C.SYLLABLES[moon.nak][moon.pada] : `${C.SYLLABLES_EN[moon.nak][moon.pada]} (${C.SYLLABLES[moon.nak][moon.pada]})`, `${t('sunSign')}: ${sign(c.planets.Sun.sign)}`)}</div>`;
  const kinds = r.noTime ? [['moon', t('moonChart')]] : [['d1', t('d1')], ['moon', t('moonChart')], ['d9', t('d9')]];
  const kind = kinds.some(k => k[0] === chartKind) ? chartKind : kinds[0][0];
  const items = Object.entries(c.planets).map(([name, p]) => ({ sign: kind === 'd9' ? p.nav : p.sign, label: C.PLANET[name][getLang() === 'ne' ? 3 : 2] }));
  const first = kind === 'd9' ? c.asc.nav : kind === 'moon' ? moon.sign : c.asc.sign;
  html += card(segmented('chart', kinds, kind) + kundaliSvg(first, items), '', t('chartHelp'));
  const deg = x => `${num(Math.floor(x))}° ${num(Math.floor((x % 1) * 60))}′`;
  html += card((r.noTime ? '' : row(t('lagna'), `${sign(c.asc.sign)} ${deg(c.asc.deg)}`, nak(c.asc.nak)))
    + Object.entries(c.planets).map(([name, p]) => row(`${planet(name)}${p.retro && name !== 'Rahu' && name !== 'Ketu' ? ' ' + badge(t('retro'), 'warn') : ''}`,
      `${sign(p.sign)} ${deg(p.deg)}`, `${nak(p.nak)}-${num(p.pada + 1)}${r.noTime ? '' : ' · ' + t('house', { n: num(p.house) })}`)).join(''), t('planets'));
  html += interpretation(r);
  html += card(`<details><summary>${t('houses')}</summary>${C.HOUSE_THEMES.map((h, i) => row(t('house', { n: num(i + 1) }), pick(h))).join('')}</details>`);
  return html;
}

// Margadarshan: detailed, collapsible reading for each area of life.
function lifeAreas(r) {
  const now = new Date(), moon = r.chart.planets.Moon;
  const cur = V.dashas(moon.lon, r.utc).find(x => x.from <= now && now < x.to);
  const sub = cur?.sub.find(x => x.from <= now && now < x.to);
  const areas = LA.readAreas(r.chart, r.noTime, getLang(), { maha: cur?.lord, antar: sub?.lord });
  const note = r.noTime ? pick(LA.UI.noTime) : r.options.asc.length > 1 ? pick(LA.UI.lagnaUnsure) : '';
  const body = a => `<details class="area"><summary><strong>${a.name}</strong> ${badge(a.levelName, a.tone)}</summary><div class="reading">
    <p>${a.levelText}</p><h4>${pick(LA.UI.covers)}</h4><p>${a.covers}</p><h4>${a.flavTitle}</h4><p>${a.flav}</p>
    <h4>${pick(LA.UI.shows)}</h4>${a.lines.map(l => `<p>${l}</p>`).join('')}
    ${a.period.length ? `<h4>${pick(LA.UI.period)}</h4>${a.period.map(l => `<p>${l}</p>`).join('')}` : ''}
    <h4>${pick(LA.UI.advice)}</h4><ul>${a.tips.map(x => `<li>${x}</li>`).join('')}</ul>
    ${a.key === 'health' ? `<p class="foot">${pick(LA.UI.health)}</p>` : ''}</div></details>`;
  return card(`<p class="pad">${pick(LA.UI.intro)}</p>${note ? `<p class="pad warn-text">${note}</p>` : ''}${areas.map(body).join('')}`, pick(LA.UI.title), pick(LA.UI.end));
}

function guideScreen() {
  const me = profile(); if (!me) return welcome();
  const r = report(me), c = r.chart, moon = c.planets.Moon, now = new Date();
  let html = uncertainty(r);
  const text = (title, body) => `<div class="para"><h3>${title}</h3><p>${body}</p></div>`;
  html += card(text(`${t('byMoon')} · ${sign(moon.sign)}`, pick(C.SIGN_TRAITS[moon.sign])) + (r.noTime ? '' : text(`${t('byLagna')} · ${sign(c.asc.sign)}`, pick(C.SIGN_TRAITS[c.asc.sign]))), t('nature'));

  html += lifeAreas(r);
  const all = V.dashas(moon.lon, r.utc);
  const cur = all.find(x => x.from <= now && now < x.to);
  if (cur) {
    const sub = cur.sub.find(x => x.from <= now && now < x.to);
    html += card(text(`${t('maha')}: ${planet(cur.lord)}`, `${pick(C.DASHA_TEXT[cur.lord])}<small>${monthYear(cur.from)} – ${monthYear(cur.to)}</small>`)
      + (sub ? text(`${t('antar')}: ${planet(sub.lord)}`, `${pick(C.DASHA_TEXT[sub.lord])}<small>${monthYear(sub.from)} – ${monthYear(sub.to)}</small>`) : '')
      + `<details><summary>${t('allDasha')}</summary>${all.map(x => row(`${planet(x.lord)} ${x === cur ? badge(t('now'), 'ok') : ''}`, `${monthYear(x.from)} – ${monthYear(x.to)}`)).join('')}</details>`, t('dasha'));
  }
  html += card(V.transits(moon.lon, now).map(x => row(`${planet(x.planet)} · ${sign(x.sign)}`, badge(x.good ? t('favourable') : t('patience'), x.good ? 'ok' : 'warn'), `${t('house', { n: num(x.house) })}: ${pick(C.HOUSE_THEMES[x.house - 1])}`)).join(''), t('gochar'));

  const ss = V.sadeSati(moon.sign, now);
  let ssText = ss.phase ? t('ssOn', { n: num(ss.phase) }) : t('ssOff');
  if (ss.phase && ss.current) ssText += ' ' + t('ssEnd', { d: monthYear(new Date(ss.current.to)) });
  if (!ss.phase && ss.next) ssText += ' ' + t('ssNext', { d: monthYear(new Date(ss.next.from)) });
  if (ss.dhaiya) ssText += ' ' + t('dhaiya');
  const mg = V.manglik(c);
  const froms = [!r.noTime && mg.fromLagna && t('fromLagna'), mg.fromMoon && t('fromMoon')].filter(Boolean);
  const mgText = froms.length ? t('mgYes', { from: froms.join(', ') }) + (mg.softened ? ' ' + t('mgSoft') : '') : t('mgNo');
  html += card(text(t('sadesati'), ssText) + text(t('manglik'), mgText) + text(t('ksp'), V.kaalSarpa(c) ? t('kspYes') : t('kspNo')), t('dosha'));

  const lord = SIGN_LORDS[moon.sign], g = C.GRAHA_GUIDE[lord];
  html += card(row(t('deity'), pick(g.deity)) + row(t('mantra'), `<span lang="ne">${g.mantra}</span>`) + row(t('luckyDay'), pick(C.WEEKDAYS[g.day])) + row(t('color'), pick(g.color)) + text(t('act'), pick(g.seva)), t('remedy'), t('forLord', { p: planet(lord) }));
  return html + `<p class="foot center">${t('disclaimer')}</p>`;
}

function matchScreen() {
  let html = `<p class="who">${t('matchSub')}</p>`;
  if (S.profiles.length < 2) return html + card(`<div class="hero"><p>${t('needTwo')}</p><button class="primary" data-act="add">${t('addPerson')}</button></div>`);
  const options = sel => `<option value="">${t('choose')}</option>` + S.profiles.map(p => `<option value="${p.id}" ${p.id === sel ? 'selected' : ''}>${esc(p.name || t('me'))}</option>`).join('');
  html += card(`<label class="row">${t('bride')}<select data-change="bride">${options(S.bride)}</select></label><label class="row">${t('groom')}<select data-change="groom">${options(S.groom)}</select></label>`)
    + `<button class="link center" data-act="add">${t('addPerson')}</button>`;
  const b = profile(S.bride || '-'), g = profile(S.groom || '-');
  if (!b || !g || b === g) return html;
  const rb = report(b), rg = report(g);
  const m = V.gunaMilan(rb.chart.planets.Moon.lon, rg.chart.planets.Moon.lon);
  const verdict = m.total < 18 ? 'm0' : m.total < 25 ? 'm1' : m.total < 33 ? 'm2' : 'm3';
  const warn = k => m.items.find(i => i.key === k).score === 0;
  html += card(`<div class="score"><div class="ring" style="--p:${(m.total / 36) * 100}"><div><strong>${num(m.total)}</strong><small>${t('outOf')}</small></div></div><p>${t(verdict)}</p>${warn('nadi') ? badge(t('nadiWarn'), 'warn') : ''}${warn('bhakoot') ? badge(t('bhakootWarn'), 'warn') : ''}</div>`);
  html += card(m.items.map(i => row(`${pick(C.KOOTA[i.key][0])}<small>${pick(C.KOOTA[i.key][1])}</small>`, `${num(i.score)} / ${num(i.max)}`)).join(''));
  const unsure = [[b, rb], [g, rg]].filter(([, r]) => r.options.moon.length > 1 || r.options.nak.length > 1);
  html += unsure.map(([p]) => `<div class="notice">${t('moonUnsure', { name: esc(p.name || t('me')) })}</div>`).join('');
  return html + `<p class="foot center">${t('matchNote')}</p>`;
}

function moreScreen() {
  const people = S.profiles.map(p => `<div class="row"><button class="person" data-act="use" data-id="${p.id}"><strong>${esc(p.name || t('me'))}</strong><small>${adText(p.date)} · ${esc(placeName(p.place))}</small></button><span>${p.id === S.active ? badge(t('active'), 'ok') : ''}<button class="link" data-act="edit" data-id="${p.id}">${t('edit')}</button><button class="link danger" data-act="del" data-id="${p.id}">${t('del')}</button></span></div>`).join('');
  return card(people + `<button class="row link" data-act="add">${t('addPerson')}</button>`, t('profiles'))
    + card(segmented('lang', [['en', 'English'], ['ne', 'नेपाली']], S.lang), t('language'))
    + card(segmented('theme', [['auto', t('auto')], ['light', t('light')], ['dark', t('dark')]], S.theme), t('appearance'))
    + card(LEARN.map(([q, a]) => `<details><summary>${pick(q)}</summary><p class="pad">${pick(a)}</p></details>`).join(''), t('learn'))
    + card(`<p class="pad">${t('aboutText')}</p><p class="pad">${t('disclaimer')}</p>`, t('about'))
    + card((window.self === window.top ? `<button class="row link" data-act="print">${t('print')}</button>` : '') + `<button class="row link danger" data-act="erase">${t('erase')}</button>`);
}

/* ---------- birth details sheet ---------- */
let form = null;
function openForm(existing) {
  const base = existing ? structuredClone(existing) : {
    id: 'p' + Date.now().toString(36), name: '', date: { y: 1995, m: 1, d: 15 }, timeMode: 'approx', hour: 7, minute: 0, part: 'morning', place: null };
  const b = adToBs(base.date.y, base.date.m, base.date.d);
  form = { ...base, cal: existing?.cal || (getLang() === 'ne' || !existing ? 'bs' : 'ad'), bsDate: b, query: base.place ? placeName(base.place) : '', error: '' };
  renderForm(); $('#sheet').showModal(); $('#sheet').scrollTop = 0;
}
const opts = (from, to, sel, label = num) => Array.from({ length: to - from + 1 }, (_, i) => from + i).map(v => `<option value="${v}" ${v === sel ? 'selected' : ''}>${label(v)}</option>`).join('');
function renderForm() {
  const f = form, bs = f.cal === 'bs', d = bs ? f.bsDate : f.date;
  const months = bs ? C.BS_MONTH_NAMES : C.AD_MONTH_NAMES;
  const days = bs ? bsMonthDays(d.y, d.m) : new Date(Date.UTC(d.y, d.m, 0)).getUTCDate();
  d.d = Math.min(d.d, days);
  const thisYear = new Date().getFullYear();
  let time = '';
  if (f.timeMode === 'unknown') time = `<p class="label">${t('partOfDay')}</p><div class="chips">${['morning', 'afternoon', 'evening', 'night', 'noIdea'].map(k => `<button type="button" aria-pressed="${f.part === k}" data-seg="part" data-v="${k}">${t(k)}</button>`).join('')}</div>`;
  else time = `<input type="time" data-field="time" value="${String(f.hour).padStart(2, '0')}:${String(f.minute).padStart(2, '0')}" required><p class="foot">${t(f.timeMode === 'exact' ? 'hintExact' : 'hintApprox')}</p>`;
  $('#sheet').innerHTML = `<form method="dialog" novalidate>
    <header><button type="button" class="link" data-act="cancel">${t('cancel')}</button><h2>${t('birthDetails')}</h2><button type="button" class="link strong" data-act="save">${t('save')}</button></header>
    <p class="error" role="alert">${f.error}</p>
    <label class="label" for="fname">${t('name')} (${t('optional')})</label><input id="fname" data-field="name" maxlength="40" value="${esc(f.name)}" autocomplete="off">
    <p class="label">${t('calendar')}</p>${segmented('cal', [['bs', t('bs')], ['ad', t('ad')]], f.cal)}
    <div class="three"><select data-field="y" aria-label="${t('year')}">${bs ? opts(BS_START, Math.min(BS_END, thisYear + 57), d.y) : opts(1944, thisYear, d.y)}</select>
      <select data-field="m" aria-label="${t('month')}">${opts(1, 12, d.m, v => pick(months[v - 1]))}</select><select data-field="d" aria-label="${t('day')}">${opts(1, days, d.d)}</select></div>
    <p class="label">${t('time')}</p>${segmented('timeMode', [['exact', t('exact')], ['approx', t('approx')], ['unknown', t('unknown')]], f.timeMode)}${time}
    <label class="label" for="fplace">${t('place')}</label><input id="fplace" type="search" data-field="query" value="${esc(f.query)}" placeholder="${t('searchPlace')}" autocomplete="off">
    <div id="results" class="card results"></div>
    <button type="button" class="primary" data-act="save">${t('save')}</button></form>`;
  if (!f.place) renderResults(searchLocal(f.query));
}
let found = [];
function renderResults(list, message = '') {
  found = list;
  $('#results').innerHTML = list.map((p, i) => `<button type="button" class="row" data-act="place" data-i="${i}">${esc(placeName(p))}</button>`).join('')
    + (message ? `<p class="pad">${message}</p>` : '')
    + (form.query.trim().length > 2 ? `<button type="button" class="row link" data-act="world">${t('searchWorld')}</button>` : '');
}
function saveForm() {
  const f = form;
  const date = f.cal === 'bs' ? bsToAd(f.bsDate.y, f.bsDate.m, f.bsDate.d) : f.date;
  const fail = key => { f.error = t(key); renderForm(); $('#sheet').scrollTop = 0; };
  if (!date || Date.UTC(date.y, date.m - 1, date.d) > Date.now()) return fail('badDate');
  if (!f.place) return fail('needPlace');
  let { hour, minute } = f;
  if (f.timeMode === 'unknown') { hour = { morning: 8, afternoon: 14, evening: 18, night: 23, noIdea: 12 }[f.part]; minute = 0; }
  const existing = profile(f.id);
  const saved = { id: f.id, name: f.name.trim(), date: { y: date.y, m: date.m, d: date.d }, timeMode: f.timeMode, hour, minute, part: f.part, place: f.place, cal: f.cal, current: existing?.current };
  const i = S.profiles.findIndex(p => p.id === f.id);
  if (i < 0) { S.profiles.push(saved); if (!S.active) S.active = saved.id; } else S.profiles[i] = saved;
  persist(); $('#sheet').close(); render();
}

/* ---------- render and events ---------- */
const ICONS = {
  today: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  kundali: '<path d="M3 3h18v18H3zM3 3l18 18M21 3L3 21M12 3l9 9-9 9-9-9z"/>',
  guide: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  match: '<circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/>',
  more: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
};
const SCREENS = { today: todayScreen, kundali: kundaliScreen, guide: guideScreen, match: matchScreen, more: moreScreen };
function render() {
  setLang(S.lang);
  document.documentElement.lang = S.lang;
  document.documentElement.dataset.theme = S.theme;
  document.title = t('app');
  $('#title').textContent = t(tab);
  $('#brand').textContent = t('app');
  $('#langBtn').textContent = S.lang === 'en' ? 'नेपाली' : 'English';
  try { $('#view').innerHTML = SCREENS[tab](); }
  catch (e) { console.error(e); $('#view').innerHTML = card(`<p class="pad">${t('badDate')}</p>`) + moreScreen(); }
  $('#tabs').innerHTML = Object.keys(SCREENS).map(k => `<button data-act="tab" data-v="${k}" ${k === tab ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg><span>${t(k)}</span></button>`).join('');
}

document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act],[data-seg]');
  if (!el) return;
  const { act, seg, v, id, i } = el.dataset;
  if (seg) {
    if (seg === 'chart') { chartKind = v; render(); }
    else if (seg === 'lang' || seg === 'theme') { S[seg] = v; persist(); render(); }
    else { form[seg] = v; renderForm(); }
    return;
  }
  if (act === 'tab') { tab = v; render(); scrollTo(0, 0); }
  else if (act === 'lang') { S.lang = S.lang === 'en' ? 'ne' : 'en'; persist(); render(); }
  else if (act === 'add') openForm();
  else if (act === 'edit') openForm(profile(id));
  else if (act === 'use') { S.active = id; persist(); render(); }
  else if (act === 'del' || act === 'erase') {
    if (!el.dataset.armed) { el.dataset.armed = '1'; el.textContent = t('tapAgain'); setTimeout(() => el.isConnected && render(), 4000); return; }
    if (act === 'del') { S.profiles = S.profiles.filter(p => p.id !== id); if (S.active === id) S.active = S.profiles[0]?.id || null; }
    else S = { ...defaults, lang: S.lang, profiles: [] };
    persist(); render();
  }
  else if (act === 'print') print();
  else if (act === 'prev') { dayOffset--; render(); }
  else if (act === 'next') { dayOffset++; render(); }
  else if (act === 'today') { dayOffset = 0; render(); }
  else if (act === 'cancel') $('#sheet').close();
  else if (act === 'save') saveForm();
  else if (act === 'place') { form.place = found[+i]; form.query = placeName(form.place); $('#fplace').value = form.query; $('#results').innerHTML = ''; }
  else if (act === 'world') {
    const q = form.query;
    try { const list = await searchOnline(q); if (q === form.query) renderResults(list); }
    catch { renderResults(searchLocal(q), t('searchFail')); }
  }
});
document.addEventListener('input', e => {
  const k = e.target.dataset.field;
  if (!k) return;
  const v = e.target.value;
  if (k === 'name') form.name = v;
  else if (k === 'query') { form.query = v; form.place = null; renderResults(searchLocal(v)); }
  else if (k === 'time') { if (v) [form.hour, form.minute] = v.split(':').map(Number); }
});
document.addEventListener('change', e => {
  const { field, change } = e.target.dataset;
  if (['y', 'm', 'd'].includes(field)) {
    const d = form.cal === 'bs' ? form.bsDate : form.date;
    d[field] = +e.target.value;
    renderForm();
    // keep the two calendars in step
    if (form.cal === 'bs') form.date = bsToAd(d.y, d.m, d.d) || form.date; else form.bsDate = adToBs(d.y, d.m, d.d) || form.bsDate;
  } else if (change === 'current') {
    const p = PLACES[+e.target.value], me = profile();
    if (me && p) { me.current = p; persist(); } else if (p) { guestPlace = p; }
    render();
  } else if (change) { S[change] = e.target.value; persist(); render(); }
});

$('#langBtn').dataset.act = 'lang';
render();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => {});
document.addEventListener('submit', e => { e.preventDefault(); saveForm(); });
