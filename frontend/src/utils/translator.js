// Simple, everyday Hindi and Marathi translations for Food Rescue Connect UI

const DICT = {
  // Navbar & Public links
  'Help': { hi: 'मदद', mr: 'मदत' },
  'Contact': { hi: 'संपर्क करें', mr: 'संपर्क' },
  'Privacy': { hi: 'प्राइवेसी', mr: 'गोपनीयता' },
  'Login': { hi: 'लॉगिन', mr: 'लॉगिन' },
  'Logout': { hi: 'लॉगआउट', mr: 'बाहेर पडा' },

  // Login & Register Hero
  'Rescue Food.': { hi: 'खाना बचाएं.', mr: 'अन्न वाचवा.' },
  'Save Lives.': { hi: 'जान बचाएं.', mr: 'जीव वाचवा.' },
  'Join our network of Donors, Volunteers, and NGOs working together to eliminate food waste and feed our community.': {
    hi: 'खाना बर्बाद होने से बचाने और ज़रूरतमंदों तक पहुँचाने के लिए दानदाताओं, वॉलंटियर्स और एनजीओ से जुड़ें।',
    mr: 'अन्न वाया जाण्यापासून वाचवण्यासाठी आणि गरजूंपर्यंत पोहोचवण्यासाठी दानदाते, स्वयंसेवक आणि संस्थांसोबत जोडा.'
  },
  'Active Rescues right now': { hi: 'अभी चल रही मदद', mr: 'सध्या सुरू असलेली मदत' },

  // Login Page
  'Welcome Back': { hi: 'वापस स्वागत है', mr: 'पुन्हा स्वागत आहे' },
  'Sign in to your portal to continue': { hi: 'आगे बढ़ने के लिए लॉगिन करें', mr: 'पुढे जाण्यासाठी लॉगिन करा' },
  'Email address': { hi: 'ईमेल पता', mr: 'ईमेल पत्ता' },
  'Password': { hi: 'पासवर्ड', mr: 'पासवर्ड' },
  'Forgot password?': { hi: 'पासवर्ड भूल गए?', mr: 'पासवर्ड विसरलात?' },
  'Sign in': { hi: 'लॉगिन करें', mr: 'लॉगिन करा' },
  'Signing in...': { hi: 'लॉगिन हो रहा है...', mr: 'लॉगिन होत आहे...' },
  'New to Food Rescue Connect?': { hi: 'नए हैं? नया खाता बनाएं:', mr: 'नवीन आहात? खाते उघडा:' },
  'Register as Restaurant': { hi: 'रेस्टोरेंट / दाता बनें', mr: 'रेस्टॉरंट / दाता नोंदणी' },
  'Register as NGO': { hi: 'एनजीओ रजिस्टर करें', mr: 'संस्था (NGO) नोंदणी' },
  'Register as Volunteer': { hi: 'वॉलंटियर बनें', mr: 'स्वयंसेवक नोंदणी' },

  // Register Page
  'Create an Account': { hi: 'नया खाता बनाएं', mr: 'नवीन खाते तयार करा' },
  'I want to register as a:': { hi: 'आप किस रूप में जुड़ना चाहते हैं:', mr: 'तुम्ही कोणती नोंदणी करू इच्छिता:' },
  'Restaurant / Donor': { hi: 'रेस्टोरेंट / दाता (Donor)', mr: 'रेस्टॉरंट / दाता (Donor)' },
  'NGO / Food Bank': { hi: 'एनजीओ / फूड बैंक (NGO)', mr: 'संस्था / फूड बँक (NGO)' },
  'Volunteer / Rider': { hi: 'वॉलंटियर / राइडर (Volunteer)', mr: 'स्वयंसेवक / रायडर (Volunteer)' },
  'Full Name / Org Name': { hi: 'पूरा नाम / संस्था का नाम', mr: 'पूर्ण नाव / संस्थेचे नाव' },
  'Phone Number': { hi: 'फ़ोन नंबर', mr: 'फोन नंबर' },
  'Email': { hi: 'ईमेल', mr: 'ईमेल' },
  'Organization Address (shown to volunteers)': { hi: 'संस्था का पता (वॉलंटियर को दिखेगा)', mr: 'संस्थेचा पत्ता (स्वयंसेवकांना दिसेल)' },
  'This address will be shown to volunteers so they know where to deliver food.': {
    hi: 'यह पता वॉलंटियर को दिखेगा ताकि वे सही जगह खाना पहुंचा सकें।',
    mr: 'हा पत्ता स्वयंसेवकांना दिसेल जेणेकरून ते अन्न योग्य ठिकाणी पोहोचवू शकतील.'
  },
  '📍 Pin Your Fixed Drop-off Location on Map': { hi: '📍 मैप पर अपना पता चुनें', mr: '📍 नकाशावर तुमचे ठिकाण निवडा' },
  '📍 Pin Your Location': { hi: '📍 मैप पर अपना स्थान चुनें', mr: '📍 नकाशावर तुमचे ठिकाण निवडा' },
  'Use My Location': { hi: 'मेरा लोकेशन चुनें', mr: 'माझे ठिकाण निवडा' },
  'Detecting Location...': { hi: 'लोकेशन ढूंढ रहे हैं...', mr: 'ठिकाण शोधत आहे...' },
  'Detecting...': { hi: 'ढूंढ रहे हैं...', mr: 'शोधत आहे...' },
  'Click on the map to set your location.': { hi: 'अपना स्थान सेट करने के लिए मैप पर क्लिक करें।', mr: 'तुमचे ठिकाण निवडण्यासाठी नकाशावर क्लिक करा.' },
  'Register Now': { hi: 'रजिस्टर करें', mr: 'नोंदणी करा' },
  'Creating Account...': { hi: 'खाता बन रहा है...', mr: 'खाते तयार होत आहे...' },
  'Already have an account?': { hi: 'पहले से खाता है?', mr: 'आधीच खाते आहे का?' },

  // Donor Dashboard
  'Donor Dashboard': { hi: 'दाता डैशबोर्ड', mr: 'दाता डॅशबोर्ड' },
  'Manage your surplus food donations': { hi: 'अपने बचे हुए खाने का दान मैनेज करें', mr: 'तुमच्या शिल्लक अन्नाचे दान व्यवस्थापित करा' },
  'No default pickup address saved': { hi: 'कोई पक्का पता सेव नहीं है', mr: 'पत्ता सेव्ह केलेला नाही' },
  'Add Address': { hi: 'पता जोड़ें', mr: 'पत्ता जोडा' },
  'Change Address': { hi: 'पता बदलें', mr: 'पत्ता बदला' },
  'New Donation': { hi: 'नया दान करें', mr: 'नवीन दान करा' },
  'Total Rescued': { hi: 'कुल बचाया गया खाना', mr: 'एकूण वाचवलेले अन्न' },
  'Active Donations': { hi: 'चालू दान', mr: 'सुरू असलेले दान' },
  'History': { hi: 'पुराना रिकॉर्ड', mr: 'जुना इतिहास' },
  "You don't have any active donations right now.": { hi: 'अभी कोई चालू दान नहीं है।', mr: 'सध्या कोणतेही सुरू असलेले दान नाही.' },
  'No past history found.': { hi: 'कोई पुराना रिकॉर्ड नहीं मिला।', mr: 'कोणताही जुना इतिहास सापडला नाही.' },
  'Create New Donation': { hi: 'नया खाना दान करें', mr: 'नवीन अन्न दान करा' },
  'Food Description': { hi: 'खाने की जानकारी', mr: 'अन्नाची माहिती' },
  'Quantity (number of trays/servings)': { hi: 'मात्रा (कितने लोगों का खाना है)', mr: 'प्रमाण (किती लोकांचे जेवण)' },
  'Ready at': { hi: 'कब तैयार होगा', mr: 'कधी तयार असेल' },
  'Expires at': { hi: 'कब तक ठीक रहेगा', mr: 'कधीपर्यंत चांगले राहील' },
  '📍 Pickup Location': { hi: '📍 खाना लेने की जगह', mr: '📍 अन्न घेण्याचे ठिकाण' },
  'Click on the map to pin your exact pickup address.': { hi: 'सही जगह चुनने के लिए मैप पर क्लिक करें।', mr: 'अचूक ठिकाण निवडण्यासाठी नकाशावर क्लिक करा.' },
  'Cancel': { hi: 'रद्द करें', mr: 'रद्द करा' },
  'Submit Donation': { hi: 'दान सबमिट करें', mr: 'दान सबमिट करा' },
  'Give to Volunteer': { hi: 'वॉलंटियर को दें (OTP)', mr: 'स्वयंसेवकाला द्या (OTP)' },
  'Receipt': { hi: 'रसीद', mr: 'पावती' },

  // NGO Dashboard
  'NGO Dashboard': { hi: 'एनजीओ डैशबोर्ड', mr: 'संस्था (NGO) डॅशबोर्ड' },
  'Receive surplus food donations and track deliveries': { hi: 'बचा हुआ खाना लें और डिलीवरी ट्रैक करें', mr: 'शिल्लक अन्न स्वीकारा आणि डिलिव्हरी पहा' },
  'Total Food Received': { hi: 'कुल प्राप्त खाना', mr: 'एकूण मिळालेले अन्न' },
  'Completed Intakes': { hi: 'पूरी हुई डिलीवरी', mr: 'पूर्ण झालेल्या डिलिव्हरी' },
  'Available Donations': { hi: 'उपलब्ध खाना', mr: 'उपलब्ध अन्न' },
  'No new donations available right now.': { hi: 'अभी कोई नया खाना उपलब्ध नहीं है।', mr: 'सध्या कोणतेही नवीन अन्न उपलब्ध नाही.' },
  'Accept Request': { hi: 'स्वीकार करें', mr: 'स्वीकारा' },
  'Incoming Deliveries': { hi: 'आने वाली डिलीवरी', mr: 'येणाऱ्या डिलिव्हरी' },
  'No incoming deliveries right now. You will see them here when a volunteer accepts a rescue bound for your location.': {
    hi: 'अभी कोई डिलीवरी नहीं आ रही है। वॉलंटियर के स्वीकार करने पर यहाँ दिखेगी।',
    mr: 'सध्या कोणतीही डिलिव्हरी येत नाही. स्वयंसेवकाने स्वीकारल्यावर येथे दिसेल.'
  },
  'Drop-off OTP': { hi: 'डिलीवरी OTP', mr: 'डिलिव्हरी OTP' },
  'Registered Permanent Location': { hi: 'पक्का रजिस्टर्ड पता', mr: 'नोंदवलेला कायमचा पत्ता' },
  'Deliver to a Different Location': { hi: 'किसी दूसरी जगह मंगाएं', mr: 'दुसऱ्या ठिकाणी मागवा' },
  'Specify a temporary distribution camp, shelter, or another address for this specific batch.': {
    hi: 'इस बार के लिए कोई कैंप, आश्रय या दूसरा पता चुनें।',
    mr: 'या वेळेसाठी तात्पुरते ठिकाण, निवारा किंवा दुसरा पत्ता निवडा.'
  },
  'Confirm & Accept': { hi: 'पक्का करें और स्वीकारें', mr: 'निश्चित करा आणि स्वीकारा' },

  // Volunteer Dashboard
  'Volunteer Dashboard': { hi: 'वॉलंटियर डैशबोर्ड', mr: 'स्वयंसेवक डॅशबोर्ड' },
  'Pick up surplus food and deliver it to NGOs': { hi: 'खाना उठाएं और एनजीओ तक पहुंचाएं', mr: 'अन्न घ्या आणि संस्थेपर्यंत पोहोचवा' },
  'Nearby Pickups': { hi: 'आस-पास के काम', mr: 'जवळची कामे' },
  'No nearby donations available right now.': { hi: 'अभी आस-पास कोई काम उपलब्ध नहीं है।', mr: 'सध्या जवळपास कोणतेही काम उपलब्ध नाही.' },
  'Accept Task': { hi: 'काम स्वीकारें', mr: 'काम स्वीकारा' },
  'Your Impact History': { hi: 'आपका पिछला काम', mr: 'तुमचा मागील इतिहास' },
  "You haven't completed any deliveries yet. Start accepting tasks to build your impact!": {
    hi: 'आपने अभी तक कोई डिलीवरी पूरी नहीं की है।',
    mr: 'तुम्ही अद्याप कोणतीही डिलिव्हरी पूर्ण केलेली नाही.'
  },
  'Delivery Instructions': { hi: 'डिलीवरी की जानकारी', mr: 'डिलिव्हरीची माहिती' },
  'Step 1: Pickup from Donor': { hi: 'पहला कदम: दाता से खाना लें', mr: 'पहिली पायरी: दात्याकडून अन्न घ्या' },
  'Step 2: Drop-off at NGO': { hi: 'दूसरा कदम: एनजीओ को दें', mr: 'दुसरी पायरी: संस्थेला द्या' },
  'Navigate Pickup': { hi: 'रास्ता देखें (पिकअप)', mr: 'रस्ता पहा (पिकअप)' },
  'Navigate Drop-off': { hi: 'रास्ता देखें (ड्रॉप)', mr: 'रस्ता पहा (ड्रॉप)' },
  'Full Route (Volunteer → Donor → NGO)': { hi: 'पूरा रास्ता (वॉलंटियर → दाता → एनजीओ)', mr: 'पूर्ण मार्ग (स्वयंसेवक → दाता → संस्था)' },
  'Step 1: Donor Pickup OTP': { hi: 'कदम 1: दाता से मिला OTP डालें', mr: 'पायरी 1: दात्याकडील OTP टाका' },
  'Step 2: NGO Dropoff OTP': { hi: 'कदम 2: एनजीओ से मिला OTP डालें', mr: 'पायरी 2: संस्थेकडील OTP टाका' },
  'Verify & Continue': { hi: 'चेक करें और आगे बढ़ें', mr: 'तपासा आणि पुढे जा' },
  'Delivered!': { hi: 'पहुंच गया!', mr: 'पोहोचले!' },
  'Thank you for rescuing food today.': { hi: 'आज खाना बचाने के लिए धन्यवाद!', mr: 'आज अन्न वाचवल्याबद्दल धन्यवाद!' },
  'Find Another Task': { hi: 'दूसरा काम ढूंढें', mr: 'दुसरे काम शोधा' },

  // Status badges
  'AVAILABLE': { hi: 'उपलब्ध', mr: 'उपलब्ध' },
  'MATCHED NGO': { hi: 'एनजीओ मिला', mr: 'संस्था मिळाली' },
  'VOLUNTEER ASSIGNED': { hi: 'वॉलंटियर मिला', mr: 'स्वयंसेवक मिळाला' },
  'IN TRANSIT': { hi: 'रास्ते में है', mr: 'रस्त्यात आहे' },
  'DELIVERED': { hi: 'पहुंच गया', mr: 'पोहोचले' },
  'CANCELLED': { hi: 'रद्द', mr: 'रद्द' },
  'URGENT': { hi: 'तुरंत', mr: 'तातडीचे' },

  // Admin Dashboard
  'System Administration': { hi: 'एडमिन कंट्रोल पैनल', mr: 'अ‍ॅडमिन नियंत्रण पॅनेल' },
  'Global access to all Food Rescue Connect operations and user inquiries.': {
    hi: 'सभी उपयोगकर्ताओं, दान और संदेशों को यहाँ से संभालें।',
    mr: 'सर्व वापरकर्ते, दान आणि संदेश येथून व्यवस्थापित करा.'
  },
  'Overview': { hi: 'मुख्य जानकारी', mr: 'सारांश' },
  'Users': { hi: 'यूज़र्स', mr: 'वापरकर्ते' },
  'Donations': { hi: 'सभी दान', mr: 'सर्व दान' },
  'Support Inquiries': { hi: 'मदद के संदेश', mr: 'मदत संदेश' },
  'Total Users': { hi: 'कुल यूज़र्स', mr: 'एकूण वापरकर्ते' },
  'Total Rescues': { hi: 'कुल मदद', mr: 'एकूण मदत' },
  'Active In Transit': { hi: 'अभी रास्ते में', mr: 'सध्या रस्त्यात' },
  'System Health': { hi: 'सिस्टम स्थिति', mr: 'सिस्टम स्थिती' },
  'Registered Users Directory': { hi: 'सभी रजिस्टर्ड यूज़र्स', mr: 'नोंदवलेले वापरकर्ते' },
  '+ Add New User': { hi: '+ नया यूज़र जोड़ें', mr: '+ नवीन वापरकर्ता जोडा' },
  'Support & Contact Inquiries': { hi: 'संपर्क और मदद के संदेश', mr: 'संपर्क आणि मदत संदेश' },

  // Update Address Modal
  'Save Address': { hi: 'पता सेव करें', mr: 'पत्ता सेव्ह करा' },
  'Saving...': { hi: 'सेव हो रहा है...', mr: 'सेव्ह होत आहे...' },
};

const originalTextMap = new WeakMap();
let observer = null;

function translateTextNode(node, lang) {
  if (!node || !node.parentElement) return;
  const tag = node.parentElement.tagName;
  if (tag === 'SCRIPT' || tag === 'STYLE' || node.parentElement.closest('.notranslate')) return;

  if (!originalTextMap.has(node)) {
    originalTextMap.set(node, node.nodeValue);
  }
  const orig = originalTextMap.get(node);
  if (!orig || !orig.trim()) return;

  if (lang === 'en') {
    if (node.nodeValue !== orig) node.nodeValue = orig;
    return;
  }

  const trimmed = orig.trim();
  const entry = DICT[trimmed];
  if (entry && entry[lang]) {
    const leading = orig.match(/^\s*/)[0];
    const trailing = orig.match(/\s*$/)[0];
    const nextVal = `${leading}${entry[lang]}${trailing}`;
    if (node.nodeValue !== nextVal) {
      node.nodeValue = nextVal;
    }
  }
}

export function applyLanguage(lang) {
  localStorage.setItem('app_lang', lang);

  const walk = (root) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    let node;
    while ((node = walker.nextNode())) {
      translateTextNode(node, lang);
    }
  };

  walk(document.body);

  if (observer) {
    observer.disconnect();
    observer = null;
  }

  if (lang !== 'en') {
    observer = new MutationObserver((mutations) => {
      const currentLang = localStorage.getItem('app_lang') || 'en';
      if (currentLang === 'en') return;
      for (const m of mutations) {
        if (m.type === 'characterData') {
          translateTextNode(m.target, currentLang);
        } else if (m.type === 'childList') {
          m.addedNodes.forEach((n) => {
            if (n.nodeType === Node.TEXT_NODE) {
              translateTextNode(n, currentLang);
            } else if (n.nodeType === Node.ELEMENT_NODE) {
              walk(n);
            }
          });
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
}

export function getSavedLanguage() {
  return localStorage.getItem('app_lang') || 'en';
}
