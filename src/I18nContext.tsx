import React, { createContext, useContext, useState } from 'react';

export type Locale = 'uk' | 'ru' | 'en' | 'de' | 'ja' | 'ko' | 'zh';

export const BUILT_IN_LOCALES: Array<{ code: Locale; name: string; tag: string }> = [
  { code: 'uk', name: 'Українська', tag: 'УКР' },
  { code: 'ru', name: 'Русский', tag: 'РУС' },
  { code: 'en', name: 'English', tag: 'ENG' },
];

export const DOWNLOADABLE_PACKS: Array<{
  code: Locale;
  name: string;
  tag: string;
  size: string;
}> = [
  { code: 'de', name: 'Deutsch', tag: 'DE', size: '1.6 MB' },
  { code: 'ja', name: '日本語', tag: 'JA', size: '1.8 MB' },
  { code: 'ko', name: '한국어', tag: 'KO', size: '1.7 MB' },
  { code: 'zh', name: '中文', tag: 'ZH', size: '2.1 MB' },
];

export interface Strings {
  appName: string;
  chooseLanguage: string;
  baseLanguages: string;
  extraLanguages: string;
  download: string;
  downloading: string;
  downloaded: string;
  continueBtn: string;
  doneBtn: string;
  ageTitle: string;
  ageSubtitle: string;
  ageYes: string;
  ageNo: string;
  ageDeniedTitle: string;
  ageDeniedSub: string;
  back: string;
  privacy: string;
  holdHint: string;
  signalSent: string;
  accumulating: string;
  noAds: string;
  adsDisabled: string;
  settingsTitle: string;
  languageLabel: string;
}

const TRANSLATIONS: Record<Locale, Strings> = {
  uk: {
    appName: 'Відгукнись',
    chooseLanguage: 'Оберіть мову',
    baseLanguages: 'Базові мови',
    extraLanguages: 'Додаткові мови',
    download: 'Завантажити',
    downloading: 'Завантаження…',
    downloaded: 'Завантажено',
    continueBtn: 'Далі →',
    doneBtn: 'Готово',
    ageTitle: 'Вам вже є 18 років?',
    ageSubtitle: 'Застосунок призначений лише для повнолітніх користувачів.',
    ageYes: 'Так, мені є 18',
    ageNo: 'Ні',
    ageDeniedTitle: 'Доступ обмежено',
    ageDeniedSub: 'На жаль, користуватися застосунком можна лише з 18 років.',
    back: '← повернутись',
    privacy: 'Політика конфіденційності',
    holdHint: 'натисни і тримай',
    signalSent: 'сигнал надіслано',
    accumulating: 'Накопичуємо тихий сигнал…',
    noAds: 'Вимкнути рекламу',
    adsDisabled: 'Реклама вимкнена',
    settingsTitle: 'Налаштування',
    languageLabel: 'Мова',
  },
  ru: {
    appName: 'Відгукнись',
    chooseLanguage: 'Выберите язык',
    baseLanguages: 'Базовые языки',
    extraLanguages: 'Дополнительные языки',
    download: 'Скачать',
    downloading: 'Загрузка…',
    downloaded: 'Скачано',
    continueBtn: 'Далее →',
    doneBtn: 'Готово',
    ageTitle: 'Вам уже есть 18 лет?',
    ageSubtitle: 'Приложение предназначено только для совершеннолетних.',
    ageYes: 'Да, мне есть 18',
    ageNo: 'Нет',
    ageDeniedTitle: 'Доступ ограничен',
    ageDeniedSub: 'К сожалению, пользоваться приложением можно только с 18 лет.',
    back: '← вернуться',
    privacy: 'Политика конфиденциальности',
    holdHint: 'нажми и удерживай',
    signalSent: 'сигнал отправлен',
    accumulating: 'Накапливаем тихий сигнал…',
    noAds: 'Отключить рекламу',
    adsDisabled: 'Реклама отключена',
    settingsTitle: 'Настройки',
    languageLabel: 'Язык',
  },
  en: {
    appName: 'Vidguknys',
    chooseLanguage: 'Choose language',
    baseLanguages: 'Base languages',
    extraLanguages: 'Additional languages',
    download: 'Download',
    downloading: 'Downloading…',
    downloaded: 'Downloaded',
    continueBtn: 'Continue →',
    doneBtn: 'Done',
    ageTitle: 'Are you 18 or older?',
    ageSubtitle: 'This app is intended strictly for adults (18+).',
    ageYes: 'Yes, I am 18+',
    ageNo: 'No',
    ageDeniedTitle: 'Access restricted',
    ageDeniedSub: 'Sorry, you must be at least 18 years old to use this app.',
    back: '← go back',
    privacy: 'Privacy Policy',
    holdHint: 'press and hold',
    signalSent: 'signal sent',
    accumulating: 'Gathering a quiet signal…',
    noAds: 'Remove ads',
    adsDisabled: 'Ads removed',
    settingsTitle: 'Settings',
    languageLabel: 'Language',
  },
  de: {
    appName: 'Vidguknys',
    chooseLanguage: 'Sprache wählen',
    baseLanguages: 'Basissprachen',
    extraLanguages: 'Weitere Sprachen',
    download: 'Laden',
    downloading: 'Lädt…',
    downloaded: 'Geladen',
    continueBtn: 'Weiter →',
    doneBtn: 'Fertig',
    ageTitle: 'Bist du mindestens 18 Jahre alt?',
    ageSubtitle: 'Diese App ist nur für Erwachsene (18+) bestimmt.',
    ageYes: 'Ja, ich bin 18+',
    ageNo: 'Nein',
    ageDeniedTitle: 'Zugang eingeschränkt',
    ageDeniedSub: 'Leider musst du mindestens 18 Jahre alt sein.',
    back: '← zurück',
    privacy: 'Datenschutz',
    holdHint: 'gedrückt halten',
    signalSent: 'Signal gesendet',
    accumulating: 'Leises Signal wird gesammelt…',
    noAds: 'Werbung entfernen',
    adsDisabled: 'Werbung entfernt',
    settingsTitle: 'Einstellungen',
    languageLabel: 'Sprache',
  },
  ja: {
    appName: 'Vidguknys',
    chooseLanguage: '言語を選択',
    baseLanguages: '基本言語',
    extraLanguages: '追加言語',
    download: 'ダウンロード',
    downloading: 'ダウンロード中…',
    downloaded: '完了',
    continueBtn: '次へ →',
    doneBtn: '完了',
    ageTitle: '18歳以上ですか？',
    ageSubtitle: 'このアプリは18歳以上の成人向けです。',
    ageYes: 'はい、18歳以上です',
    ageNo: 'いいえ',
    ageDeniedTitle: 'アクセス制限',
    ageDeniedSub: '申し訳ありませんが、18歳以上の方のみご利用いただけます。',
    back: '← 戻る',
    privacy: 'プライバシーポリシー',
    holdHint: '長押ししてください',
    signalSent: 'シグナル送信完了',
    accumulating: '静かなシグナルを集めています…',
    noAds: '広告を非表示',
    adsDisabled: '広告非表示中',
    settingsTitle: '設定',
    languageLabel: '言語',
  },
  ko: {
    appName: 'Vidguknys',
    chooseLanguage: '언어 선택',
    baseLanguages: '기본 언어',
    extraLanguages: '추가 언어',
    download: '다운로드',
    downloading: '다운로드 중…',
    downloaded: '설치됨',
    continueBtn: '계속 →',
    doneBtn: '완료',
    ageTitle: '만 18세 이상이신가요?',
    ageSubtitle: '이 앱은 성인(18+) 전용입니다.',
    ageYes: '네, 18세 이상입니다',
    ageNo: '아니요',
    ageDeniedTitle: '접근 제한',
    ageDeniedSub: '죄송합니다. 만 18세 이상만 이용할 수 있습니다.',
    back: '← 돌아가기',
    privacy: '개인정보 처리방침',
    holdHint: '길게 누르세요',
    signalSent: '신호 전송됨',
    accumulating: '조용한 신호를 모으는 중…',
    noAds: '광고 제거',
    adsDisabled: '광고 제거됨',
    settingsTitle: '설정',
    languageLabel: '언어',
  },
  zh: {
    appName: 'Vidguknys',
    chooseLanguage: '选择语言',
    baseLanguages: '基础语言',
    extraLanguages: '更多语言',
    download: '下载',
    downloading: '下载中…',
    downloaded: '已下载',
    continueBtn: '继续 →',
    doneBtn: '完成',
    ageTitle: '您是否已满 18 周岁？',
    ageSubtitle: '本应用仅限成年人 (18+) 使用。',
    ageYes: '是的，我已满 18 岁',
    ageNo: '否',
    ageDeniedTitle: '访问受限',
    ageDeniedSub: '抱歉，您必须年满 18 周岁才能使用本应用。',
    back: '← 返回',
    privacy: '隐私政策',
    holdHint: '长按此处',
    signalSent: '信号已发送',
    accumulating: '正在汇聚静谧信号…',
    noAds: '移除广告',
    adsDisabled: '广告已移除',
    settingsTitle: '设置',
    languageLabel: '语言',
  },
};

const LANG_KEY = 'vidguknys_lang';
const PACKS_KEY = 'vidguknys_lang_packs';

interface I18nContextValue {
  locale: Locale;
  t: Strings;
  downloadedPacks: Locale[];
  setLocale: (code: Locale) => void;
  downloadPack: (code: Locale) => Promise<void>;
}

const I18nContext = createContext<I18nContextValue>({
  locale: 'uk',
  t: TRANSLATIONS.uk,
  downloadedPacks: [],
  setLocale: () => {},
  downloadPack: async () => {},
});

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [locale, setLocaleState] = useState<Locale>(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = window.localStorage.getItem(LANG_KEY) as Locale | null;
      if (saved && TRANSLATIONS[saved]) return saved;
    }
    return 'uk';
  });

  const [downloadedPacks, setDownloadedPacks] = useState<Locale[]>(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const raw = window.localStorage.getItem(PACKS_KEY);
        if (raw) return JSON.parse(raw);
      } catch {
        // ignore
      }
    }
    return [];
  });

  const setLocale = (code: Locale) => {
    setLocaleState(code);
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(LANG_KEY, code);
    }
  };

  const downloadPack = async (code: Locale) => {
    await new Promise((r) => setTimeout(r, 650));
    setDownloadedPacks((prev) => {
      if (prev.includes(code)) return prev;
      const next = [...prev, code];
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(PACKS_KEY, JSON.stringify(next));
      }
      return next;
    });
    setLocale(code);
  };

  return (
    <I18nContext.Provider
      value={{
        locale,
        t: TRANSLATIONS[locale],
        downloadedPacks,
        setLocale,
        downloadPack,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = () => useContext(I18nContext);
