import React, { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { CompanionProfile, INTENTS, IntentOption } from './src/theme';
import { ThemeProvider, useTheme } from './src/ThemeContext';
import { SettingsProvider, useSettings } from './src/SettingsContext';
import { I18nProvider } from './src/I18nContext';
import {
  broadcastQuickChatAccept,
  QuickChatInvite,
  subscribeOnlineCount,
  subscribeQuickChatAlerts,
} from './src/services/realtime';
import { soundEngine } from './src/utils/sound';
import { pulseVibration } from './src/utils/vibration';
import { initAdMob, showNativeInterstitialAd } from './src/services/admob';
import { initPushNotifications } from './src/services/push';
import { LanguageScreen } from './src/screens/LanguageScreen';
import { AgeGateScreen } from './src/screens/AgeGateScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { ProfileSetupScreen, UserSetup } from './src/screens/ProfileSetupScreen';
import { ChoiceScreen } from './src/screens/ChoiceScreen';
import { RadarScreen } from './src/screens/RadarScreen';
import { ChatScreen } from './src/screens/ChatScreen';
import { AdScreen } from './src/screens/AdScreen';
import { NoAdsScreen } from './src/screens/NoAdsScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';

type Screen =
  | 'language'
  | 'languageSettings'
  | 'age'
  | 'home'
  | 'noAds'
  | 'settings'
  | 'setup'
  | 'choice'
  | 'radar'
  | 'chat'
  | 'ad';

function AppContent() {
  const { theme } = useTheme();
  const { settings } = useSettings();
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const [screen, setScreen] = useState<Screen>('language');
  const screenRef = useRef<Screen>(screen);
  screenRef.current = screen;
  const [setup, setSetup] = useState<UserSetup>({
    gender: null,
    seeking: null,
    ageRange: null,
    hasPartner: null,
  });
  const [selectedIntent, setSelectedIntent] = useState<IntentOption | null>(null);
  const [isQuickRadar, setIsQuickRadar] = useState(false);
  const [companion, setCompanion] = useState<CompanionProfile | null>(null);
  const [roomId, setRoomId] = useState<string | undefined>(undefined);
  const [adsDisabled, setAdsDisabled] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem('vidguknys_no_ads') === '1';
    }
    return false;
  });
  const [quickInvite, setQuickInvite] = useState<QuickChatInvite | null>(null);
  const lastPeakNotifiedRef = useRef<number>(0);

  useEffect(() => {
    initAdMob();
    initPushNotifications();
  }, []);

  useEffect(() => {
    return subscribeQuickChatAlerts((invite) => {
      if (!settingsRef.current.quickChatAlerts) return;
      if (screenRef.current === 'chat') return;
      setQuickInvite(invite);
      pulseVibration(55);
      soundEngine.playMessageSound();
    });
  }, []);

  const openQuickChatRoom = (liveRoomId: string) => {
    broadcastQuickChatAccept(liveRoomId);
    const friendsIntent = INTENTS.find((i) => i.id === 'friends') ?? INTENTS[0];
    setSelectedIntent(friendsIntent);
    setIsQuickRadar(false);
    setCompanion({
      id: `quick-${liveRoomId}`,
      name: 'Швидкий чат',
      distance: 'швидкий чат',
      mood: '',
      openingMessage: '',
      replies: [],
    });
    setRoomId(liveRoomId);
    setQuickInvite(null);
    setScreen('chat');
  };

  const handleStartQuickChat = () => {
    const friendsIntent = INTENTS.find((i) => i.id === 'friends') ?? INTENTS[0];
    setSelectedIntent(friendsIntent);
    setIsQuickRadar(true);
    setScreen('radar');
  };

  useEffect(() => {
    const HIGH_ACTIVITY_THRESHOLD = 2;
    const COOLDOWN_MS = 5 * 60 * 1000;

    return subscribeOnlineCount((count) => {
      if (count < HIGH_ACTIVITY_THRESHOLD) return;
      if (typeof window === 'undefined') return;
      const enabled =
        window.localStorage?.getItem('vidguknys_notify_peak') === '1';
      if (!enabled) return;

      const now = Date.now();
      if (now - lastPeakNotifiedRef.current < COOLDOWN_MS) return;
      lastPeakNotifiedRef.current = now;

      if ('Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification('Відгукнись — висока активність!', {
            body: `Зараз у застосунку вже ${count} користувачів онлайн. Заходь, щоб знайти співрозмовника поруч!`,
          });
        } catch {
          // ignore
        }
      }
    });
  }, []);

  const handleSubscribeNoAds = () => {
    setAdsDisabled(true);
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem('vidguknys_no_ads', '1');
    }
    setScreen('home');
  };

  const handleSelectIntent = (intent: IntentOption) => {
    setSelectedIntent(intent);
    setIsQuickRadar(false);
    setScreen('radar');
  };

  const handleMatchAccepted = (profile: CompanionProfile, liveRoomId?: string) => {
    if (!liveRoomId) return;
    setCompanion(profile);
    setRoomId(liveRoomId);
    setIsQuickRadar(false);
    setScreen('chat');
  };

  const handleReset = () => {
    setScreen('home');
    setSelectedIntent(null);
    setCompanion(null);
    setRoomId(undefined);
    setIsQuickRadar(false);
    setQuickInvite(null);
  };

  return (
    <View
      style={[
        styles.outer,
        { backgroundColor: Platform.OS === 'web' ? theme.outerBg : theme.bg },
      ]}
    >
      <StatusBar style={theme.isLight ? 'dark' : 'light'} />
      <SafeAreaView
        style={[
          styles.shell,
          {
            backgroundColor: theme.bg,
            borderColor: theme.border,
          },
        ]}
      >
        <View
          pointerEvents="none"
          style={[
            styles.ambientOrbTop,
            {
              backgroundColor: theme.isLight
                ? 'rgba(56, 212, 255, 0.16)'
                : 'rgba(0, 168, 255, 0.14)',
            },
          ]}
        />
        <View
          pointerEvents="none"
          style={[
            styles.ambientOrbBottom,
            {
              backgroundColor: theme.isLight
                ? 'rgba(168, 85, 247, 0.12)'
                : 'rgba(124, 58, 237, 0.16)',
            },
          ]}
        />
        {quickInvite && screen !== 'chat' && (
          <View style={[styles.quickOverlay, { backgroundColor: theme.bg }]}>
            <View
              style={[
                styles.quickCard,
                {
                  backgroundColor: theme.bgCard,
                  borderColor: '#38D4FF',
                },
              ]}
            >
              <View style={styles.quickIconWrap}>
                <Text style={styles.quickIcon}>⚡</Text>
              </View>
              <Text style={[styles.quickTitle, { color: theme.text }]}>
                Хтось терміново шукає співрозмовника
              </Text>
              <Text style={[styles.quickSub, { color: theme.textMuted }]}>
                Людина просто зараз чекає на розмову. Натисни нижче, щоб одразу
                відкрити швидкий чат.
              </Text>

              <Pressable
                onPress={() => openQuickChatRoom(quickInvite.roomId)}
                style={({ pressed }) => [
                  styles.quickPrimaryBtn,
                  pressed && { opacity: 0.85 },
                ]}
              >
                <Text style={styles.quickPrimaryText}>
                  Відкрити швидкий чат
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setQuickInvite(null)}
                style={styles.quickDismissBtn}
                hitSlop={10}
              >
                <Text style={[styles.quickDismissText, { color: theme.textMuted }]}>
                  Не зараз
                </Text>
              </Pressable>
            </View>
          </View>
        )}
        {screen === 'language' && (
          <LanguageScreen onDone={() => setScreen('age')} />
        )}
        {screen === 'languageSettings' && (
          <LanguageScreen
            isFromSettings
            onDone={() => setScreen('settings')}
          />
        )}
        {screen === 'age' && (
          <AgeGateScreen onConfirmAdult={() => setScreen('home')} />
        )}
        {screen === 'home' && (
          <HomeScreen
            adsDisabled={adsDisabled}
            onPressLonely={() => setScreen('setup')}
            onOpenNoAds={() => setScreen('noAds')}
            onOpenSettings={() => setScreen('settings')}
          />
        )}
        {screen === 'noAds' && (
          <NoAdsScreen
            adsDisabled={adsDisabled}
            onSubscribe={handleSubscribeNoAds}
            onBack={() => setScreen('home')}
          />
        )}
        {screen === 'settings' && (
          <SettingsScreen
            adsDisabled={adsDisabled}
            onOpenNoAds={() => setScreen('noAds')}
            onOpenLanguage={() => setScreen('languageSettings')}
            onBack={() => setScreen('home')}
          />
        )}
        {screen === 'setup' && (
          <ProfileSetupScreen
            setup={setup}
            onChange={setSetup}
            onContinue={() => setScreen('choice')}
            onBack={() => setScreen('home')}
          />
        )}
        {screen === 'choice' && (
          <ChoiceScreen
            hasPartner={setup.hasPartner === true}
            onSelectIntent={handleSelectIntent}
            onQuickChat={handleStartQuickChat}
            onBack={() => setScreen('setup')}
          />
        )}
        {screen === 'radar' && selectedIntent && (
          <RadarScreen
            intent={selectedIntent}
            setup={setup}
            isQuickChat={isQuickRadar}
            onMatchAccepted={handleMatchAccepted}
            onCancel={() => {
              setIsQuickRadar(false);
              setScreen('choice');
            }}
          />
        )}
        {screen === 'chat' && selectedIntent && companion && roomId && (
          <ChatScreen
            intent={selectedIntent}
            companion={companion}
            roomId={roomId}
            onEndChat={() => {
              if (adsDisabled) {
                handleReset();
                return;
              }
              showNativeInterstitialAd().then((shownNatively) => {
                if (shownNatively) {
                  handleReset();
                } else {
                  setScreen('ad');
                }
              });
            }}
            onPeerEnded={handleReset}
          />
        )}
        {screen === 'ad' && <AdScreen onFinishAd={handleReset} />}
      </SafeAreaView>
    </View>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <ThemeProvider>
        <SettingsProvider>
          <AppContent />
        </SettingsProvider>
      </ThemeProvider>
    </I18nProvider>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shell: {
    flex: 1,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 430 : undefined,
    maxHeight: Platform.OS === 'web' ? 860 : undefined,
    overflow: 'hidden',
    ...(Platform.OS === 'web'
      ? {
          borderRadius: 28,
          borderWidth: 1,
        }
      : {}),
  },
  ambientOrbTop: {
    position: 'absolute',
    top: -110,
    left: -80,
    width: 280,
    height: 280,
    borderRadius: 140,
    ...(Platform.OS === 'web' ? ({ filter: 'blur(70px)' } as object) : {}),
  },
  ambientOrbBottom: {
    position: 'absolute',
    bottom: -120,
    right: -90,
    width: 300,
    height: 300,
    borderRadius: 150,
    ...(Platform.OS === 'web' ? ({ filter: 'blur(80px)' } as object) : {}),
  },
  quickOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    zIndex: 50,
  },
  quickCard: {
    width: '100%',
    borderRadius: 24,
    borderWidth: 1.5,
    padding: 28,
    alignItems: 'center',
    gap: 14,
  },
  quickIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(56, 212, 255, 0.14)',
    borderWidth: 1.5,
    borderColor: '#38D4FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  quickIcon: {
    fontSize: 28,
  },
  quickTitle: {
    fontSize: 22,
    fontWeight: '400',
    textAlign: 'center',
    lineHeight: 29,
  },
  quickSub: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 8,
  },
  quickPrimaryBtn: {
    width: '100%',
    paddingVertical: 15,
    borderRadius: 14,
    backgroundColor: '#38D4FF',
    alignItems: 'center',
  },
  quickPrimaryText: {
    color: '#0B0D12',
    fontSize: 15,
    fontWeight: '700',
  },
  quickDismissBtn: {
    paddingVertical: 8,
  },
  quickDismissText: {
    fontSize: 14,
  },
});
