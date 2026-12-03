# Jyotish Saathi (ज्योतिष साथी)

Bilingual (English / नेपाली) Vedic astrology web app. Static files only: no build step, no server, no API keys.

## Deploy to Vercel
**With GitHub:** push this folder to a repository, then in Vercel choose Add New → Project, import it, set Framework Preset to "Other" and deploy.
**With the CLI:** run `npx vercel` inside this folder, then `npx vercel --prod`.

## Run locally
`npm run dev` (any static server works). `npm test` runs the calculation checks (Node 20+).

## What is inside
- Daily panchang, Rahu Kaal, Yamaganda, Gulika, Abhijit
- Personal day guidance (Chandra bala and Tara bala)
- Kundali (D1, Moon, D9), planet table, nakshatra, name syllable
- Vimshottari dasha, transits, Sade Sati, Manglik, Kaal Sarpa, simple practices
- 36-point Ashtakoot Guna Milan
- B.S. and A.D. birth dates, approximate or unknown birth time, several profiles, offline support

## Calculation choices
Lahiri ayanamsa, whole-sign houses, mean Rahu, sunrise-based panchang, Vimshottari year of 365.25 days.
Historical time zones come from the browser (Nepal used UTC+5:30 before 1986).
B.S. conversion covers 2000–2090. Matching tables (especially Vashya and Gana) vary between traditions.

## Before public launch
- Have a Nepali jyotishi review the guidance text and compare several kundalis against a trusted patro.
- Online place search uses Open-Meteo, whose free tier is for non-commercial use. Check their terms.
- Not included: festival calendar, vivah/bratabandha sait, lunar month names (these should follow the official patro).

## Credits
astronomy-engine (MIT, Don Cross). Bikram Sambat month data from nepali-date-converter (MIT).
