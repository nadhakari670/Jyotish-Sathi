// All names and plain-language guidance. Every pair is [English, नेपाली].
const L = s => s.trim().split('\n').map(l => l.split('|'));

export const SIGNS = L(`Mesh (Aries)|मेष
Vrish (Taurus)|वृष
Mithun (Gemini)|मिथुन
Karkat (Cancer)|कर्कट
Simha (Leo)|सिंह
Kanya (Virgo)|कन्या
Tula (Libra)|तुला
Vrischik (Scorpio)|वृश्चिक
Dhanu (Sagittarius)|धनु
Makar (Capricorn)|मकर
Kumbha (Aquarius)|कुम्भ
Meen (Pisces)|मीन`);

export const SIGN_TRAITS = L(`Energetic, direct and quick to start things. Pause before reacting.|ऊर्जावान, स्पष्ट र काम सुरु गर्न अघि सर्ने। प्रतिक्रिया दिनुअघि केही बेर सोच्नुहोस्।
Steady, patient and fond of comfort and beauty. Stay open to change.|स्थिर, धैर्यवान र सुख–सौन्दर्य मन पराउने। परिवर्तनलाई स्वीकार गर्न सिक्नुहोस्।
Curious, talkative and adaptable. Finish one thing before the next.|जिज्ञासु, वाक्पटु र लचिलो। एउटा काम सकेर मात्र अर्को थाल्नुहोस्।
Caring, intuitive and attached to home. Protect your peace of mind.|स्नेही, संवेदनशील र घरपरिवारप्रेमी। मनको शान्ति जोगाउनुहोस्।
Confident, generous and a natural leader. Make room for others' views.|आत्मविश्वासी, उदार र नेतृत्व गर्ने। अरूको विचारलाई पनि स्थान दिनुहोस्।
Careful, practical and helpful. Do not be too hard on yourself.|सूक्ष्म, व्यावहारिक र सहयोगी। आफैँप्रति धेरै कठोर नहुनुहोस्।
Balanced, friendly and fair-minded. Decide in time.|सन्तुलित, मिलनसार र न्यायप्रेमी। समयमै निर्णय लिनुहोस्।
Deep, determined and private. Let go of old grudges.|गम्भीर, दृढ र गोप्य स्वभावको। पुराना रिस नपाल्नुहोस्।
Optimistic, principled and love learning. Check details before promising.|आशावादी, धार्मिक र ज्ञानप्रेमी। वचन दिनुअघि विवरण बुझ्नुहोस्।
Disciplined, hardworking and realistic. Rest is also part of duty.|अनुशासित, मेहनती र यथार्थवादी। आराम पनि कर्तव्यकै भाग हो।
Original, humane and independent. Stay close to your loved ones.|मौलिक सोचका, परोपकारी र स्वतन्त्र। आफन्तसँग नजिक रहनुहोस्।
Compassionate, imaginative and spiritual. Set clear boundaries.|दयालु, कल्पनाशील र आध्यात्मिक। आफ्नो सीमा स्पष्ट राख्नुहोस्।`);

export const PLANET = {
  Sun: ['Sun', 'सूर्य', 'Su', 'सू'], Moon: ['Moon', 'चन्द्र', 'Mo', 'चं'], Mars: ['Mars', 'मंगल', 'Ma', 'मं'],
  Mercury: ['Mercury', 'बुध', 'Me', 'बु'], Jupiter: ['Jupiter', 'बृहस्पति', 'Ju', 'गु'], Venus: ['Venus', 'शुक्र', 'Ve', 'शु'],
  Saturn: ['Saturn', 'शनि', 'Sa', 'श'], Rahu: ['Rahu', 'राहु', 'Ra', 'रा'], Ketu: ['Ketu', 'केतु', 'Ke', 'के'],
};

// Weekday and sign-lord remedies: colour, deity, mantra, charitable act.
export const GRAHA_GUIDE = {
  Sun: { color: ['Saffron / red', 'केसरी / रातो'], day: 0, deity: ['Surya Narayan', 'सूर्य नारायण'], mantra: 'ॐ सूर्याय नमः', seva: ['Offer water to the rising sun; respect your father and elders.', 'उदाउँदो सूर्यलाई जल चढाउनुहोस्; बुबा र ठूलालाई आदर गर्नुहोस्।'] },
  Moon: { color: ['White', 'सेतो'], day: 1, deity: ['Lord Shiva', 'भगवान शिव'], mantra: 'ॐ सोमाय नमः', seva: ['Care for your mother; offer water or milk at a Shiva temple.', 'आमाको सेवा गर्नुहोस्; शिवालयमा जल वा दूध चढाउनुहोस्।'] },
  Mars: { color: ['Red', 'रातो'], day: 2, deity: ['Hanuman / Ganesh', 'हनुमान / गणेश'], mantra: 'ॐ अं अंगारकाय नमः', seva: ['Exercise, help siblings, donate blood if you are fit to.', 'व्यायाम गर्नुहोस्, दाजुभाइ–दिदीबहिनीलाई सघाउनुहोस्, स्वस्थ भए रक्तदान गर्नुहोस्।'] },
  Mercury: { color: ['Green', 'हरियो'], day: 3, deity: ['Lord Vishnu', 'भगवान विष्णु'], mantra: 'ॐ बुं बुधाय नमः', seva: ['Help a student with books; speak truthfully.', 'विद्यार्थीलाई पुस्तक सहयोग गर्नुहोस्; सत्य बोल्नुहोस्।'] },
  Jupiter: { color: ['Yellow', 'पहेँलो'], day: 4, deity: ['Vishnu / your Guru', 'विष्णु / गुरु'], mantra: 'ॐ बृं बृहस्पतये नमः', seva: ['Honour teachers; share food or knowledge.', 'गुरुको सम्मान गर्नुहोस्; अन्न वा ज्ञान बाँड्नुहोस्।'] },
  Venus: { color: ['White / pink', 'सेतो / गुलाबी'], day: 5, deity: ['Goddess Lakshmi', 'देवी लक्ष्मी'], mantra: 'ॐ शुं शुक्राय नमः', seva: ['Keep your home clean; respect women and artists.', 'घर सफा राख्नुहोस्; नारी र कलाकारको सम्मान गर्नुहोस्।'] },
  Saturn: { color: ['Dark blue / black', 'गाढा नीलो / कालो'], day: 6, deity: ['Shani Dev / Hanuman', 'शनिदेव / हनुमान'], mantra: 'ॐ शं शनैश्चराय नमः', seva: ['Help workers, the elderly and the needy; be punctual.', 'श्रमिक, वृद्ध र असहायलाई सहयोग गर्नुहोस्; समयको पालना गर्नुहोस्।'] },
};

export const DASHA_TEXT = {
  Sun: ['A time for responsibility, recognition and self-confidence. Keep ego in check.', 'जिम्मेवारी, पहिचान र आत्मविश्वासको समय। अहङ्कारबाट बच्नुहोस्।'],
  Moon: ['Feelings, family, travel and public contact come forward. Care for your mind.', 'भावना, परिवार, यात्रा र जनसम्पर्क अघि आउने समय। मनको ख्याल राख्नुहोस्।'],
  Mars: ['High energy for action, property and competition. Avoid haste and quarrels.', 'पराक्रम, जग्गाजमिन र प्रतिस्पर्धाको समय। हतार र झगडाबाट टाढा रहनुहोस्।'],
  Mercury: ['Good for study, trade, writing and communication. Plan carefully.', 'अध्ययन, व्यापार, लेखन र सञ्चारका लागि उपयुक्त। योजना बनाएर चल्नुहोस्।'],
  Jupiter: ['Growth in wisdom, family and dharma. Share what you gain.', 'ज्ञान, परिवार र धर्ममा वृद्धि हुने समय। पाएको कुरा बाँड्नुहोस्।'],
  Venus: ['Relationships, art, comfort and vehicles are highlighted. Spend wisely.', 'सम्बन्ध, कला, सुखसुविधा र सवारीको समय। विवेकले खर्च गर्नुहोस्।'],
  Saturn: ['Slow, serious work that rewards patience and honesty.', 'ढिलो तर गम्भीर कर्मको समय; धैर्य र इमानदारीले फल दिन्छ।'],
  Rahu: ['Ambition, new places and sudden change. Stay grounded and avoid shortcuts.', 'महत्त्वाकांक्षा, नयाँ ठाउँ र आकस्मिक परिवर्तन। छोटो बाटो नखोज्नुहोस्।'],
  Ketu: ['Reflection, detachment and spiritual interest. Simplify life.', 'आत्मचिन्तन, वैराग्य र आध्यात्मिक रुचिको समय। जीवन सरल राख्नुहोस्।'],
};

export const NAKSHATRAS = L(`Ashwini|अश्विनी
Bharani|भरणी
Krittika|कृत्तिका
Rohini|रोहिणी
Mrigashira|मृगशिरा
Ardra|आर्द्रा
Punarvasu|पुनर्वसु
Pushya|पुष्य
Ashlesha|आश्लेषा
Magha|मघा
Purva Phalguni|पूर्वा फाल्गुनी
Uttara Phalguni|उत्तरा फाल्गुनी
Hasta|हस्त
Chitra|चित्रा
Swati|स्वाती
Vishakha|विशाखा
Anuradha|अनुराधा
Jyeshtha|ज्येष्ठा
Mula|मूल
Purva Ashadha|पूर्वाषाढा
Uttara Ashadha|उत्तराषाढा
Shravana|श्रवण
Dhanishta|धनिष्ठा
Shatabhisha|शतभिषा
Purva Bhadrapada|पूर्वभाद्रपदा
Uttara Bhadrapada|उत्तरभाद्रपदा
Revati|रेवती`);

// Naming syllables per pada (नामाक्षर)
export const SYLLABLES = `चु चे चो ला|ली लू ले लो|अ ई उ ए|ओ वा वी वू|वे वो का की|कु घ ङ छ|के को हा ही|हु हे हो डा|डी डू डे डो|मा मी मू मे|मो टा टी टू|टे टो पा पी|पू ष ण ठ|पे पो रा री|रू रे रो ता|ती तू ते तो|ना नी नू ने|नो या यी यू|ये यो भा भी|भू धा फा ढा|भे भो जा जी|खी खू खे खो|गा गी गू गे|गो सा सी सू|से सो दा दी|दू थ झ ञ|दे दो चा ची`.split('|').map(s => s.split(' '));
export const SYLLABLES_EN = `Chu Che Cho La|Li Lu Le Lo|A I U E|O Va Vi Vu|Ve Vo Ka Ki|Ku Gha Nga Chha|Ke Ko Ha Hi|Hu He Ho Da|Di Du De Do|Ma Mi Mu Me|Mo Ta Ti Tu|Te To Pa Pi|Pu Sha Na Tha|Pe Po Ra Ri|Ru Re Ro Ta|Ti Tu Te To|Na Ni Nu Ne|No Ya Yi Yu|Ye Yo Bha Bhi|Bhu Dha Pha Dha|Bhe Bho Ja Ji|Khi Khu Khe Kho|Ga Gi Gu Ge|Go Sa Si Su|Se So Da Di|Du Tha Jha Nya|De Do Cha Chi`.split('|').map(s => s.split(' '));

const TITHI15 = L(`Pratipada|प्रतिपदा
Dwitiya|द्वितीया
Tritiya|तृतीया
Chaturthi|चतुर्थी
Panchami|पञ्चमी
Shashthi|षष्ठी
Saptami|सप्तमी
Ashtami|अष्टमी
Navami|नवमी
Dashami|दशमी
Ekadashi|एकादशी
Dwadashi|द्वादशी
Trayodashi|त्रयोदशी
Chaturdashi|चतुर्दशी`);
export const tithiName = (i, lang) => {
  const x = lang === 'ne' ? 1 : 0;
  const paksha = i < 15 ? ['Shukla', 'शुक्ल'][x] : ['Krishna', 'कृष्ण'][x];
  const n = i === 14 ? ['Purnima', 'पूर्णिमा'][x] : i === 29 ? ['Aunsi (Amavasya)', 'औँसी'][x] : TITHI15[i % 15][x];
  return `${paksha} ${n}`;
};
export const YOGAS = L(`Vishkambha|विष्कम्भ
Priti|प्रीति
Ayushman|आयुष्मान्
Saubhagya|सौभाग्य
Shobhana|शोभन
Atiganda|अतिगण्ड
Sukarma|सुकर्मा
Dhriti|धृति
Shula|शूल
Ganda|गण्ड
Vriddhi|वृद्धि
Dhruva|ध्रुव
Vyaghata|व्याघात
Harshana|हर्षण
Vajra|वज्र
Siddhi|सिद्धि
Vyatipata|व्यतीपात
Variyan|वरीयान्
Parigha|परिघ
Shiva|शिव
Siddha|सिद्ध
Sadhya|साध्य
Shubha|शुभ
Shukla|शुक्ल
Brahma|ब्रह्म
Indra|ऐन्द्र
Vaidhriti|वैधृति`);
export const KARANAS = L(`Bava|बव
Balava|बालव
Kaulava|कौलव
Taitila|तैतिल
Gara|गर
Vanija|वणिज
Vishti (Bhadra)|विष्टि (भद्रा)
Shakuni|शकुनि
Chatushpada|चतुष्पाद
Naga|नाग
Kimstughna|किंस्तुघ्न`);
export const WEEKDAYS = L(`Sunday|आइतबार
Monday|सोमबार
Tuesday|मंगलबार
Wednesday|बुधबार
Thursday|बिहीबार
Friday|शुक्रबार
Saturday|शनिबार`);
export const BS_MONTH_NAMES = L(`Baisakh|वैशाख
Jestha|जेठ
Asar|असार
Shrawan|साउन
Bhadra|भदौ
Ashwin|असोज
Kartik|कात्तिक
Mangsir|मंसिर
Poush|पुस
Magh|माघ
Falgun|फागुन
Chaitra|चैत`);
export const AD_MONTH_NAMES = L(`January|जनवरी
February|फेब्रुअरी
March|मार्च
April|अप्रिल
May|मे
June|जुन
July|जुलाई
August|अगस्ट
September|सेप्टेम्बर
October|अक्टोबर
November|नोभेम्बर
December|डिसेम्बर`);
export const TARA = L(`Janma|जन्म
Sampat|सम्पत्
Vipat|विपत्
Kshema|क्षेम
Pratyari|प्रत्यरि
Sadhaka|साधक
Vadha|वध
Mitra|मित्र
Parama Mitra|अतिमित्र`);

export const DAY_TEXT = {
  good: [['Supportive day', 'अनुकूल दिन'], ['A good day to move important work forward, meet people and begin small new tasks.', 'महत्त्वपूर्ण काम अघि बढाउन, भेटघाट गर्न र साना नयाँ काम थाल्न राम्रो दिन।']],
  mixed: [['Balanced day', 'मध्यम दिन'], ['Routine work goes fine. Think twice before big commitments.', 'दैनिक काम सहज हुन्छ। ठूला निर्णय गर्नुअघि दोहोर्‍याएर सोच्नुहोस्।']],
  care: [['Go gently', 'सावधानीको दिन'], ['Keep the day simple: speak calmly, avoid risk and make time for prayer or quiet.', 'दिन सरल राख्नुहोस्: शान्त बोल्नुहोस्, जोखिम नलिनुहोस्, पूजा वा ध्यानका लागि समय निकाल्नुहोस्।']],
};
export const HOUSE_THEMES = L(`Self and health|स्वयं र स्वास्थ्य
Money and family speech|धन र कुटुम्ब
Courage and siblings|पराक्रम र भाइबहिनी
Home and mother|घर र आमा
Children and learning|सन्तान र विद्या
Obstacles and service|रोग, ऋण र सेवा
Partnership and marriage|विवाह र साझेदारी
Change and caution|आयु र परिवर्तन
Fortune and dharma|भाग्य र धर्म
Career and action|कर्म र पेशा
Gains and friends|लाभ र मित्र
Expense and rest|व्यय र विश्राम`);

export const KOOTA = {
  varna: [['Varna', 'वर्ण'], ['Work temperament', 'कर्म स्वभाव']], vashya: [['Vashya', 'वश्य'], ['Mutual influence', 'परस्पर प्रभाव']],
  tara: [['Tara', 'तारा'], ['Wellbeing', 'कल्याण']], yoni: [['Yoni', 'योनि'], ['Physical harmony', 'शारीरिक मेल']],
  maitri: [['Graha Maitri', 'ग्रह मैत्री'], ['Friendship of minds', 'मानसिक मित्रता']], gana: [['Gana', 'गण'], ['Nature', 'स्वभाव']],
  bhakoot: [['Bhakoot', 'भकुट'], ['Family and prosperity', 'परिवार र समृद्धि']], nadi: [['Nadi', 'नाडी'], ['Health and children', 'स्वास्थ्य र सन्तान']],
};
