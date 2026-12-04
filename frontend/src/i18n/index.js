import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import fr from "./fr.json";
import en from "./en.json";

const supported = ["fr", "en"];

// Première langue du système qui fait partie des langues supportées
function detectSystemLanguage() {
  const candidates = navigator.languages?.length
    ? navigator.languages
    : [navigator.language];
  for (const lang of candidates) {
    const code = (lang || "").slice(0, 2).toLowerCase();
    if (supported.includes(code)) return code;
  }
  return "en";
}

i18n.use(initReactI18next).init({
  resources: {
    fr: { translation: fr },
    en: { translation: en },
  },
  lng: detectSystemLanguage(),
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

export default i18n;