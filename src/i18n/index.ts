import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      appTitle: 'StudioSpace AI',
      tagline: 'AI 3D Interior Design Assistant',
      dashboard: 'Dashboard',
      studio: '3D Studio',
      uploadRoom: 'Upload Room',
      vastuMode: 'Vastu Shastra Mode',
      budgetDisclaimer: 'Planning estimates only — not guaranteed retail quotes.',
      dayMode: 'Day Mode',
      nightMode: 'Night Mode',
      resetLayout: 'Reset 3D Layout',
      exportPdf: 'Export PDF',
      shareDesign: 'Share Design',
    },
  },
  hi: {
    translation: {
      appTitle: 'StudioSpace AI',
      tagline: 'एआई 3डी इंटीरियर डिज़ाइन सहायक',
      dashboard: 'डैशबोर्ड',
      studio: '3डी स्टूडियो',
      uploadRoom: 'कमरा अपलोड करें',
      vastuMode: 'वास्तु शास्त्र मोड',
      budgetDisclaimer: 'केवल योजना अनुमान — गारंटीकृत खुदरा मूल्य नहीं।',
      dayMode: 'दिन मोड',
      nightMode: 'रात मोड',
      resetLayout: '3डी लेआउट रीसेट करें',
      exportPdf: 'पीडीएफ निर्यात करें',
      shareDesign: 'डिज़ाइन साझा करें',
    },
  },
  kn: { translation: { appTitle: 'StudioSpace AI', dashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್', studio: '3D ಸ್ಟುಡಿಯೋ' } },
  ta: { translation: { appTitle: 'StudioSpace AI', dashboard: 'டாஷ்போர்டு', studio: '3D ஸ்டுடியோ' } },
  te: { translation: { appTitle: 'StudioSpace AI', dashboard: 'డాష్‌బోర్డ్', studio: '3D స్టూడియో' } },
  mr: { translation: { appTitle: 'StudioSpace AI', dashboard: 'डॅशबोर्ड', studio: '3D स्टुडिओ' } },
  bn: { translation: { appTitle: 'StudioSpace AI', dashboard: 'ড্যাশবোর্ড', studio: '3D স্টুডিও' } },
  ml: { translation: { appTitle: 'StudioSpace AI', dashboard: 'ഡാഷ്‌ബോർഡ്', studio: '3D സ്റ്റുഡിയോ' } },
};

i18n.use(initReactI18next).init({
  resources,
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export default i18n;
