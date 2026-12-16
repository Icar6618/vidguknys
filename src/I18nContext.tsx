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
  backToSilence: string;
  privacy: string;
  holdHint: string;
  signalSent: string;
  accumulating: string;
  noAds: string;
  adsDisabled: string;
  settingsTitle: string;
  languageLabel: string;
  // ProfileSetup
  setupTitle: string;
  onlineNow: string;
  labelMe: string;
  girl: string;
  boy: string;
  labelSeeking: string;
  seekingGirl: string;
  seekingBoy: string;
  seekingAny: string;
  labelAge: string;
  labelPartner: string;
  yes: string;
  no: string;
  // Choice
  choiceTitle: string;
  choiceSubtitle: string;
  romanceTitle: string;
  romanceSub: string;
  friendsTitle: string;
  friendsSub: string;
  eventTitle: string;
  eventSub: string;
  romanceBlocked: string;
  quickChatBtn: string;
  choiceFootnote: string;
  // Radar
  sendingSignal: string;
  listeningNearby: string;
  radarSub: string;
  nobodyNearby: string;
  peakDesc: string;
  keepSearching: string;
  notifyPeakBtn: string;
  notifyPeakOn: string;
  cancelSignal: string;
  // Settings sections
  secNewMsg: string;
  secAppearance: string;
  secChatOpen: string;
  secQuickChat: string;
  secPaid: string;
  secInfo: string;
  lightTheme: string;
  darkTheme: string;
  showThemeHome: string;
  vibrate: string;
  sound: string;
  notifyBgOnly: string;
  quickAlerts: string;
  // Home whispers & NoAds
  whispers: string[];
  noAdsTitle: string;
  noAdsSub: string;
  planWeek: string;
  planMonth: string;
  planYear: string;
  perWeek: string;
  perMonth: string;
  perYear: string;
  autoRenewNote: string;
  continuePay: string;
}

const UK: Strings = {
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
  back: '← назад',
  backToSilence: '← назад у тишу',
  privacy: 'Політика конфіденційності',
  holdHint: 'натисни і тримай',
  signalSent: 'сигнал надіслано',
  accumulating: 'Накопичуємо тихий сигнал…',
  noAds: 'Вимкнути рекламу',
  adsDisabled: 'Реклама вимкнена',
  settingsTitle: 'Налаштування',
  languageLabel: 'Мова',
  setupTitle: 'Кілька слів\nперед початком',
  onlineNow: 'Зараз у застосунку:',
  labelMe: 'Я',
  girl: 'Дівчина',
  boy: 'Хлопець',
  labelSeeking: 'Шукаю',
  seekingGirl: 'Дівчину',
  seekingBoy: 'Хлопця',
  seekingAny: 'Байдуже',
  labelAge: 'Твій вік',
  labelPartner: 'Чи є в тебе дівчина чи хлопець?',
  yes: 'Так',
  no: 'Ні',
  choiceTitle: 'Чого тобі зараз\nне вистачає?',
  choiceSubtitle: 'Обери один напрям — ми надішлемо тихий сигнал тим, хто поруч.',
  romanceTitle: 'Шукаю романтику',
  romanceSub: 'Теплої розмови, ніжності чи вечірньої прогулянки вдвох',
  friendsTitle: 'Нових друзів',
  friendsSub: 'Своєї людини, з якою легко і говорити, і мовчати',
  eventTitle: 'Компанію на подію',
  eventSub: 'Піти на каву, кіно, концерт або просто пройтись містом',
  romanceBlocked: 'Недоступно, якщо у тебе вже є друга половинка',
  quickChatBtn: '⚡ Швидкий чат — знайти будь-кого',
  choiceFootnote: 'Анонімно · Без профілів',
  sendingSignal: 'Надсилаємо тихий сигнал…',
  listeningNearby: 'Слухаємо, хто поруч…',
  radarSub: 'Шукаємо людину з таким самим вибором у радіусі 5 км',
  nobodyNearby: 'Зараз поруч нікого немає',
  peakDesc:
    'Краще зайти у застосунок о 18:00 після роботи — тоді більше людей онлайн одночасно, і знайти співрозмовника поруч набагато швидше.',
  keepSearching: 'Продовжити пошук',
  notifyPeakBtn: '🔔 Повідомити про велику активність',
  notifyPeakOn: '✓ Повідомимо про велику активність',
  cancelSignal: 'Скасувати сигнал',
  secNewMsg: 'Нове повідомлення в чаті',
  secAppearance: 'Оформлення',
  secChatOpen: 'Відкриття і закриття чату',
  secQuickChat: 'Швидкий чат',
  secPaid: 'Платний функціонал',
  secInfo: 'Інформація',
  lightTheme: 'Світла тема',
  darkTheme: 'Темна тема',
  showThemeHome: 'Показувати вибір теми на головному екрані',
  vibrate: 'Вібрація',
  sound: 'Звук',
  notifyBgOnly: 'Сповіщати лише у фоновому режимі',
  quickAlerts: 'Отримувати сповіщення про швидкий чат',
  whispers: [
    'Ти не один у цій тиші.',
    'Іноді достатньо одного тихого сигналу.',
    'Хтось поруч відчуває те саме прямо зараз.',
    'Натисни, коли захочеш бути почутим.',
  ],
  noAdsTitle: 'Вимкнення реклами',
  noAdsSub:
    'Оформлюючи підписку, ви підтримуєте проєкт і отримуєте вимкнення реклами в застосунку',
  planWeek: 'Тижнева підписка',
  planMonth: 'Місячна підписка',
  planYear: 'Річна підписка',
  perWeek: '/ тиждень',
  perMonth: '/ місяць',
  perYear: '/ рік',
  autoRenewNote:
    'Підписка продовжується автоматично,\nви можете скасувати її в будь-який час.',
  continuePay: 'Продовжити',
};

const RU: Strings = {
  appName: 'Откликнись',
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
  back: '← назад',
  backToSilence: '← назад в тишину',
  privacy: 'Политика конфиденциальности',
  holdHint: 'нажми и удерживай',
  signalSent: 'сигнал отправлен',
  accumulating: 'Накапливаем тихий сигнал…',
  noAds: 'Отключить рекламу',
  adsDisabled: 'Реклама отключена',
  settingsTitle: 'Настройки',
  languageLabel: 'Язык',
  setupTitle: 'Несколько слов\nперед началом',
  onlineNow: 'Сейчас в приложении:',
  labelMe: 'Я',
  girl: 'Девушка',
  boy: 'Парень',
  labelSeeking: 'Ищу',
  seekingGirl: 'Девушку',
  seekingBoy: 'Парня',
  seekingAny: 'Неважно',
  labelAge: 'Твой возраст',
  labelPartner: 'Есть ли у тебя девушка или парень?',
  yes: 'Да',
  no: 'Нет',
  choiceTitle: 'Чего тебе сейчас\nне хватает?',
  choiceSubtitle: 'Выбери одно направление — мы отправим тихий сигнал тем, кто рядом.',
  romanceTitle: 'Ищу романтику',
  romanceSub: 'Тёплого разговора, нежности или вечерней прогулки вдвоём',
  friendsTitle: 'Новых друзей',
  friendsSub: 'Своего человека, с которым легко и говорить, и молчать',
  eventTitle: 'Компанию на событие',
  eventSub: 'Сходить на кофе, в кино, на концерт или просто пройтись по городу',
  romanceBlocked: 'Недоступно, если у тебя уже есть вторая половинка',
  quickChatBtn: '⚡ Быстрый чат — найти любого',
  choiceFootnote: 'Анонимно · Без профилей',
  sendingSignal: 'Отправляем тихий сигнал…',
  listeningNearby: 'Слушаем, кто рядом…',
  radarSub: 'Ищем человека с таким же выбором в радиусе 5 км',
  nobodyNearby: 'Сейчас рядом никого нет',
  peakDesc:
    'Лучше зайти в приложение в 18:00 после работы — тогда больше людей онлайн одновременно, и найти собеседника рядом намного быстрее.',
  keepSearching: 'Продолжить поиск',
  notifyPeakBtn: '🔔 Сообщить о высокой активности',
  notifyPeakOn: '✓ Сообщим о высокой активности',
  cancelSignal: 'Отменить сигнал',
  secNewMsg: 'Новое сообщение в чате',
  secAppearance: 'Оформление',
  secChatOpen: 'Открытие и закрытие чата',
  secQuickChat: 'Быстрый чат',
  secPaid: 'Платный функционал',
  secInfo: 'Информация',
  lightTheme: 'Светлая тема',
  darkTheme: 'Тёмная тема',
  showThemeHome: 'Показывать выбор темы на главном экране',
  vibrate: 'Вибрация',
  sound: 'Звук',
  notifyBgOnly: 'Уведомлять только в фоновом режиме',
  quickAlerts: 'Получать уведомления о быстром чате',
  whispers: [
    'Ты не один в этой тишине.',
    'Иногда достаточно одного тихого сигнала.',
    'Кто-то рядом чувствует то же самое прямо сейчас.',
    'Нажми, когда захочешь быть услышанным.',
  ],
  noAdsTitle: 'Отключение рекламы',
  noAdsSub:
    'Оформляя подписку, вы поддерживаете проект и отключаете рекламу в приложении',
  planWeek: 'Недельная подписка',
  planMonth: 'Месячная подписка',
  planYear: 'Годовая подписка',
  perWeek: '/ неделя',
  perMonth: '/ месяц',
  perYear: '/ год',
  autoRenewNote:
    'Подписка продлевается автоматически,\nвы можете отменить её в любой момент.',
  continuePay: 'Продолжить',
};

const EN: Strings = {
  appName: 'Reach Out',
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
  back: '← back',
  backToSilence: '← back to silence',
  privacy: 'Privacy Policy',
  holdHint: 'press and hold',
  signalSent: 'signal sent',
  accumulating: 'Gathering a quiet signal…',
  noAds: 'Remove ads',
  adsDisabled: 'Ads removed',
  settingsTitle: 'Settings',
  languageLabel: 'Language',
  setupTitle: 'A few words\nbefore we start',
  onlineNow: 'Online now:',
  labelMe: 'I am',
  girl: 'Woman',
  boy: 'Man',
  labelSeeking: 'Looking for',
  seekingGirl: 'Woman',
  seekingBoy: 'Man',
  seekingAny: 'Anyone',
  labelAge: 'Your age',
  labelPartner: 'Are you in a relationship?',
  yes: 'Yes',
  no: 'No',
  choiceTitle: 'What do you need\nright now?',
  choiceSubtitle: 'Pick one direction — we will send a quiet signal to people nearby.',
  romanceTitle: 'Romance',
  romanceSub: 'Warm conversation, tenderness, or an evening walk together',
  friendsTitle: 'New friends',
  friendsSub: 'Someone easy to talk to — or just sit in silence with',
  eventTitle: 'Event company',
  eventSub: 'Grab coffee, go to a movie, concert, or walk around the city',
  romanceBlocked: 'Unavailable while you are in a relationship',
  quickChatBtn: '⚡ Quick chat — find anyone',
  choiceFootnote: 'Anonymous · No profiles',
  sendingSignal: 'Sending a quiet signal…',
  listeningNearby: 'Listening for someone nearby…',
  radarSub: 'Searching for a matching person within 5 km',
  nobodyNearby: 'No one nearby right now',
  peakDesc:
    'Try opening the app at 18:00 after work — more people are online together, making it much faster to find someone nearby.',
  keepSearching: 'Keep searching',
  notifyPeakBtn: '🔔 Notify on high activity',
  notifyPeakOn: '✓ High-activity alerts enabled',
  cancelSignal: 'Cancel signal',
  secNewMsg: 'New chat message',
  secAppearance: 'Appearance',
  secChatOpen: 'Opening & closing chat',
  secQuickChat: 'Quick chat',
  secPaid: 'Premium',
  secInfo: 'Information',
  lightTheme: 'Light theme',
  darkTheme: 'Dark theme',
  showThemeHome: 'Show theme toggle on home screen',
  vibrate: 'Vibration',
  sound: 'Sound',
  notifyBgOnly: 'Notify only in background',
  quickAlerts: 'Receive quick-chat alerts',
  whispers: [
    'You are not alone in this silence.',
    'Sometimes one quiet signal is enough.',
    'Someone nearby feels the exact same way right now.',
    'Hold when you want to be heard.',
  ],
  noAdsTitle: 'Remove Ads',
  noAdsSub:
    'By subscribing, you support the project and remove all ads in the app',
  planWeek: 'Weekly plan',
  planMonth: 'Monthly plan',
  planYear: 'Yearly plan',
  perWeek: '/ week',
  perMonth: '/ month',
  perYear: '/ year',
  autoRenewNote: 'Auto-renews at the end of each period.\nCancel anytime.',
  continuePay: 'Continue',
};

const DE: Strings = {
  appName: 'Melde dich',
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
  backToSilence: '← zurück in die Stille',
  privacy: 'Datenschutz',
  holdHint: 'gedrückt halten',
  signalSent: 'Signal gesendet',
  accumulating: 'Leises Signal wird gesammelt…',
  noAds: 'Werbung entfernen',
  adsDisabled: 'Werbung entfernt',
  settingsTitle: 'Einstellungen',
  languageLabel: 'Sprache',
  setupTitle: 'Ein paar Worte\nvor dem Start',
  onlineNow: 'Jetzt online:',
  labelMe: 'Ich bin',
  girl: 'Frau',
  boy: 'Mann',
  labelSeeking: 'Ich suche',
  seekingGirl: 'Frau',
  seekingBoy: 'Mann',
  seekingAny: 'Egal',
  labelAge: 'Dein Alter',
  labelPartner: 'Bist du in einer Beziehung?',
  yes: 'Ja',
  no: 'Nein',
  choiceTitle: 'Was fehlt dir\ngerade?',
  choiceSubtitle: 'Wähle eine Richtung — wir senden ein leises Signal an Menschen in der Nähe.',
  romanceTitle: 'Romantik',
  romanceSub: 'Warmes Gespräch, Zärtlichkeit oder ein Abendspaziergang zu zweit',
  friendsTitle: 'Neue Freunde',
  friendsSub: 'Jemand, mit dem man leicht reden oder einfach schweigen kann',
  eventTitle: 'Begleitung für ein Event',
  eventSub: 'Kaffee, Kino, Konzert oder einfach durch die Stadt spazieren',
  romanceBlocked: 'Nicht verfügbar, wenn du bereits vergeben bist',
  quickChatBtn: '⚡ Schnell-Chat — jemanden finden',
  choiceFootnote: 'Anonym · Keine Profile',
  sendingSignal: 'Sende leises Signal…',
  listeningNearby: 'Höre, wer in der Nähe ist…',
  radarSub: 'Suche nach einer passenden Person im Umkreis von 5 km',
  nobodyNearby: 'Gerade ist niemand in der Nähe',
  peakDesc:
    'Schau am besten um 18:00 Uhr nach der Arbeit vorbei — dann sind mehr Menschen gleichzeitig online.',
  keepSearching: 'Weiter suchen',
  notifyPeakBtn: '🔔 Bei hoher Aktivität benachrichtigen',
  notifyPeakOn: '✓ Aktivitätsbenachrichtigung aktiv',
  cancelSignal: 'Signal abbrechen',
  secNewMsg: 'Neue Chat-Nachricht',
  secAppearance: 'Darstellung',
  secChatOpen: 'Chat öffnen & schließen',
  secQuickChat: 'Schnell-Chat',
  secPaid: 'Premium',
  secInfo: 'Information',
  lightTheme: 'Helles Design',
  darkTheme: 'Dunkles Design',
  showThemeHome: 'Design-Schalter auf dem Startbildschirm zeigen',
  vibrate: 'Vibration',
  sound: 'Ton',
  notifyBgOnly: 'Nur im Hintergrund benachrichtigen',
  quickAlerts: 'Schnell-Chat-Benachrichtigungen erhalten',
  whispers: [
    'Du bist nicht allein in dieser Stille.',
    'Manchmal reicht ein einziges leises Signal.',
    'Jemand in der Nähe fühlt gerade genauso.',
    'Halte gedrückt, wenn du gehört werden möchtest.',
  ],
  noAdsTitle: 'Werbung entfernen',
  noAdsSub: 'Mit einem Abo unterstützt du das Projekt und entfernst alle Werbeanzeigen',
  planWeek: 'Wochenabo',
  planMonth: 'Monatsabo',
  planYear: 'Jahresabo',
  perWeek: '/ Woche',
  perMonth: '/ Monat',
  perYear: '/ Jahr',
  autoRenewNote: 'Verlängert sich automatisch.\nJederzeit kündbar.',
  continuePay: 'Weiter',
};

const JA: Strings = {
  ...EN,
  appName: '応えて',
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
  backToSilence: '← 静寂へ戻る',
  privacy: 'プライバシーポリシー',
  holdHint: '長押ししてください',
  signalSent: 'シグナル送信完了',
  accumulating: '静かなシグナルを集めています…',
  noAds: '広告を非表示',
  adsDisabled: '広告非表示中',
  settingsTitle: '設定',
  languageLabel: '言語',
  setupTitle: '始める前に\n少しだけ',
  onlineNow: '現在のオンライン:',
  labelMe: 'あなた',
  girl: '女性',
  boy: '男性',
  labelSeeking: '探している相手',
  seekingGirl: '女性',
  seekingBoy: '男性',
  seekingAny: '誰でも',
  labelAge: '年齢',
  labelPartner: '恋人はいますか？',
  yes: 'はい',
  no: 'いいえ',
  choiceTitle: '今、何を\n求めていますか？',
  choiceSubtitle: '1つ選んでください — 近くの人へ静かなシグナルを送ります。',
  romanceTitle: 'ロマンス',
  romanceSub: '温かい会話や夜の散歩を一緒に',
  friendsTitle: '新しい友達',
  friendsSub: '気楽に話せる、または静かに過ごせる人',
  eventTitle: 'イベントの仲間',
  eventSub: 'カフェ、映画、ライブ、街歩き',
  romanceBlocked: '恋人がいる場合は利用できません',
  quickChatBtn: '⚡ クイックチャット — 誰かを探す',
  choiceFootnote: '匿名 · プロフィール不要',
  sendingSignal: '静かなシグナルを送信中…',
  listeningNearby: '近くの人を探しています…',
  radarSub: '半径5km以内で同じ目的の人を検索中',
  nobodyNearby: '現在、近くに誰もいません',
  keepSearching: '検索を続ける',
  notifyPeakBtn: '🔔 アクティブ時に通知する',
  notifyPeakOn: '✓ 通知がオンになりました',
  cancelSignal: 'キャンセル',
  secNewMsg: '新着メッセージ',
  secAppearance: '外観',
  secChatOpen: 'チャットの開閉',
  secQuickChat: 'クイックチャット',
  secPaid: 'プレミアム',
  secInfo: '情報',
  lightTheme: 'ライトテーマ',
  darkTheme: 'ダークテーマ',
  showThemeHome: 'ホーム画面にテーマ切替を表示',
  vibrate: 'バイブレーション',
  sound: 'サウンド',
  notifyBgOnly: 'バックグラウンド時のみ通知',
  quickAlerts: 'クイックチャット通知を受け取る',
  peakDesc: '仕事終わりの18:00頃が最もアクティブです。その時間にまた開いてみてください。',
  whispers: [
    'この静寂の中で、あなたは一人じゃない。',
    'たった一つの静かなシグナルで十分なこともある。',
    'すぐ近くで同じ気持ちの誰かがいる。',
    '誰かに届いてほしいとき、長押しして。',
  ],
  noAdsTitle: '広告を非表示',
  noAdsSub: 'サブスクリプションでプロジェクトを支援し、すべての広告を非表示にします',
  planWeek: '週間プラン',
  planMonth: '月間プラン',
  planYear: '年間プラン',
  perWeek: '/ 週',
  perMonth: '/ 月',
  perYear: '/ 年',
  autoRenewNote: '期間終了時に自動更新されます。\nいつでもキャンセル可能。',
  continuePay: '続ける',
};

const KO: Strings = {
  ...EN,
  appName: '응답해줘',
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
  ageDeniedSub: '만 18세 이상만 이용할 수 있습니다.',
  back: '← 뒤로',
  backToSilence: '← 침묵으로 돌아가기',
  privacy: '개인정보 처리방침',
  holdHint: '길게 누르세요',
  signalSent: '신호 전송됨',
  accumulating: '조용한 신호를 모으는 중…',
  noAds: '광고 제거',
  adsDisabled: '광고 제거됨',
  settingsTitle: '설정',
  languageLabel: '언어',
  setupTitle: '시작하기 전에\n몇 가지만요',
  onlineNow: '현재 접속 중:',
  labelMe: '나는',
  girl: '여성',
  boy: '남성',
  labelSeeking: '찾는 상대',
  seekingGirl: '여성',
  seekingBoy: '남성',
  seekingAny: '상관없음',
  labelAge: '나이',
  labelPartner: '현재 연인이 있나요?',
  yes: '예',
  no: '아니요',
  choiceTitle: '지금 무엇이\n필요한가요?',
  romanceTitle: '로맨스',
  friendsTitle: '새로운 친구',
  eventTitle: '이벤트 동행',
  quickChatBtn: '⚡ 빠른 채팅 — 아무나 찾기',
  choiceFootnote: '익명 · 프로필 없음',
  sendingSignal: '조용한 신호를 보내는 중…',
  listeningNearby: '주변 사람을 찾는 중…',
  nobodyNearby: '지금 주변에 아무도 없어요',
  keepSearching: '계속 찾기',
  cancelSignal: '신호 취소',
  secNewMsg: '새 메시지',
  secAppearance: '화면 테마',
  secChatOpen: '채팅 열기 및 닫기',
  secQuickChat: '빠른 채팅',
  secPaid: '프리미엄',
  secInfo: '정보',
  lightTheme: '라이트 테마',
  darkTheme: '다크 테마',
  showThemeHome: '홈 화면에 테마 전환 버튼 표시',
  vibrate: '진동',
  sound: '소리',
  notifyBgOnly: '백그라운드에서만 알림 받기',
  quickAlerts: '빠른 채팅 알림 받기',
  choiceSubtitle: '하나를 선택하세요 — 근처 사람에게 조용한 신호를 보냅니다.',
  romanceSub: '따뜻한 대화나 저녁 산책을 함께',
  friendsSub: '편하게 이야기하거나 함께 침묵할 수 있는 사람',
  eventSub: '커피, 영화, 공연 또는 도시 산책',
  romanceBlocked: '연인이 있는 경우 이용할 수 없습니다',
  radarSub: '반경 5km 이내에서 같은 목적의 사람을 찾는 중',
  peakDesc: '퇴근 후 18:00에 접속해 보세요 — 더 많은 사람들이 동시에 온라인 상태입니다.',
  notifyPeakBtn: '🔔 활동이 많을 때 알림 받기',
  notifyPeakOn: '✓ 활동 알림이 켜졌습니다',
  whispers: [
    '이 침묵 속에 당신은 혼자가 아니에요.',
    '때로는 단 하나의 조용한 신호면 충분해요.',
    '가까운 곳에 지금 같은 마음인 사람이 있어요.',
    '누군가에게 닿고 싶을 때 길게 누르세요.',
  ],
  noAdsTitle: '광고 제거',
  noAdsSub: '구독으로 프로젝트를 후원하고 모든 광고를 제거하세요',
  planWeek: '주간 구독',
  planMonth: '월간 구독',
  planYear: '연간 구독',
  perWeek: '/ 주',
  perMonth: '/ 월',
  perYear: '/ 년',
  autoRenewNote: '매 기간 종료 시 자동 갱신됩니다.\n언제든지 취소할 수 있습니다.',
  continuePay: '계속',
};

const ZH: Strings = {
  ...EN,
  appName: '回应我',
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
  backToSilence: '← 回到静谧',
  privacy: '隐私政策',
  holdHint: '长按此处',
  signalSent: '信号已发送',
  accumulating: '正在汇聚静谧信号…',
  noAds: '移除广告',
  adsDisabled: '广告已移除',
  settingsTitle: '设置',
  languageLabel: '语言',
  setupTitle: '开始之前\n简单了解',
  onlineNow: '当前在线：',
  labelMe: '我是',
  girl: '女生',
  boy: '男生',
  labelSeeking: '寻找',
  seekingGirl: '女生',
  seekingBoy: '男生',
  seekingAny: '不限',
  labelAge: '你的年龄',
  labelPartner: '你现在有伴侣吗？',
  yes: '有',
  no: '没有',
  choiceTitle: '你现在\n需要什么？',
  romanceTitle: '寻找浪漫',
  friendsTitle: '结交新朋友',
  eventTitle: '活动同伴',
  quickChatBtn: '⚡ 快速聊天 — 寻找任何人',
  choiceFootnote: '匿名 · 无需个人资料',
  sendingSignal: '正在发送静谧信号…',
  listeningNearby: '正在寻找附近的人…',
  nobodyNearby: '目前附近没有人',
  keepSearching: '继续寻找',
  cancelSignal: '取消信号',
  secNewMsg: '新消息通知',
  secAppearance: '外观',
  secChatOpen: '打开与关闭聊天',
  secQuickChat: '快速聊天',
  secPaid: '高级功能',
  secInfo: '信息',
  lightTheme: '浅色主题',
  darkTheme: '深色主题',
  showThemeHome: '在主屏幕显示主题切换按钮',
  vibrate: '震动',
  sound: '声音',
  notifyBgOnly: '仅在后台时通知',
  quickAlerts: '接收快速聊天通知',
  choiceSubtitle: '选择一个方向 — 我们将向附近的人发送静谧信号。',
  romanceSub: '温暖的交谈、温柔的陪伴或傍晚一起散步',
  friendsSub: '一个可以轻松聊天或静静陪伴的人',
  eventSub: '喝咖啡、看电影、听演唱会或城市漫步',
  romanceBlocked: '已有伴侣时无法使用此选项',
  radarSub: '正在搜索 5 公里内有相同选择的人',
  peakDesc: '建议下班后 18:00 再打开应用 — 那时同时在线的人更多，更容易找到附近的人。',
  notifyPeakBtn: '🔔 活跃高峰时通知我',
  notifyPeakOn: '✓ 已开启活跃高峰通知',
  whispers: [
    '在这片静谧中，你并不孤单。',
    '有时候，一个安静的信号就足够了。',
    '附近正有人和你有同样的感受。',
    '想要被听见时，长按这里。',
  ],
  noAdsTitle: '移除广告',
  noAdsSub: '订阅即可支持项目并移除应用内所有广告',
  planWeek: '周订阅',
  planMonth: '月订阅',
  planYear: '年订阅',
  perWeek: '/ 周',
  perMonth: '/ 月',
  perYear: '/ 年',
  autoRenewNote: '每期结束时自动续订。\n随时可以取消。',
  continuePay: '继续',
};

const TRANSLATIONS: Record<Locale, Strings> = {
  uk: UK,
  ru: RU,
  en: EN,
  de: DE,
  ja: JA,
  ko: KO,
  zh: ZH,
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
  t: UK,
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
