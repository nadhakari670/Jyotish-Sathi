// Plain-language reading of each planet: what it stands for + sign style + house area + strength.
// Every pair is [English, नेपाली].
import { SIGNS, PLANET, HOUSE_THEMES } from './content.js';

export const UI = {
  title: ['What your planets mean', 'तपाईंका ग्रहको अर्थ'],
  intro: ['Tap a planet to read it. These are tendencies to reflect on, not fixed outcomes. The whole chart, dasha and your own effort all matter.', 'पढ्न ग्रहमा थिच्नुहोस्। यी निश्चित फल होइनन्, मनन गर्नुपर्ने प्रवृत्ति मात्र हुन्। पूरा कुण्डली, दशा र आफ्नै कर्मको पनि महत्त्व हुन्छ।'],
  stands: ['What it stands for', 'यसले के जनाउँछ'], style: ['How it behaves in you', 'तपाईंमा यसको व्यवहार'], area: ['Where it shows in life', 'जीवनको कुन क्षेत्रमा देखिन्छ'],
  strength: ['Strength', 'बल'], tip: ['A helpful habit', 'सहयोगी बानी'],
  unsure: ['The Moon’s sign is uncertain for your birth time, so read this one with care.', 'जन्म समय अनुसार चन्द्र राशि निश्चित छैन, त्यसैले यसलाई सावधानीसाथ पढ्नुहोस्।'],
  daySign: ['Your birth time is unknown. Signs are estimates and houses are not shown.', 'जन्म समय थाहा नभएकाले राशि अनुमानित हुन् र भाव देखाइएको छैन।'],
};

const MEANING = {
  Sun: [['Your sense of self, confidence, father and authority.', 'आत्मबल, आत्मविश्वास, पिता र अधिकार।'], ['Start the day early and keep your word.', 'बिहान चाँडै उठ्नुहोस् र वचन पूरा गर्नुहोस्।']],
  Moon: [['Your mind, emotions, mother and comfort.', 'मन, भावना, माता र सुख।'], ['Sleep well and make time for quiet.', 'पर्याप्त निद्रा लिनुहोस् र शान्त समय निकाल्नुहोस्।']],
  Mars: [['Energy, courage, anger, siblings and property.', 'ऊर्जा, साहस, रिस, भाइबहिनी र जग्गाजमिन।'], ['Use your energy in exercise before it turns into anger.', 'रिस बन्नुअघि ऊर्जालाई व्यायाममा लगाउनुहोस्।']],
  Mercury: [['Thinking, speech, learning and business sense.', 'बुद्धि, वाणी, विद्या र व्यापारिक सीप।'], ['Read, write and check facts before speaking.', 'पढ्ने–लेख्ने गर्नुहोस् र बोल्नुअघि तथ्य जाँच्नुहोस्।']],
  Jupiter: [['Wisdom, faith, teachers, children and growth.', 'ज्ञान, आस्था, गुरु, सन्तान र उन्नति।'], ['Keep learning and share what you know.', 'सिक्दै रहनुहोस् र जानेको बाँड्नुहोस्।']],
  Venus: [['Love, relationships, beauty, art and comforts.', 'प्रेम, सम्बन्ध, सौन्दर्य, कला र सुखसुविधा।'], ['Show appreciation to the people close to you.', 'नजिकका मानिसप्रति कृतज्ञता देखाउनुहोस्।']],
  Saturn: [['Discipline, duty, patience, work and delays.', 'अनुशासन, कर्तव्य, धैर्य, परिश्रम र ढिलाइ।'], ['Build small daily routines and stay with them.', 'साना दैनिक नियम बनाएर निरन्तरता दिनुहोस्।']],
  Rahu: [['Ambition, desire, foreign things and the unfamiliar.', 'महत्त्वाकांक्षा, चाहना, विदेश र नौलो कुरा।'], ['Pause before shortcuts and big temptations.', 'छोटो बाटो र ठूलो लोभअघि रोकिएर सोच्नुहोस्।']],
  Ketu: [['Detachment, intuition, past habits and spirituality.', 'वैराग्य, अन्तर्ज्ञान, पुराना संस्कार र अध्यात्म।'], ['Meditate, and stay connected to practical duties.', 'ध्यान गर्नुहोस् र व्यावहारिक कर्तव्यसँग जोडिइरहनुहोस्।']],
};

// How a planet tends to express itself in each sign, Mesh → Meen.
const SIGN_STYLE = [
  ['boldly and quickly, preferring to lead', 'साहसी र छिटो ढङ्गले, अगुवाइ रुचाउँदै'],
  ['steadily and practically, valuing security', 'स्थिर र व्यावहारिक ढङ्गले, सुरक्षालाई महत्त्व दिँदै'],
  ['curiously and flexibly, through talk and ideas', 'जिज्ञासु र लचिलो ढङ्गले, कुराकानी र विचारमार्फत'],
  ['sensitively and protectively, led by feeling', 'संवेदनशील र संरक्षक ढङ्गले, भावनाबाट प्रेरित भई'],
  ['confidently and generously, wishing to be seen', 'आत्मविश्वास र उदारताका साथ, पहिचान खोज्दै'],
  ['carefully and analytically, with an eye for detail', 'सावधान र विश्लेषणात्मक ढङ्गले, सूक्ष्म कुरा केलाउँदै'],
  ['cooperatively and fairly, seeking balance', 'सहकार्य र न्यायका साथ, सन्तुलन खोज्दै'],
  ['intensely and privately, going deep', 'गहिरो र गोप्य ढङ्गले, पूरै डुबेर'],
  ['hopefully and openly, guided by principles', 'आशावादी र खुला ढङ्गले, सिद्धान्तअनुसार'],
  ['patiently and seriously, working toward goals', 'धैर्य र गम्भीरताका साथ, लक्ष्यतर्फ मेहनत गर्दै'],
  ['independently and thoughtfully, with others in mind', 'स्वतन्त्र र विचारशील ढङ्गले, समाजलाई सम्झँदै'],
  ['gently and imaginatively, with compassion', 'कोमल र कल्पनाशील ढङ्गले, करुणाका साथ'],
];

// Sign index of exaltation and own signs. Debilitation is the 7th from exaltation.
const EXALT = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6 };
const OWN = { Sun: [4], Moon: [3], Mars: [0, 7], Mercury: [2, 5], Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10] };

export function dignity(name, sign) {
  if (!(name in EXALT)) return null;
  if (sign === EXALT[name]) return 'exalted';
  if (sign === (EXALT[name] + 6) % 12) return 'debilitated';
  return OWN[name].includes(sign) ? 'own' : 'neutral';
}
export const DIGNITY = {
  exalted: [['Exalted', 'उच्च'], ['Traditionally very strong: these qualities tend to come easily.', 'परम्पराअनुसार अति बलियो: यी गुण सहजै प्रकट हुन सक्छन्।']],
  own: [['Own sign', 'स्वराशि'], ['Comfortable and steady in its own sign.', 'आफ्नै राशिमा सहज र स्थिर।']],
  debilitated: [['Debilitated', 'नीच'], ['These qualities may need conscious effort. It is not a bad omen, and other factors can cancel it.', 'यी गुणका लागि सचेत प्रयास चाहिन सक्छ। यो अशुभ संकेत होइन; अन्य योगले यसलाई भंग गर्न सक्छन्।']],
  neutral: [['Ordinary', 'सामान्य'], ['Neither specially strong nor weak by sign.', 'राशिका आधारमा विशेष बलियो वा कमजोर होइन।']],
};
const RETRO = ['Retrograde: its themes are often turned inward and revisited before they settle.', 'वक्री: यसका विषय भित्रतिर फर्किने र पटक–पटक दोहोरिएर मात्र टुङ्गिने मानिन्छ।'];

export function readPlanet(name, p, lang, withHouse) {
  const i = lang === 'ne' ? 1 : 0;
  const who = PLANET[name][i], sign = SIGNS[p.sign][i];
  const out = {
    stands: MEANING[name][0][i],
    style: i ? `${who} ${sign} राशिमा छ। यसका गुण ${SIGN_STYLE[p.sign][1]} प्रकट हुन्छन्।`
             : `${who} is in ${sign}. Its qualities tend to show ${SIGN_STYLE[p.sign][0]}.`,
    tip: MEANING[name][1][i],
  };
  if (withHouse) {
    const area = HOUSE_THEMES[p.house - 1][i];
    out.area = i ? `${area}: यो ग्रहको प्रभाव जीवनको यस क्षेत्रमा बढी देखिन सक्छ।`
                 : `${area}: this planet’s influence is likely to be felt most here.`;
  }
  const d = dignity(name, p.sign);
  if (d) { out.badge = d === 'neutral' ? null : DIGNITY[d][0][i]; out.tone = d === 'debilitated' ? 'warn' : 'ok'; out.strength = DIGNITY[d][1][i]; }
  // Rahu and Ketu are always retrograde, so it is not worth pointing out.
  if (p.retro && name !== 'Rahu' && name !== 'Ketu') out.strength = `${out.strength ? out.strength + ' ' : ''}${RETRO[i]}`;
  return out;
}
