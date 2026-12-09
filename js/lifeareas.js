// Life-area guidance (Margadarshan): education, job, business, money, love, family, children, health, abroad, dharma.
// Each area uses key houses, their lords, occupants and natural significators (karakas). Pairs are [English, नेपाली].
import { SIGNS, PLANET, HOUSE_THEMES } from './content.js';
import { SIGN_LORDS, houseFrom } from './astro.js';
import { dignity, DIGNITY } from './interpret.js';
import { num } from './i18n.js';

export const UI = {
  title: ['Life areas', 'जीवनका क्षेत्र'],
  intro: ['Tap an area for a detailed reading built from your chart: its houses, their lords, planets placed there and your current dasha. These are tendencies to reflect on, not fixed outcomes.', 'आफ्नो कुण्डलीका भाव, स्वामी, त्यहाँ बसेका ग्रह र अहिलेको दशाका आधारमा विस्तृत पढ्न क्षेत्रमा थिच्नुहोस्। यी मनन गर्ने प्रवृत्ति हुन्, निश्चित फल होइनन्।'],
  noTime: ['Birth time unknown: houses are counted from your Moon sign (Chandra Lagna), a traditional fallback. Readings are less precise.', 'जन्म समय थाहा नभएकाले भाव चन्द्र राशिबाट (चन्द्र लग्न) गनिएको छ। यो परम्परागत विकल्प हो; पढाइ कम सटीक हुन्छ।'],
  lagnaUnsure: ['Your lagna is uncertain for your birth time, so house-based readings may change. Confirm the time if you can.', 'जन्म समयअनुसार लग्न निश्चित छैन, त्यसैले भावमा आधारित पढाइ फरक पर्न सक्छ। सकेसम्म समय पुष्टि गर्नुहोस्।'],
  covers: ['What this covers', 'यसले के समेट्छ'], shows: ['What your chart shows', 'तपाईंको कुण्डलीले के देखाउँछ'], period: ['Current period', 'अहिलेको दशा'], advice: ['Guidance', 'मार्गदर्शन'],
  health: ['Health notes are general traditional themes, not medical advice. Please see a doctor for any health concern.', 'स्वास्थ्यसम्बन्धी कुरा सामान्य परम्परागत विषय मात्र हुन्, चिकित्सा सल्लाह होइनन्। कुनै समस्या भए चिकित्सकसँग देखाउनुहोस्।'],
  end: ['Astrology offers a reflection, not a verdict. Your choices, effort and good counsel matter most. For major decisions, consult a qualified astrologer.', 'ज्योतिषले मनन गर्ने आधार दिन्छ, फैसला होइन। तपाईंको निर्णय, प्रयास र असल सल्लाह नै सबैभन्दा महत्त्वपूर्ण हुन्। ठूला निर्णयमा योग्य ज्योतिषीसँग परामर्श गर्नुहोस्।'],
};

const LEVEL = {
  strong: [['Well supported', 'अनुकूल'], ['Overall this area looks well supported in your chart. Act steadily on the opportunities, because support works best together with effort.', 'तपाईंको कुण्डलीमा यो क्षेत्र समग्रमा अनुकूल देखिन्छ। अवसरमा निरन्तर लाग्नुहोस्, किनकि सहयोग प्रयाससँग मिल्दा नै फल दिन्छ।'], 'ok'],
  steady: [['Steady', 'स्थिर'], ['Results come through steady effort. Nothing major blocks this area, though it will not run on its own.', 'निरन्तर प्रयासले फल दिन्छ। ठूलो अवरोध देखिँदैन, तर आफैँ सहज चल्ने पनि होइन।'], ''],
  mixed: [['Mixed', 'मिश्रित'], ['Some factors help and others ask for patience. Plan carefully and choose your timing well.', 'केही कुराले सहयोग गर्छन् र केहीले धैर्य माग्छन्। सोचविचार गरी योजना बनाउनुहोस् र समय राम्ररी रोज्नुहोस्।'], 'warn'],
  care: [['Needs care', 'सावधानी'], ['This area asks for extra care and patience. These are tendencies, not fixed outcomes: steady effort, good counsel and the practices below make a real difference.', 'यो क्षेत्रमा विशेष सावधानी र धैर्य चाहिन्छ। यी प्रवृत्ति मात्र हुन्, निश्चित परिणाम होइनन्: निरन्तर प्रयास, असल सल्लाह र तलका उपायले साँच्चै फरक पार्छ।'], 'warn'],
};

// Planet order for the 9-item "flav" lists below: Sun Moon Mars Mercury Jupiter Venus Saturn Rahu Ketu.
const ORDER = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];

export const AREAS = [
  { key: 'education', cuts: [-1, 2.5, 6], houses: [5, 4], flavHouse: 5, karakas: ['Jupiter', 'Mercury'],
    name: ['Education and learning', 'शिक्षा र विद्या'],
    covers: ['Studies, exams, memory, intelligence and the subjects you naturally do best in.', 'अध्ययन, परीक्षा, स्मरणशक्ति, बुद्धि र तपाईंले स्वाभाविक रूपमा राम्रो गर्ने विषय।'],
    flavTitle: ['Subjects that suit you', 'तपाईंलाई मिल्ने विषय'],
    flav: [
      ['Leadership, administration, public service exams, medicine and science.', 'नेतृत्व, प्रशासन, लोकसेवा परीक्षा, चिकित्सा र विज्ञान।'],
      ['Subjects about people and care: nursing, teaching, psychology, hospitality and languages.', 'मानिस र सेवासँग जोडिएका विषय: नर्सिङ, शिक्षण, मनोविज्ञान, आतिथ्य र भाषा।'],
      ['Engineering, technical trades, surveying, police or army preparation and sports science.', 'इन्जिनियरिङ, प्राविधिक सीप, सर्भे, प्रहरी–सेना तयारी र खेलकुद विज्ञान।'],
      ['Commerce, accounting, IT, mathematics, writing and communication.', 'वाणिज्य, लेखा, सूचना प्रविधि, गणित, लेखन र सञ्चार।'],
      ['Law, teaching, finance, philosophy, Sanskrit and higher studies.', 'कानुन, शिक्षण, वित्त, दर्शन, संस्कृत र उच्च शिक्षा।'],
      ['Design, arts, music, fashion, media and hospitality.', 'डिजाइन, कला, सङ्गीत, फेसन, सञ्चार माध्यम र आतिथ्य।'],
      ['Subjects that need long, patient study: civil work, geology, history and labour law.', 'लामो धैर्य चाहिने विषय: निर्माण, भूगर्भ, इतिहास र श्रम कानुन।'],
      ['Study abroad, new technology, computing and research in unconventional fields.', 'विदेश अध्ययन, नयाँ प्रविधि, कम्प्युटर र नौलो क्षेत्रको अनुसन्धान।'],
      ['Research, spirituality, Ayurveda, astrology and deep specialisation.', 'अनुसन्धान, अध्यात्म, आयुर्वेद, ज्योतिष र गहिरो विशेषज्ञता।']],
    tips: [
      ['Study at a fixed time every day. Wednesday and Thursday are good days to begin a new course or book.', 'हरेक दिन निश्चित समयमा पढ्नुहोस्। बुधबार र बिहीबार नयाँ कोर्स वा पुस्तक थाल्न राम्रा दिन हुन्।'],
      ['Choose subjects by real interest, then add one practical skill alongside.', 'साँचो रुचिअनुसार विषय रोज्नुहोस्, साथमा एउटा व्यावहारिक सीप पनि जोड्नुहोस्।'],
      ['Respect your teachers, keep notes and revise regularly instead of only before exams.', 'गुरुको सम्मान गर्नुहोस्, नोट राख्नुहोस् र परीक्षा नजिक मात्र होइन, नियमित दोहोर्‍याउनुहोस्।']] },

  { key: 'career', cuts: [0.5, 4, 7], houses: [10, 6], flavHouse: 10, karakas: ['Saturn', 'Sun'],
    name: ['Corporate job and career', 'जागिर र करिअर'],
    covers: ['Employment, office life, bosses and colleagues, promotion, reputation and public standing.', 'रोजगार, कार्यालय जीवन, माथिल्लो अधिकारी र सहकर्मी, बढुवा, प्रतिष्ठा र समाजमा स्थान।'],
    flavTitle: ['Kinds of work that suit you', 'तपाईंलाई मिल्ने काम'],
    flav: [
      ['Leadership, government, administration and roles with authority.', 'नेतृत्व, सरकारी सेवा, प्रशासन र अधिकारयुक्त भूमिका।'],
      ['Public-facing and caring work: health care, hospitality, food, education and travel.', 'जनसम्पर्क र सेवाका काम: स्वास्थ्य सेवा, आतिथ्य, खाद्य, शिक्षा र यात्रा।'],
      ['Technical and action-oriented work: engineering, construction, security, surgery and sports.', 'प्राविधिक र कर्मप्रधान काम: इन्जिनियरिङ, निर्माण, सुरक्षा, शल्यचिकित्सा र खेलकुद।'],
      ['Communication and analysis: IT, accounts, banking, media, consulting and sales.', 'सञ्चार र विश्लेषण: आईटी, लेखा, बैंकिङ, मिडिया, परामर्श र बिक्री।'],
      ['Advisory and guiding roles: teaching, law, finance, banking, management and NGOs.', 'सल्लाह र मार्गदर्शनका भूमिका: शिक्षण, कानुन, वित्त, बैंकिङ, व्यवस्थापन र गैरसरकारी संस्था।'],
      ['Creative and client-facing work: design, marketing, hospitality, luxury and entertainment.', 'सिर्जनात्मक र ग्राहकसँग जोडिएका काम: डिजाइन, मार्केटिङ, आतिथ्य, विलासिता र मनोरञ्जन।'],
      ['Structured, long-term work: operations, manufacturing, civil service and labour management.', 'व्यवस्थित र दीर्घकालीन काम: सञ्चालन, उत्पादन, निजामती सेवा र श्रम व्यवस्थापन।'],
      ['Modern, foreign or technology-driven work: multinational firms, IT, aviation, export and media.', 'आधुनिक, विदेशी वा प्रविधिमुखी काम: बहुराष्ट्रिय कम्पनी, आईटी, उड्डयन, निर्यात र मिडिया।'],
      ['Specialist, behind-the-scenes or research roles: analysis, technical support and healing.', 'विशेषज्ञ, पर्दापछाडिका वा अनुसन्धानका भूमिका: विश्लेषण, प्राविधिक सहयोग र उपचार।']],
    tips: [
      ['Match your role to the strengths above. Avoid quitting in haste during a difficult dasha or transit.', 'माथिका गुणसँग मिल्ने भूमिका रोज्नुहोस्। कठिन दशा वा गोचरमा हतारमा जागिर नछोड्नुहोस्।'],
      ['Build credibility slowly: punctuality, honesty and steady output matter more than quick shine.', 'विश्वसनीयता बिस्तारै बनाउनुहोस्: समयपालन, इमानदारी र निरन्तर काम छिटो चम्किनुभन्दा बढी महत्त्वपूर्ण हुन्छन्।'],
      ['Learn one new skill each year and keep a mentor you trust.', 'हरेक वर्ष एउटा नयाँ सीप सिक्नुहोस् र भरोसायोग्य मार्गदर्शक राख्नुहोस्।']] },

  { key: 'business', cuts: [0.5, 4, 8], houses: [10, 11, 7], flavHouse: 11, karakas: ['Mercury'],
    name: ['Business', 'व्यापार–व्यवसाय'],
    covers: ['Self-employment, trade, partnerships, and how a venture earns and grows.', 'स्वरोजगार, व्यापार, साझेदारी र व्यवसायले कसरी कमाउँछ र बढ्छ।'],
    flavTitle: ['Business lines that suit you', 'तपाईंलाई मिल्ने व्यवसाय'],
    flav: [
      ['Government contracts, medicine, power and energy, gold and leadership consulting.', 'सरकारी ठेक्का, औषधि, ऊर्जा, सुन र नेतृत्व परामर्श।'],
      ['Food, dairy, hotels, travel, retail and anything that serves the public daily.', 'खाद्य, डेरी, होटल, यात्रा, खुद्रा र जनताको दैनिक सेवा।'],
      ['Construction, real estate, machinery, hardware, security and restaurants.', 'निर्माण, घरजग्गा, मेसिनरी, हार्डवेयर, सुरक्षा र रेस्टुरेन्ट।'],
      ['Trading, IT services, printing, accounting, communication and online business.', 'व्यापार, आईटी सेवा, छपाइ, लेखा, सञ्चार र अनलाइन व्यवसाय।'],
      ['Finance, education, consulting, publishing and religious or cultural goods.', 'वित्त, शिक्षा, परामर्श, प्रकाशन र धार्मिक–सांस्कृतिक सामग्री।'],
      ['Fashion, cosmetics, hospitality, vehicles, art and entertainment.', 'फेसन, सौन्दर्य सामग्री, आतिथ्य, सवारी, कला र मनोरञ्जन।'],
      ['Manufacturing, agriculture, mining, transport and steady long-term enterprises.', 'उत्पादन, कृषि, खानी, ढुवानी र स्थिर दीर्घकालीन उद्यम।'],
      ['Import–export, foreign trade, technology start-ups, media and unconventional ventures.', 'आयात–निर्यात, विदेशी व्यापार, प्रविधि स्टार्टअप, मिडिया र नौलो प्रकृतिका उद्यम।'],
      ['Niche or specialist services, software, healing and research-based work.', 'विशेष क्षेत्रका सेवा, सफ्टवेयर, उपचार र अनुसन्धानमा आधारित काम।']],
    tips: [
      ['Start small, keep clean accounts and never mix personal money with business money.', 'सानोबाट सुरु गर्नुहोस्, हिसाबकिताब सफा राख्नुहोस् र व्यक्तिगत र व्यावसायिक पैसा नमिसाउनुहोस्।'],
      ['Choose partners carefully and put every agreement in writing.', 'साझेदार ध्यान दिएर रोज्नुहोस् र हरेक सम्झौता लिखित गर्नुहोस्।'],
      ['Open new ventures on favourable days using the Today tab, and avoid Rahu Kaal.', 'आजको पञ्चाङ्ग हेरेर शुभ दिनमा नयाँ काम थाल्नुहोस् र राहुकाल नजिक नगर्नुहोस्।']] },

  { key: 'wealth', cuts: [0, 3.5, 6.5], houses: [2, 11], flavHouse: 2, karakas: ['Jupiter', 'Venus'],
    name: ['Money and savings', 'धन र बचत'],
    covers: ['Earning, saving, family wealth, and how well money stays with you.', 'आम्दानी, बचत, पारिवारिक सम्पत्ति र पैसा कत्तिको टिक्छ भन्ने कुरा।'],
    flavTitle: ['How money tends to come and stay', 'धन कसरी आउँछ र टिक्छ'],
    flav: [
      ['Through authority, government links or support from the father’s side.', 'अधिकार, सरकारी सम्बन्ध वा पिताको पक्षबाट सहयोगमार्फत।'],
      ['Through public dealing, food, travel and care; income may rise and fall like the Moon.', 'जनसम्पर्क, खाद्य, यात्रा र सेवामार्फत; आम्दानी चन्द्रमा जस्तै घटबढ हुन सक्छ।'],
      ['Through property, technical skill or competitive effort; spend with control.', 'जग्गाजमिन, प्राविधिक सीप वा प्रतिस्पर्धात्मक प्रयासमार्फत; खर्चमा नियन्त्रण चाहिन्छ।'],
      ['Through trade, skills and communication, often from several small sources.', 'व्यापार, सीप र सञ्चारमार्फत, प्रायः धेरै साना स्रोतबाट।'],
      ['Through knowledge, advice and finance; growth is usually steady and respected.', 'ज्ञान, सल्लाह र वित्तमार्फत; वृद्धि सामान्यतया स्थिर र सम्मानित हुन्छ।'],
      ['Through creativity, comfort-related services and partnerships.', 'सिर्जनशीलता, सुखसुविधासँग जोडिएका सेवा र साझेदारीमार्फत।'],
      ['Through sustained hard work; money builds slowly but lasts.', 'निरन्तर परिश्रममार्फत; धन बिस्तारै जम्मा हुन्छ तर टिक्छ।'],
      ['Through foreign, technology or unusual routes; large swings are possible, so keep reserves.', 'विदेश, प्रविधि वा असामान्य बाटोबाट; ठूलो घटबढ सम्भव छ, त्यसैले सञ्चिति राख्नुहोस्।'],
      ['Through specialised or spiritual work; money may matter less to you than meaning.', 'विशेषज्ञ वा आध्यात्मिक कामबाट; तपाईंलाई धनभन्दा अर्थपूर्णता बढी महत्त्वपूर्ण हुन सक्छ।']],
    tips: [
      ['Save a fixed share first, before spending. Avoid loans for show or speculation.', 'पहिले निश्चित अंश बचत गर्नुहोस्, त्यसपछि खर्च। देखावा वा सट्टाका लागि ऋण नलिनुहोस्।'],
      ['Grow wealth slowly across savings, gold, land and your own skills.', 'बचत, सुन, जग्गा र आफ्नै सीपमा बिस्तारै सम्पत्ति बढाउनुहोस्।'],
      ['Give a little regularly. Charity builds the habit of abundance.', 'नियमित थोरै दान गर्नुहोस्। दानले समृद्धिको बानी बसाल्छ।']] },

  { key: 'relationships', cuts: [-1, 2.5, 5.5], houses: [7, 5], flavHouse: 7, karakas: ['Venus'],
    name: ['Love and marriage', 'प्रेम र वैवाहिक जीवन'],
    covers: ['Romance, marriage, the nature of your partner and how the bond grows.', 'प्रेम, विवाह, जीवनसाथीको स्वभाव र सम्बन्ध कसरी बढ्छ भन्ने कुरा।'],
    flavTitle: ['Partner and relationship style', 'जीवनसाथी र सम्बन्धको स्वरूप'],
    flav: [
      ['A confident, dignified partner with leadership qualities. Watch out for ego clashes.', 'आत्मविश्वासी, मर्यादित र नेतृत्व गुण भएको साथी। अहङ्कारको टकराबबाट बच्नुहोस्।'],
      ['A caring, emotional and family-minded partner. Moods may swing, so be gentle.', 'स्नेही, भावुक र परिवारमुखी साथी। मन बदलिन सक्छ, त्यसैले कोमल रहनुहोस्।'],
      ['An energetic, direct partner. Passion is strong, so handle arguments calmly.', 'ऊर्जावान र स्पष्टवक्ता साथी। भावना तीव्र हुन्छ, त्यसैले विवाद शान्तसँग सम्हाल्नुहोस्।'],
      ['A youthful, talkative and intelligent partner. Friendship and conversation hold the bond.', 'युवा स्वभावको, वाक्पटु र बुद्धिमान साथी। मित्रता र कुराकानीले सम्बन्ध टिकाउँछ।'],
      ['A wise, supportive and principled partner. The bond grows through shared values.', 'ज्ञानी, सहयोगी र सिद्धान्तप्रेमी साथी। साझा मूल्यले सम्बन्ध बलियो बनाउँछ।'],
      ['A gentle, attractive and affectionate partner. Harmony and comfort matter to both of you.', 'कोमल, आकर्षक र स्नेही साथी। सामञ्जस्य र सुखसुविधा दुवैका लागि महत्त्वपूर्ण।'],
      ['A mature, serious and responsible partner. Marriage may come later but grows firm through commitment.', 'परिपक्व, गम्भीर र जिम्मेवार साथी। विवाह ढिलो हुन सक्छ तर प्रतिबद्धताले बलियो बनाउँछ।'],
      ['An unconventional partner, possibly from a different background or place.', 'अनौठो स्वभावको साथी, सायद फरक पृष्ठभूमि वा ठाउँको।'],
      ['A reserved, spiritual or independent partner. Emotional distance needs conscious care.', 'अन्तर्मुखी, आध्यात्मिक वा स्वतन्त्र साथी। भावनात्मक दूरीमा सचेत ध्यान चाहिन्छ।']],
    tips: [
      ['Talk openly and listen well. The chart shows tendencies, but respect and communication decide the bond.', 'खुलेर कुरा गर्नुहोस् र ध्यान दिएर सुन्नुहोस्। कुण्डलीले प्रवृत्ति देखाउँछ, सम्बन्ध भने सम्मान र संवादले टिकाउँछ।'],
      ['Do not hurry. Get to know the person’s family, values and habits first.', 'हतार नगर्नुहोस्। पहिले व्यक्तिको परिवार, मूल्य र बानी बुझ्नुहोस्।'],
      ['Use the Match tab for guna milan, and ask elders or an astrologer to fix the sait for marriage.', 'गुण मिलानका लागि मिलान ट्याब प्रयोग गर्नुहोस्, र विवाहको साइत ठूलाबुढा वा ज्योतिषीसँग तय गर्नुहोस्।']] },

  { key: 'family', cuts: [-1, 2.5, 6], houses: [4, 2], flavHouse: 4, karakas: ['Moon', 'Jupiter'],
    name: ['Family and home', 'परिवार र घर'],
    covers: ['Parents, the home you live in, family harmony, comfort and peace of mind.', 'आमाबुबा, बसोबास गर्ने घर, पारिवारिक सामञ्जस्य, सुख र मनको शान्ति।'],
    flavTitle: ['Nature of your home', 'तपाईंको घरको वातावरण'],
    flav: [
      ['A home where the father or an elder leads and discipline matters.', 'बुबा वा ठूलो व्यक्तिले नेतृत्व गर्ने र अनुशासनले महत्त्व पाउने घर।'],
      ['A warm, emotional home with a deep bond with the mother.', 'न्यानो र भावनात्मक घर, आमासँग गहिरो सम्बन्ध।'],
      ['An active home where property matters arise and words can get heated.', 'सक्रिय घर, जहाँ जग्गाजमिनका कुरा उठ्छन् र कहिलेकाहीँ कडा बोली आउन सक्छ।'],
      ['A lively, talkative home with learning and young people around.', 'जीवन्त र कुराकानी धेरै हुने घर, पढाइलेखाइ र युवाको उपस्थिति।'],
      ['A respectful, religious and supportive home with the blessings of elders.', 'आदरयुक्त, धार्मिक र सहयोगी घर, ठूलाबुढाको आशीर्वाद सहित।'],
      ['A comfortable, well-kept home that values harmony and beauty.', 'सुविधायुक्त र सुव्यवस्थित घर, जहाँ सामञ्जस्य र सौन्दर्यको मूल्य छ।'],
      ['A simple, duty-bound home. Early responsibilities are possible, with steadier comfort in later life.', 'सरल र कर्तव्यप्रधान घर। सानैमा जिम्मेवारी आउन सक्छ, पछिल्लो जीवनमा सुख स्थिर हुन्छ।'],
      ['A home with unusual influences or changes of place. Living away from your birthplace is possible.', 'असामान्य प्रभाव वा ठाउँ बदलिने घर। जन्मस्थानबाट टाढा बस्ने सम्भावना छ।'],
      ['A quiet or detached home with a need for solitude and a spiritual atmosphere.', 'शान्त वा निर्लिप्त घर, एकान्त र आध्यात्मिक वातावरणको आवश्यकता।']],
    tips: [
      ['Make time for parents and elders. Their blessings are traditionally a strong support.', 'आमाबुबा र ठूलाबुढासँग समय बिताउनुहोस्। परम्पराअनुसार उहाँहरूको आशीर्वाद ठूलो सहारा हो।'],
      ['Keep the home clean and peaceful, and share at least one meal a day together.', 'घर सफा र शान्त राख्नुहोस् र दिनमा कम्तीमा एक छाक सँगै खानुहोस्।'],
      ['Settle property or money matters calmly and in writing.', 'जग्गा वा पैसाका कुरा शान्तसँग र लिखित रूपमा मिलाउनुहोस्।']] },

  { key: 'children', cuts: [-1, 2.5, 5.5], houses: [5, 9], flavHouse: 5, karakas: ['Jupiter'],
    name: ['Children and offspring', 'सन्तान'],
    covers: ['Having children, your bond with them, their nature and the joy and responsibility they bring.', 'सन्तान प्राप्ति, उनीहरूसँगको सम्बन्ध, स्वभाव र उनीहरूले ल्याउने खुशी र जिम्मेवारी।'],
    flavTitle: ['Children and your bond', 'सन्तान र तपाईंको सम्बन्ध'],
    flav: [
      ['Confident, leadership-minded children; the bond works best with mutual respect.', 'आत्मविश्वासी र नेतृत्व गर्ने सन्तान; पारस्परिक सम्मानले सम्बन्ध राम्रो हुन्छ।'],
      ['Caring and sensitive children with a strong emotional bond.', 'स्नेही र संवेदनशील सन्तान, गहिरो भावनात्मक सम्बन्ध।'],
      ['Energetic and brave children; sports and discipline channel their energy well.', 'ऊर्जावान र साहसी सन्तान; खेलकुद र अनुशासनले ऊर्जालाई सही दिशा दिन्छ।'],
      ['Bright, curious and talkative children; learning goes well.', 'तेजिला, जिज्ञासु र वाक्पटु सन्तान; पढाइ राम्रो जान्छ।'],
      ['Fortunate and wise children; blessings come through them.', 'भाग्यशाली र बुद्धिमान सन्तान; उनीहरूमार्फत आशीर्वाद मिल्छ।'],
      ['Charming, artistic and affectionate children.', 'आकर्षक, कलाप्रेमी र स्नेही सन्तान।'],
      ['Serious and responsible children. Children may come later or ask for extra patience.', 'गम्भीर र जिम्मेवार सन्तान। सन्तान ढिलो हुन सक्छ वा थप धैर्य चाहिन सक्छ।'],
      ['Unconventional children; possible delay, or children who later live abroad.', 'अनौठो स्वभावका सन्तान; ढिलाइ वा सन्तान पछि विदेश बस्ने सम्भावना।'],
      ['Spiritually inclined, independent children who need gentle understanding.', 'आध्यात्मिक झुकाव भएका, स्वतन्त्र सन्तान जसलाई कोमल बुझाइ चाहिन्छ।']],
    tips: [
      ['Planning for children works best with a doctor’s guidance and a calm mind. A chart never decides this alone.', 'सन्तान योजना चिकित्सकको सल्लाह र शान्त मनसहित गर्दा राम्रो हुन्छ। कुण्डलीले एक्लै यो निर्णय गर्दैन।'],
      ['Give regular, unhurried time and teach values by example.', 'नियमित र हतारबिनाको समय दिनुहोस् र आफ्नै व्यवहारबाट मूल्य सिकाउनुहोस्।'],
      ['Respect teachers and elders, and share on Thursdays with those who guide the young.', 'गुरु र ठूलाबुढाको सम्मान गर्नुहोस्, र बिहीबार बालबालिकालाई मार्गदर्शन गर्नेहरूलाई सहयोग गर्नुहोस्।']] },

  { key: 'health', cuts: [-0.5, 3, 6.5], houses: [1, 6, 8], flavHouse: 1, karakas: ['Sun', 'Moon'],
    name: ['Health and wellbeing', 'स्वास्थ्य'],
    covers: ['Vitality, resistance to illness, recovery, and the habits that keep you well.', 'जीवनशक्ति, रोग प्रतिरोध क्षमता, निको हुने गति र स्वस्थ राख्ने बानी।'],
    flavTitle: ['Areas to keep an eye on', 'ध्यान दिनुपर्ने क्षेत्र'],
    flav: [
      ['Heart, spine, eyesight and general vitality.', 'मुटु, मेरुदण्ड, आँखा र समग्र जीवनशक्ति।'],
      ['Mind, sleep, body fluids, digestion and chest.', 'मन, निद्रा, शरीरको तरल पदार्थ, पाचन र छाती।'],
      ['Blood, muscles, injuries, inflammation and blood pressure.', 'रगत, मांसपेशी, चोटपटक, सुजन र रक्तचाप।'],
      ['Nerves, skin, breathing, speech and anxiety.', 'स्नायु, छाला, श्वासप्रश्वास, बोली र चिन्ता।'],
      ['Liver, weight, fat metabolism and a tendency toward sugar problems.', 'कलेजो, तौल, बोसो चयापचय र चिनीसम्बन्धी समस्याको प्रवृत्ति।'],
      ['Kidneys, reproductive health, throat and sugar balance.', 'मिर्गौला, प्रजनन स्वास्थ्य, घाँटी र चिनीको सन्तुलन।'],
      ['Bones, joints, teeth and slow-developing or long-lasting conditions.', 'हाड, जोर्नी, दाँत र बिस्तारै विकसित हुने वा लामो समय रहने समस्या।'],
      ['Allergies, stress and complaints that are hard to pin down.', 'एलर्जी, तनाव र पहिचान गर्न गाह्रो हुने समस्या।'],
      ['Immunity, unexplained tiredness, wounds and nervous sensitivity.', 'रोग प्रतिरोधी क्षमता, अकारण थकान, घाउ र स्नायुको संवेदनशीलता।']],
    tips: [
      ['Keep regular sleep, meals and a daily walk, and have routine check-ups.', 'नियमित निद्रा, खानपान र दैनिक हिँडाइ राख्नुहोस् र समय–समयमा जाँच गराउनुहोस्।'],
      ['Pay early attention to the areas listed above instead of waiting for a problem.', 'माथि उल्लेखित अङ्गमा समस्या आउनु अघि नै ध्यान दिनुहोस्।'],
      ['Ten minutes of pranayama, yoga or quiet meditation daily lowers stress.', 'दैनिक दस मिनेट प्राणायाम, योग वा ध्यानले तनाव घटाउँछ।']] },

  { key: 'foreign', cuts: [-0.5, 3, 6], houses: [12, 9, 3], flavHouse: 12, karakas: ['Rahu'],
    name: ['Foreign travel and settlement', 'विदेश यात्रा र बसोबास'],
    covers: ['Study, work or settlement abroad, long journeys and living away from your birthplace.', 'विदेशमा अध्ययन, काम वा बसोबास, लामो यात्रा र जन्मस्थानबाट टाढा बस्ने सम्भावना।'],
    flavTitle: ['Your foreign connection', 'तपाईंको विदेश सम्बन्ध'],
    flav: [
      ['Foreign links through work or government, with a leading role abroad.', 'काम वा सरकारमार्फत विदेश सम्बन्ध, विदेशमा नेतृत्वदायी भूमिका।'],
      ['Frequent travel and emotional ties across places; hospitality or care work abroad.', 'बारम्बार यात्रा र विभिन्न ठाउँसँग भावनात्मक सम्बन्ध; विदेशमा आतिथ्य वा सेवाका काम।'],
      ['Technical or labour opportunities abroad that reward effort and courage.', 'विदेशमा प्राविधिक वा श्रमका अवसर, जसले मेहनत र साहसलाई फल दिन्छन्।'],
      ['Study or business abroad, especially in communication and IT.', 'विदेशमा अध्ययन वा व्यवसाय, विशेषतः सञ्चार र आईटीमा।'],
      ['Fortunate journeys: study, teaching or pilgrimage abroad.', 'भाग्यशाली यात्रा: विदेशमा अध्ययन, शिक्षण वा तीर्थयात्रा।'],
      ['A comfortable life abroad through arts, hospitality or a marriage connection.', 'कला, आतिथ्य वा वैवाहिक सम्बन्धमार्फत विदेशमा सुखी जीवन।'],
      ['A long stay abroad earned through hard work; settlement is slow but durable.', 'मेहनतले कमाएको लामो विदेश बसाइ; बसोबास ढिलो तर टिकाउ हुन्छ।'],
      ['A strong pull toward foreign lands and cultures; very supportive for going abroad.', 'विदेश र अन्य संस्कृतिप्रति बलियो आकर्षण; विदेश जानका लागि अत्यन्त सहयोगी।'],
      ['Pilgrimage, retreat or solitary time away; some detachment from home.', 'तीर्थ, एकान्तवास वा टाढा एक्लै बिताउने समय; घरप्रति केही निर्लिप्तता।']],
    tips: [
      ['Prepare documents, finances and language skills early.', 'कागजात, आर्थिक व्यवस्था र भाषा सीप पहिल्यै तयार गर्नुहोस्।'],
      ['Use only genuine, registered agencies. Avoid anyone promising a guaranteed visa or job.', 'दर्ता भएका विश्वसनीय संस्थामात्र प्रयोग गर्नुहोस्। भिसा वा जागिरको ग्यारेन्टी दिनेसँग सावधान रहनुहोस्।'],
      ['Stay connected with family and plan visits home.', 'परिवारसँग सम्पर्कमा रहनुहोस् र घर फर्कने योजना बनाउनुहोस्।']] },

  { key: 'dharma', cuts: [-1, 2, 5.5], houses: [9, 12], flavHouse: 9, karakas: ['Jupiter', 'Ketu'],
    name: ['Dharma and spiritual path', 'धर्म र आध्यात्मिक मार्ग'],
    covers: ['Faith, fortune, guru and teachers, worship, inner growth and your sense of purpose.', 'आस्था, भाग्य, गुरु, पूजा, आत्मिक विकास र जीवनको उद्देश्यबोध।'],
    flavTitle: ['Your natural path', 'तपाईंको स्वाभाविक मार्ग'],
    flav: [
      ['Devotion through duty, discipline and respect for father and guru; Surya upasana suits you.', 'कर्तव्य, अनुशासन र पिता–गुरुप्रतिको सम्मानमार्फत भक्ति; सूर्य उपासना मिल्छ।'],
      ['Devotion through feeling: bhajan, worship of the mother and Lord Shiva.', 'भावमार्फत भक्ति: भजन, मातृ पूजा र भगवान शिवको आराधना।'],
      ['Devotion through action and courage: Hanuman worship and selfless service.', 'कर्म र साहसमार्फत भक्ति: हनुमान उपासना र निःस्वार्थ सेवा।'],
      ['The path of knowledge: scripture study, mantra and Vishnu worship.', 'ज्ञान मार्ग: शास्त्र अध्ययन, मन्त्र र विष्णु उपासना।'],
      ['The path of guru, dharma and wisdom: satsang and teaching.', 'गुरु, धर्म र ज्ञानको मार्ग: सत्सङ्ग र शिक्षण।'],
      ['Devotion through love and beauty: Lakshmi worship, music and bhakti.', 'प्रेम र सौन्दर्यमार्फत भक्ति: लक्ष्मी पूजा, सङ्गीत र भक्ति।'],
      ['Devotion through discipline and service: Shani worship and simple living.', 'अनुशासन र सेवामार्फत भक्ति: शनि उपासना र सरल जीवन।'],
      ['Seeking in unusual ways. Be careful of false gurus and shortcuts.', 'असामान्य तरिकाले खोज्ने प्रवृत्ति। नक्कली गुरु र छोटो बाटोबाट सावधान।'],
      ['Meditation, solitude and a moksha-oriented path.', 'ध्यान, एकान्त र मोक्षोन्मुख मार्ग।']],
    tips: [
      ['Choose one practice, such as japa, prayer, pranayama or seva, and keep it steady.', 'जप, प्रार्थना, प्राणायाम वा सेवा मध्ये एउटा साधना रोजेर निरन्तर गर्नुहोस्।'],
      ['Seek a genuine guru or teacher. Be wary of anyone who asks for money in return for guaranteed results.', 'साँचो गुरु वा शिक्षक खोज्नुहोस्। परिणामको ग्यारेन्टी दिई पैसा माग्नेसँग सावधान रहनुहोस्।'],
      ['Give a few quiet minutes to yourself every day.', 'हरेक दिन केही मिनेट आफ्नै लागि शान्त समय निकाल्नुहोस्।']] },
];

/* ---------- scoring ---------- */
const BENEFIC = ['Jupiter', 'Venus', 'Mercury', 'Moon'];
const GOOD = [1, 4, 5, 7, 9, 10, 11], DUSTHANA = [6, 8, 12], UPACHAYA = [3, 6, 10, 11];

function evaluate(area, ref) {
  let score = 0;
  const houses = area.houses.map((h, idx) => {
    const sign = (ref.first + h - 1) % 12, lord = SIGN_LORDS[sign], lp = ref.planets[lord];
    const lh = houseFrom(lp.sign, ref.first), d = dignity(lord, lp.sign);
    let pts = d === 'exalted' || d === 'own' ? 2 : d === 'debilitated' ? -2 : 0;
    if (h === 6 || h === 8) pts += DUSTHANA.includes(lh) ? 1 : 0;
    else pts += GOOD.includes(lh) ? 1 : DUSTHANA.includes(lh) ? -1 : 0;
    const occupants = Object.keys(ref.planets).filter(q => q !== lord && houseFrom(ref.planets[q].sign, ref.first) === h);
    for (const q of occupants) pts += BENEFIC.includes(q) ? 1 : UPACHAYA.includes(h) ? 0.5 : -1;
    score += pts * (idx === 0 ? 2 : 1);
    return { h, sign, lord, lsign: lp.sign, lh, d, occupants };
  });
  const karakas = area.karakas.map(k => {
    const kp = ref.planets[k], kh = houseFrom(kp.sign, ref.first), d = dignity(k, kp.sign);
    score += (d === 'exalted' || d === 'own' ? 1.5 : d === 'debilitated' ? -1.5 : 0) + (GOOD.includes(kh) ? 0.5 : DUSTHANA.includes(kh) ? -0.5 : 0);
    return { k, sign: kp.sign, kh, d };
  });
  return { score, houses, karakas };
}
// Per-area cut-offs (about the 20th, 50th and 80th percentile of 4,000 random charts) so every level appears.
const levelOf = (s, c) => s >= c[2] ? 'strong' : s >= c[1] ? 'steady' : s >= c[0] ? 'mixed' : 'care';

function reasons(area, ev, ref, planet, i) {
  const r = [];
  for (const x of ev.houses) if (x.lord === planet) r.push(i ? `यो भाव ${num(x.h)} को स्वामी हो` : `it rules house ${x.h}`);
  const own = ref.planets[planet] && houseFrom(ref.planets[planet].sign, ref.first);
  if (own && area.houses.includes(own)) r.push(i ? `यो भाव ${num(own)} मा बसेको छ` : `it sits in house ${own}`);
  if (area.karakas.includes(planet)) r.push(i ? 'यो यस क्षेत्रको प्राकृतिक कारक हो' : 'it is a natural significator of this area');
  return r;
}

export function readAreas(chart, noTime, lang, dasha = {}) {
  const i = lang === 'ne' ? 1 : 0;
  const first = noTime ? chart.planets.Moon.sign : chart.asc.sign;
  const ref = { first, planets: chart.planets };
  const P = p => PLANET[p][i], S = s => SIGNS[s][i], T = h => HOUSE_THEMES[h - 1][i];
  return AREAS.map(area => {
    const ev = evaluate(area, ref), level = levelOf(ev.score, area.cuts), lines = [];
    ev.houses.forEach(x => {
      let s = i
        ? `भाव ${num(x.h)} (${T(x.h)}) ${S(x.sign)} राशिको हो र यसको स्वामी ${P(x.lord)} हो। ${P(x.lord)} ${S(x.lsign)} राशि, भाव ${num(x.lh)} (${T(x.lh)}) मा छ, त्यसैले यहाँका फल त्यस क्षेत्रसँग जोडिन्छन्।`
        : `House ${x.h} (${T(x.h)}) is ${S(x.sign)}, ruled by ${P(x.lord)}. ${P(x.lord)} is in ${S(x.lsign)}, house ${x.lh} (${T(x.lh)}), so results here connect with that area of life.`;
      if (x.d && x.d !== 'neutral') s += ` ${P(x.lord)} (${DIGNITY[x.d][0][i]}): ${DIGNITY[x.d][1][i]}`;
      for (const q of x.occupants) s += BENEFIC.includes(q)
        ? (i ? ` ${P(q)} भाव ${num(x.h)} मा बसेको छ, जुन सहयोगी प्रभाव हो।` : ` ${P(q)} sits in house ${x.h}, a supportive influence.`)
        : (i ? ` ${P(q)} भाव ${num(x.h)} मा बसेको छ; यसले जोश र दबाब दुवै थप्छ, धैर्य चाहिन्छ।` : ` ${P(q)} sits in house ${x.h}; it adds drive and pressure and asks for patience.`);
      lines.push(s);
    });
    ev.karakas.forEach(k => {
      let s = i ? `${P(k.k)} (यस क्षेत्रको कारक) ${S(k.sign)} राशि, भाव ${num(k.kh)} मा छ।` : `${P(k.k)}, a natural significator here, is in ${S(k.sign)}, house ${k.kh}.`;
      if (k.d && k.d !== 'neutral') s += ` ${DIGNITY[k.d][0][i]}: ${DIGNITY[k.d][1][i]}`;
      lines.push(s);
    });
    const fl = ev.houses.find(x => x.h === area.flavHouse) || ev.houses[0];
    const flav = area.flav[ORDER.indexOf(fl.lord)][i];
    const dl = (planet, kind) => {
      if (!planet) return null;
      const r = reasons(area, ev, ref, planet, i);
      return i
        ? (r.length ? `${kind} ${P(planet)} यस क्षेत्रसँग जोडिएको छ किनभने ${r.join(', ')}; त्यसैले यो समय यस क्षेत्रका लागि बढी सक्रिय हुन्छ।` : `${kind} ${P(planet)} यस क्षेत्रसँग प्रत्यक्ष जोडिएको छैन; अहिलेका लागि यो पृष्ठभूमिमा रहन्छ।`)
        : (r.length ? `Your ${kind} ${P(planet)} is linked to this area because ${r.join(', ')}, so this is a more active time for it.` : `Your ${kind} ${P(planet)} is not directly tied to this area, so it stays in the background for now.`);
    };
    const period = [dl(dasha.maha, i ? 'महादशा' : 'Mahadasha'), dl(dasha.antar, i ? 'अन्तर्दशा' : 'Antardasha')].filter(Boolean);
    return { key: area.key, name: area.name[i], covers: area.covers[i], level, levelName: LEVEL[level][0][i], levelText: LEVEL[level][1][i], tone: LEVEL[level][2],
      flavTitle: area.flavTitle[i], flav, lines, period, tips: area.tips.map(x => x[i]), score: ev.score };
  });
}
