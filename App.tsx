import React, { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { CompanionProfile, IntentOption } from './src/theme';
import { ThemeProvider, useTheme } from './src/ThemeContext';
import { SettingsProvider } from './src/SettingsContext';
import { subscribeOnlineCount } from './src/services/realtime';
import { soundEngine } from './src/utils/sound';
import { pulseVibration } from './src/utils/vibration';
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
  const [screen, setScreen] = useState<Screen>('age');
  const [setup, setSetup] = useState<UserSetup>({
    gender: null,
    seeking: null,
    ageRange: null,
    hasPartner: null,
  });
  const [selectedIntent, setSelectedIntent] = useState<IntentOption | null>(null);
  const [companion, setCompanion] = useState<CompanionProfile | null>(null);
  const [roomId, setRoomId] = useState<string | undefined>(undefined);
  const [adsDisabled, setAdsDisabled] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem('vidguknys_no_ads') === '1';
    }
    return false;
  });
  const [peakBannerCount, setPeakBannerCount] = useState<number | null>(null);
  const lastPeakNotifiedRef = useRef<number>(0);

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

      setPeakBannerCount(count);
      pulseVibration(60);
      soundEngine.playMessageSound();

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
    setScreen('radar');
  };

  const handleMatchAccepted = (profile: CompanionProfile, liveRoomId?: string) => {
    setCompanion(profile);
    setRoomId(liveRoomId);
    setScreen('chat');
  };

  const handleReset = () => {
    setScreen('home');
    setSelectedIntent(null);
    setCompanion(null);
    setRoomId(undefined);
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
        {peakBannerCount !== null && (
          <Pressable
            onPress={() => {
              setPeakBannerCount(null);
              if (screen === 'home' || screen === 'age') setScreen('setup');
            }}
            style={[
              styles.peakBanner,
              { backgroundColor: theme.bgCard, borderColor: '#4CAF6A' },
            ]}
          >
            <Text style={[styles.peakBannerText, { color: theme.text }]}>
              🔔 Висока активність! Зараз онлайн: {peakBannerCount}
            </Text>
            <Text style={styles.peakBannerClose}>✕</Text>
          </Pressable>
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
            onBack={() => setScreen('setup')}
          />
        )}
        {screen === 'radar' && selectedIntent && (
          <RadarScreen
            intent={selectedIntent}
            setup={setup}
            onMatchAccepted={handleMatchAccepted}
            onCancel={() => setScreen('choice')}
          />
        )}
        {screen === 'chat' && selectedIntent && companion && (
          <ChatScreen
            intent={selectedIntent}
            companion={companion}
            roomId={roomId}
            onEndChat={() => (adsDisabled ? handleReset() : setScreen('ad'))}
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
    <ThemeProvider>
      <SettingsProvider>
        <AppContent />
      </SettingsProvider>
    </ThemeProvider>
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
    ...(Platform.OS === 'web'
      ? {
          borderRadius: 28,
          borderWidth: 1,
          overflow: 'hidden',
        }
      : {}),
  },
  peakBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 14,
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  peakBannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
  peakBannerClose: {
    color: '#4CAF6A',
    fontSize: 14,
    marginLeft: 10,
  },
});
