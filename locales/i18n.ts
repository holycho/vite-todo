import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
// 語言檔
import en from './en.json';
import zh_tw from './zh-tw.json';

// 建立語言與資源對照
export const resources = {
  en: {
    translation: en
  },
  zh_tw: {
    translation: zh_tw
  }
}

i18n
  .use(initReactI18next) // 傳遞 i18n 實體給 react-i18next，通過 Context API 與全域元件共享
  .use(LanguageDetector) // 會自動偵測使用的瀏覽器的語系
  .init({
    resources,
    fallbackLng: "en",
    lng: 'zh_tw'
  });

export default i18n;
