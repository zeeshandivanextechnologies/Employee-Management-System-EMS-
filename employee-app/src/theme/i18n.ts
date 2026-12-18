import { useEffect, useState } from 'react';

export type LangCode = 'en' | 'hi' | 'mr' | 'ta';

let currentLang: LangCode = 'en';
const listeners = new Set<() => void>();

export function mapLanguageToCode(lang: string): LangCode {
  const l = (lang || '').toLowerCase();
  if (l.includes('hindi') || l.includes('हिन्दी')) return 'hi';
  if (l.includes('marathi') || l.includes('मराठी')) return 'mr';
  if (l.includes('tamil') || l.includes('தமிழ்')) return 'ta';
  return 'en';
}

export function setAppLanguage(lang: string) {
  currentLang = mapLanguageToCode(lang);
  (globalThis as any).__emsLanguage = lang;
  listeners.forEach((fn) => fn());
}

export function useAppLang(): LangCode {
  const [lang, setLang] = useState<LangCode>(currentLang);
  useEffect(() => {
    const update = () => setLang(currentLang);
    listeners.add(update);
    return () => {
      listeners.delete(update);
    };
  }, []);
  return lang;
}

const DICT: Record<string, Record<LangCode, string>> = {
  home: { en: 'Home', hi: 'होम', mr: 'होम', ta: 'முகப்பு' },
  attendance: { en: 'Attendance', hi: 'उपस्थिति', mr: 'उपस्थिती', ta: 'வருகை' },
  tasks: { en: 'Tasks', hi: 'कार्य', mr: 'कामे', ta: 'பணிகள்' },
  profile: { en: 'Profile', hi: 'प्रोफ़ाइल', mr: 'प्रोफाइल', ta: 'சுயவிவரம்' },
  settings: { en: 'Settings', hi: 'सेटिंग्स', mr: 'सेटिंग्ज', ta: 'அமைப்புகள்' },
  quickActions: { en: 'Quick Actions', hi: 'त्वरित कार्य', mr: 'त्वरित कृती', ta: 'விரைவு செயல்கள்' },
  daysPresent: { en: 'Days Present', hi: 'उपस्थित दिन', mr: 'उपस्थित दिवस', ta: 'வந்த நாட்கள்' },
  leaveBalance: { en: 'Leave Balance', hi: 'छुट्टी शेष', mr: 'रजा शिल्लक', ta: 'விடுப்பு இருப்பு' },
  openTasks: { en: 'Open Tasks', hi: 'लंबित कार्य', mr: 'प्रलंबित कामे', ta: 'நிலுவை பணிகள்' },
  signOut: { en: 'Sign Out', hi: 'साइन आउट', mr: 'साइन आउट', ta: 'வெளியேறு' },
};

export function t(key: keyof typeof DICT, lang?: LangCode): string {
  const code = lang || currentLang;
  return DICT[key]?.[code] || DICT[key]?.en || key;
}

const TITLE_MAP: Record<string, Record<LangCode, string>> = {
  'My Projects': { en: 'My Projects', hi: 'मेरे प्रोजेक्ट्स', mr: 'माझे प्रोजेक्ट्स', ta: 'என் திட்டங்கள்' },
  'Project Details': { en: 'Project Details', hi: 'प्रोजेक्ट विवरण', mr: 'प्रोजेक्ट तपशील', ta: 'திட்ட விவரங்கள்' },
  'My Tasks': { en: 'My Tasks', hi: 'मेरे कार्य', mr: 'माझी कामे', ta: 'என் பணிகள்' },
  'Task Details': { en: 'Task Details', hi: 'कार्य विवरण', mr: 'कामाचा तपशील', ta: 'பணி விவரங்கள்' },
  'Update Task Status': { en: 'Update Task Status', hi: 'कार्य स्थिति अपडेट करें', mr: 'कामाची स्थिती अपडेट करा', ta: 'பணி நிலையை புதுப்பிக்கவும்' },
  'Timesheet': { en: 'Timesheet', hi: 'टाइमशीट', mr: 'टाइमशीट', ta: 'நேர அட்டவணை' },
  'Add Work Log': { en: 'Add Work Log', hi: 'कार्य लॉग जोड़ें', mr: 'कामाचा लॉग जोडा', ta: 'வேலை பதிவு சேர்' },
  'Attendance': { en: 'Attendance', hi: 'उपस्थिति', mr: 'उपस्थिती', ta: 'வருகை' },
  'My Profile': { en: 'My Profile', hi: 'मेरी प्रोफ़ाइल', mr: 'माझी प्रोफाइल', ta: 'என் சுயவிவரம்' },
  'Edit Profile': { en: 'Edit Profile', hi: 'प्रोफ़ाइल संपादित करें', mr: 'प्रोफाइल संपादित करा', ta: 'சுயவிவரத்தைத் திருத்து' },
  'Change Password': { en: 'Change Password', hi: 'पासवर्ड बदलें', mr: 'पासवर्ड बदला', ta: 'கடவுச்சொல்லை மாற்று' },
  'Settings': { en: 'Settings', hi: 'सेटिंग्स', mr: 'सेटिंग्ज', ta: 'அமைப்புகள்' },
  'Training & Courses': { en: 'Training & Courses', hi: 'प्रशिक्षण और पाठ्यक्रम', mr: 'प्रशिक्षण आणि अभ्यासक्रम', ta: 'பயிற்சி மற்றும் பாடங்கள்' },
  'Meetings': { en: 'Meetings', hi: 'मीटिंग्स', mr: 'मीटिंग्ज', ta: 'கூட்டங்கள்' },
  'Helpdesk': { en: 'Helpdesk', hi: 'हेल्पडेस्क', mr: 'हेल्पडेस्क', ta: 'உதவி மையம்' },
  'Salary Details': { en: 'Salary Details', hi: 'वेतन विवरण', mr: 'पगार तपशील', ta: 'சம்பள விவரங்கள்' },
  'Expense Claims': { en: 'Expense Claims', hi: 'खर्च दावे', mr: 'खर्च दावे', ta: 'செலவு கோரிக்கைகள்' },
  'Check In / Out': { en: 'Check In / Out', hi: 'चेक इन / आउट', mr: 'चेक इन / आउट', ta: 'செக் இன் / அவுட்' },
  'Check In/Out': { en: 'Check In/Out', hi: 'चेक इन/आउट', mr: 'चेक इन/आउट', ta: 'செக் இன்/அவுட்' },
  'Expenses': { en: 'Expenses', hi: 'खर्च दावे', mr: 'खर्च दावे', ta: 'செலவுகள்' },
  'Exit & Resign': { en: 'Exit & Resign', hi: 'त्यागपत्र', mr: 'राजीनामा', ta: 'பதவி விலகல்' },
  'Rewards': { en: 'Rewards', hi: 'पुरस्कार', mr: 'बक्षिसे', ta: 'வெகுமதிகள்' },
  'Open Check In / Check Out': { en: 'Open Check In / Check Out', hi: 'चेक इन / आउट खोलें', mr: 'चेक इन / आउट उघडा', ta: 'செக் இன் / அவுட் திற' },
  'Attendance & Leave Tools': { en: 'Attendance & Leave Tools', hi: 'उपस्थिति और छुट्टी टूल्स', mr: 'उपस्थिती आणि रजा साधने', ta: 'வருகை மற்றும் விடுப்பு கருவிகள்' },
  'Recent Logs': { en: 'Recent Logs', hi: 'हाल के लॉग', mr: 'अलीकडील नोंदी', ta: 'சமீபத்திய பதிவுகள்' },
  'Appearance': { en: 'Appearance', hi: 'दिखावट (Appearance)', mr: 'दिखावट', ta: 'தோற்றம்' },
  'App Theme': { en: 'App Theme', hi: 'ऐप थीम', mr: 'अॅप थीम', ta: 'ஆப் தீம்' },
  'Security & Privacy': { en: 'Security & Privacy', hi: 'सुरक्षा और गोपनीयता', mr: 'सुरक्षा आणि गोपनीयता', ta: 'பாதுகாப்பு' },
  'Two-Factor Authentication (2FA)': { en: 'Two-Factor Authentication (2FA)', hi: 'टू-फैक्टर ऑथेंटिकेशन (2FA)', mr: 'टू-फॅक्टर ऑथेंटिकेशन', ta: '2FA பாதுகாப்பு' },
  'Extra security for employee login': { en: 'Extra security for employee login', hi: 'कर्मचारी लॉगिन के लिए अतिरिक्त सुरक्षा', mr: 'कर्मचारी लॉगिनसाठी अतिरिक्त सुरक्षा', ta: 'கூடுதல் பாதுகாப்பு' },
  'Language': { en: 'Language', hi: 'भाषा (Language)', mr: 'भाषा', ta: 'மொழி' },
  'App display language': { en: 'App display language', hi: 'ऐप की भाषा चुनें', mr: 'अॅपची भाषा निवडा', ta: 'மொழியைத் தேர்ந்தெடுக்கவும்' },
  'Light': { en: 'Light', hi: 'लाइट', mr: 'लाइट', ta: 'ஒளி' },
  'Dark': { en: 'Dark', hi: 'डार्क', mr: 'डार्क', ta: 'இருள்' },
  'Pick your preferred mode: Light, Dim or Dark': {
    en: 'Pick your preferred mode: Light, Dim or Dark',
    hi: 'अपनी पसंद का मोड चुनें (लाइट / डार्क)',
    mr: 'तुमचा आवडता मोड निवडा',
    ta: 'விருப்பமான பயன்முறையைத் தேர்ந்தெடுக்கவும்',
  },
  'Font Size (Accessibility)': { en: 'Font Size (Accessibility)', hi: 'फ़ॉन्ट आकार (Font Size)', mr: 'फॉन्ट आकार', ta: 'எழுத்து அளவு' },
  'Adjust app text readability': { en: 'Adjust app text readability', hi: 'टेक्स्ट का आकार चुनें', mr: 'मजकूर आकार निवडा', ta: 'எழுத்து அளவை மாற்று' },
  'Account, security, preferences & app shortcuts': {
    en: 'Account, security, preferences & app shortcuts',
    hi: 'खाता, सुरक्षा, प्राथमिकताएं और शॉर्टकट',
    mr: 'खाते, सुरक्षा, प्राधान्ये आणि शॉर्टकट',
    ta: 'கணக்கு, பாதுகாப்பு மற்றும் விருப்பங்கள்',
  },
  'Apply Leave': { en: 'Apply Leave', hi: 'छुट्टी आवेदन', mr: 'रजा अर्ज', ta: 'விடுப்பு விண்ணப்பம்' },
  'My Salary': { en: 'My Salary', hi: 'मेरा वेतन', mr: 'माझा पगार', ta: 'என் சம்பளம்' },
  'HR Requests': { en: 'HR Requests', hi: 'HR अनुरोध', mr: 'HR विनंत्या', ta: 'HR கோரிக்கைகள்' },
  'My Career': { en: 'My Career', hi: 'मेरा करियर', mr: 'माझे करिअर', ta: 'என் தொழில்' },
  'All': { en: 'All', hi: 'सभी', mr: 'सर्व', ta: 'அனைத்தும்' },
  'Pending': { en: 'Pending', hi: 'लंबित', mr: 'प्रलंबित', ta: 'நிலுவையில்' },
  'Active': { en: 'Active', hi: 'सक्रिय', mr: 'सक्रिय', ta: 'செயலில்' },
  'Done': { en: 'Done', hi: 'पूर्ण', mr: 'पूर्ण', ta: 'முடிந்தது' },
  'Loading tasks...': { en: 'Loading tasks...', hi: 'कार्य लोड हो रहे हैं...', mr: 'कामे लोड होत आहेत...', ta: 'பணிகள் ஏற்றப்படுகின்றன...' },
  'No Tasks Found': { en: 'No Tasks Found', hi: 'कोई कार्य नहीं मिला', mr: 'कोणतेही काम सापडले नाही', ta: 'பணிகள் எதுவும் இல்லை' },
  'Present': { en: 'Present', hi: 'उपस्थित', mr: 'उपस्थित', ta: 'வந்தவர்' },
  'Late': { en: 'Late', hi: 'देर से', mr: 'उशिरा', ta: 'தாமதம்' },
  'Total': { en: 'Total', hi: 'कुल', mr: 'एकूण', ta: 'மொத்தம்' },
};

export function translateTitle(title: string, lang?: LangCode): string {
  const code = lang || currentLang;
  return TITLE_MAP[title]?.[code] || title;
}

export function tr(en: string, hi: string, lang?: LangCode): string {
  const code = lang || currentLang;
  return code === 'hi' ? hi : en;
}
