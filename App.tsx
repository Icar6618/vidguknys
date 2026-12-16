import React, { useState } from 'react';
import { Platform, SafeAreaView, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { CompanionProfile, IntentOption } from './src/theme';
import { ThemeProvider, useTheme } from './src/ThemeContext';
import { SettingsProvider } from './src/SettingsContext';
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
});
