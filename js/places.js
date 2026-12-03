// Offline gazetteer: [English, नेपाली, lat, lon, time zone]
const NP = 'Asia/Kathmandu';
const nepal = `Kathmandu,काठमाडौँ,27.7172,85.3240
Lalitpur,ललितपुर,27.6644,85.3188
Bhaktapur,भक्तपुर,27.6710,85.4298
Kirtipur,कीर्तिपुर,27.6787,85.2775
Pokhara,पोखरा,28.2096,83.9856
Biratnagar,विराटनगर,26.4525,87.2718
Birgunj,वीरगञ्ज,27.0104,84.8770
Bharatpur,भरतपुर,27.6833,84.4333
Butwal,बुटवल,27.7006,83.4483
Bhairahawa,भैरहवा,27.5065,83.4500
Dharan,धरान,26.8125,87.2833
Itahari,इटहरी,26.6646,87.2718
Janakpur,जनकपुर,26.7288,85.9263
Hetauda,हेटौँडा,27.4284,85.0322
Nepalgunj,नेपालगञ्ज,28.0500,81.6167
Dhangadhi,धनगढी,28.6852,80.6216
Mahendranagar,महेन्द्रनगर,28.9637,80.1772
Surkhet,सुर्खेत,28.6019,81.6339
Ghorahi (Dang),घोराही (दाङ),28.0386,82.4869
Tulsipur,तुल्सीपुर,28.1310,82.2973
Damak,दमक,26.6586,87.7009
Birtamod,बिर्तामोड,26.6462,87.9924
Bhadrapur,भद्रपुर,26.5440,88.0944
Ilam,इलाम,26.9111,87.9235
Taplejung,ताप्लेजुङ,27.3509,87.6697
Phidim,फिदिम,27.1500,87.7667
Terhathum,तेह्रथुम,27.1283,87.5444
Dhankuta,धनकुटा,26.9813,87.3456
Bhojpur,भोजपुर,27.1731,87.0486
Khandbari,खाँदबारी,27.3750,87.2000
Diktel,दिक्तेल,27.2142,86.7969
Okhaldhunga,ओखलढुङ्गा,27.3180,86.5042
Salleri,सल्लेरी,27.5069,86.5858
Namche Bazaar,नाम्चे बजार,27.8069,86.7140
Gaighat,गाईघाट,26.7933,86.6931
Rajbiraj,राजविराज,26.5397,86.7450
Lahan,लहान,26.7200,86.4825
Siraha,सिरहा,26.6542,86.2087
Jaleshwar,जलेश्वर,26.6474,85.8008
Malangwa,मलंगवा,26.8561,85.5582
Gaur,गौर,26.7667,85.2667
Kalaiya,कलैया,27.0333,85.0000
Sindhulimadhi,सिन्धुलीमाढी,27.2569,85.9713
Ramechhap,रामेछाप,27.3256,86.0861
Charikot,चरिकोट,27.6667,86.0333
Chautara,चौतारा,27.7833,85.7167
Banepa,बनेपा,27.6298,85.5214
Dhulikhel,धुलिखेल,27.6221,85.5428
Bidur (Nuwakot),विदुर (नुवाकोट),27.9167,85.1500
Dhunche,धुन्चे,28.1086,85.2975
Dhading Besi,धादिङबेसी,27.9111,84.8986
Gorkha,गोरखा,28.0000,84.6333
Besisahar,बेसीसहर,28.2333,84.3833
Damauli,दमौली,27.9731,84.2650
Syangja,स्याङ्जा,28.0958,83.8728
Waling,वालिङ,27.9833,83.7667
Kushma,कुश्मा,28.2167,83.6833
Baglung,बागलुङ,28.2667,83.6000
Beni,बेनी,28.3500,83.5667
Jomsom,जोमसोम,28.7800,83.7300
Tansen (Palpa),तानसेन (पाल्पा),27.8673,83.5467
Tamghas,तम्घास,28.0667,83.2500
Sandhikharka,सन्धिखर्क,27.9744,83.1333
Taulihawa,तौलिहवा,27.5500,83.0500
Parasi,परासी,27.5333,83.6667
Pyuthan,प्युठान,28.1000,82.8667
Liwang (Rolpa),लिवाङ (रोल्पा),28.3000,82.6333
Salyan,सल्यान,28.3750,82.1667
Musikot (Rukum),मुसिकोट (रुकुम),28.6333,82.4833
Jajarkot,जाजरकोट,28.7000,82.2000
Dailekh,दैलेख,28.8500,81.7167
Jumla,जुम्ला,29.2747,82.1838
Manma (Kalikot),मान्मा (कालिकोट),29.1500,81.6167
Gamgadhi (Mugu),गमगढी (मुगु),29.5500,82.1667
Dunai (Dolpa),दुनै (डोल्पा),28.9667,82.9000
Simikot,सिमिकोट,29.9667,81.8167
Gulariya,गुलरिया,28.2000,81.3333
Dipayal,दिपायल,29.2608,80.9400
Mangalsen,मंगलसेन,29.1500,81.2833
Martadi,मार्तडी,29.4500,81.4833
Chainpur (Bajhang),चैनपुर (बझाङ),29.5500,81.2000
Dadeldhura,डडेल्धुरा,29.3000,80.5833
Baitadi,बैतडी,29.5333,80.4167
Darchula,दार्चुला,29.8500,80.5500`.split('\n').map(l => { const [en, ne, la, lo] = l.split(','); return [en, ne, +la, +lo, NP]; });

const world = [
  ['New Delhi','नयाँ दिल्ली',28.6139,77.2090,'Asia/Kolkata'], ['Mumbai','मुम्बई',19.0760,72.8777,'Asia/Kolkata'],
  ['Kolkata','कोलकाता',22.5726,88.3639,'Asia/Kolkata'], ['Bengaluru','बेंगलुरु',12.9716,77.5946,'Asia/Kolkata'],
  ['Darjeeling','दार्जिलिङ',27.0410,88.2663,'Asia/Kolkata'], ['Gangtok','गान्तोक',27.3389,88.6065,'Asia/Kolkata'],
  ['Varanasi','वाराणसी',25.3176,82.9739,'Asia/Kolkata'], ['Thimphu','थिम्पु',27.4728,89.6390,'Asia/Thimphu'],
  ['Dubai','दुबई',25.2048,55.2708,'Asia/Dubai'], ['Doha','दोहा',25.2854,51.5310,'Asia/Qatar'],
  ['Riyadh','रियाद',24.7136,46.6753,'Asia/Riyadh'], ['Kuwait City','कुवेत सिटी',29.3759,47.9774,'Asia/Kuwait'],
  ['Kuala Lumpur','क्वालालम्पुर',3.1390,101.6869,'Asia/Kuala_Lumpur'], ['Singapore','सिंगापुर',1.3521,103.8198,'Asia/Singapore'],
  ['Hong Kong','हङकङ',22.3193,114.1694,'Asia/Hong_Kong'], ['Tokyo','टोकियो',35.6762,139.6503,'Asia/Tokyo'],
  ['Seoul','सोल',37.5665,126.9780,'Asia/Seoul'], ['Sydney','सिड्नी',-33.8688,151.2093,'Australia/Sydney'],
  ['Melbourne','मेलबर्न',-37.8136,144.9631,'Australia/Melbourne'], ['London','लन्डन',51.5074,-0.1278,'Europe/London'],
  ['Lisbon','लिस्बन',38.7223,-9.1393,'Europe/Lisbon'], ['Berlin','बर्लिन',52.5200,13.4050,'Europe/Berlin'],
  ['New York','न्यूयोर्क',40.7128,-74.0060,'America/New_York'], ['Dallas','डलास',32.7767,-96.7970,'America/Chicago'],
  ['San Francisco','सान फ्रान्सिस्को',37.7749,-122.4194,'America/Los_Angeles'], ['Toronto','टोरन्टो',43.6532,-79.3832,'America/Toronto'],
];
export const PLACES = [...nepal, ...world].map(([en, ne, lat, lon, tz]) => ({ en, ne, lat, lon, tz }));
export function searchLocal(q) {
  const s = q.trim().toLowerCase();
  if (!s) return PLACES.slice(0, 6);
  const hit = PLACES.filter(p => p.en.toLowerCase().includes(s) || p.ne.includes(s));
  return hit.sort((a, b) => b.en.toLowerCase().startsWith(s) - a.en.toLowerCase().startsWith(s)).slice(0, 8);
}
// Optional worldwide search; only the typed place name leaves the device.
export async function searchOnline(q) {
  const r = await fetch('https://geocoding-api.open-meteo.com/v1/search?count=8&language=en&name=' + encodeURIComponent(q));
  if (!r.ok) throw new Error('search failed');
  const j = await r.json();
  return (j.results || []).filter(x => x.timezone).map(x => {
    const name = [x.name, x.admin1, x.country].filter(Boolean).join(', ');
    return { en: name, ne: name, lat: x.latitude, lon: x.longitude, tz: x.timezone };
  });
}
