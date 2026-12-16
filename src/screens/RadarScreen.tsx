import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { COLORS, COMPANIONS, CompanionProfile, IntentOption } from '../theme';
import { useTheme } from '../ThemeContext';
import { UserSetup } from './ProfileSetupScreen';
import {
  broadcastQuickChat,
  generateUuid,
  isLiveBackendEnabled,
  startSignalMatch,
  subscribeQuickChatAccept,
} from '../services/realtime';

interface RadarScreenProps {
  intent: IntentOption;
  setup: UserSetup;
  isQuickChat?: boolean;
  onMatchAccepted: (companion: CompanionProfile, roomId?: string) => void;
  onCancel: () => void;
}

const PEAK_HOUR_WAIT_MS = 10000;

export const RadarScreen: React.FC<RadarScreenProps> = ({
  intent,
  setup,
  isQuickChat,
  onMatchAccepted,
  onCancel,
}) => {
  const { theme } = useTheme();
  const wave1 = useRef(new Animated.Value(0)).current;
  const wave2 = useRef(new Animated.Value(0)).current;
  const wave3 = useRef(new Animated.Value(0)).current;

  const [phase, setPhase] = useState<'sending' | 'listening' | 'quiet'>(
    'sending'
  );
  const [notifyPeak, setNotifyPeak] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem('vidguknys_notify_peak') === '1';
    }
    return false;
  });

  const handleEnablePeakNotify = () => {
    setNotifyPeak(true);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage?.setItem('vidguknys_notify_peak', '1');
        if ('Notification' in window && Notification.permission === 'default') {
          Notification.requestPermission().catch(() => {});
        }
      } catch {
        // ignore
      }
    }
  };

  const pool = COMPANIONS[intent.id];
  const demoMatch = useRef(
    pool[Math.floor(Math.random() * pool.length)]
  ).current;

  useEffect(() => {
    const startWave = (anim: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {
            toValue: 1,
            duration: 3000,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      );

    const a1 = startWave(wave1, 0);
    const a2 = startWave(wave2, 1000);
    const a3 = startWave(wave3, 2000);
    a1.start();
    a2.start();
    a3.start();

    return () => {
      a1.stop();
      a2.stop();
      a3.stop();
    };
  }, [wave1, wave2, wave3]);

  useEffect(() => {
    setPhase('sending');
    const t1 = setTimeout(() => setPhase('listening'), 1300);
    const tQuiet = setTimeout(() => setPhase('quiet'), PEAK_HOUR_WAIT_MS);

    let cleanupSignal: (() => void) | null = null;
    let cleanupQuick: (() => void) | null = null;

    if (isQuickChat) {
      const quickRoomId = generateUuid();
      broadcastQuickChat(quickRoomId);
      cleanupQuick = subscribeQuickChatAccept(quickRoomId, () => {
        clearTimeout(tQuiet);
        onMatchAccepted(
          {
            ...demoMatch,
            distance: 'швидкий чат',
            inRelationship: false,
          },
          quickRoomId
        );
      });
    } else if (isLiveBackendEnabled()) {
      const launchSignal = (lat: number, lng: number) => {
        cleanupSignal = startSignalMatch(
          {
            intent: intent.id,
            gender: setup.gender ?? 'boy',
            seeking: setup.seeking ?? 'any',
            hasPartner: setup.hasPartner === true,
            lat,
            lng,
          },
          (liveMatch) => {
            clearTimeout(tQuiet);
            onMatchAccepted(
              {
                ...demoMatch,
                distance: liveMatch.distanceLabel,
                inRelationship: liveMatch.peerInRelationship,
              },
              liveMatch.roomId
            );
          }
        );
      };

      if (typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => launchSignal(pos.coords.latitude, pos.coords.longitude),
          () => launchSignal(50.4501, 30.5234),
          { timeout: 6000 }
        );
      } else {
        launchSignal(50.4501, 30.5234);
      }
    }

    return () => {
      clearTimeout(t1);
      clearTimeout(tQuiet);
      cleanupSignal?.();
      cleanupQuick?.();
    };
  }, []);

  const waveStyle = (anim: Animated.Value) => ({
    borderColor: intent.accent,
    transform: [
      {
        scale: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [0.4, 2.4],
        }),
      },
    ],
    opacity: anim.interpolate({
      inputRange: [0, 0.25, 1],
      outputRange: [0.45, 0.25, 0],
    }),
  });

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View
          style={[
            styles.badge,
            { backgroundColor: intent.accentSoft, borderColor: intent.accent },
          ]}
        >
          <Text style={[styles.badgeText, { color: intent.accent }]}>
            {intent.symbol}  {intent.title}
          </Text>
        </View>
      </View>

      <View style={styles.center}>
        {phase !== 'quiet' ? (
          <>
            <View style={styles.radarBox}>
              <Animated.View style={[styles.wave, waveStyle(wave1)]} />
              <Animated.View style={[styles.wave, waveStyle(wave2)]} />
              <Animated.View style={[styles.wave, waveStyle(wave3)]} />
              <View
                style={[
                  styles.coreDot,
                  { backgroundColor: intent.accent, shadowColor: intent.accent },
                ]}
              />
            </View>
            <Text style={[styles.statusTitle, { color: theme.text }]}>
              {phase === 'sending'
                ? 'Надсилаємо тихий сигнал…'
                : 'Слухаємо, хто поруч…'}
            </Text>
            <Text style={[styles.statusSub, { color: theme.textMuted }]}>
              Шукаємо людину з таким самим вибором у радіусі 5 км
            </Text>
          </>
        ) : (
          <View
            style={[
              styles.quietCard,
              { backgroundColor: theme.bgCard, borderColor: theme.borderStrong },
            ]}
          >
            <Text style={[styles.quietClock, { color: intent.accent }]}>
              18:00
            </Text>
            <Text style={[styles.quietTitle, { color: theme.text }]}>
              Зараз поруч нікого немає
            </Text>
            <Text style={[styles.quietDesc, { color: theme.textMuted }]}>
              Краще зайти у застосунок о 18:00 після роботи — тоді більше людей
              онлайн одночасно, і знайти співрозмовника поруч набагато швидше.
            </Text>

            <View style={styles.quietActions}>
              <Pressable
                onPress={() => setPhase('listening')}
                style={[
                  styles.primaryBtn,
                  { backgroundColor: theme.primaryBtnBg },
                ]}
              >
                <Text
                  style={[
                    styles.primaryBtnText,
                    { color: theme.primaryBtnText },
                  ]}
                >
                  Продовжити пошук
                </Text>
              </Pressable>

              <Pressable
                onPress={handleEnablePeakNotify}
                style={[
                  styles.secondaryBtn,
                  {
                    borderColor: notifyPeak ? '#4CAF6A' : theme.borderStrong,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.secondaryBtnText,
                    { color: notifyPeak ? '#4CAF6A' : theme.text },
                  ]}
                >
                  {notifyPeak
                    ? '✓ Повідомимо про велику активність'
                    : '🔔 Повідомити про велику активність'}
                </Text>
              </Pressable>

              {!isLiveBackendEnabled() && (
                <Pressable
                  onPress={() => onMatchAccepted(demoMatch)}
                  style={[styles.secondaryBtn, { borderColor: theme.border }]}
                >
                  <Text
                    style={[
                      styles.secondaryBtnText,
                      { color: theme.textMuted },
                    ]}
                  >
                    Відкрити демо-чат
                  </Text>
                </Pressable>
              )}
            </View>
          </View>
        )}
      </View>

      <Pressable onPress={onCancel} style={styles.cancelBtn} hitSlop={12}>
        <Text style={[styles.cancelText, { color: theme.textDim }]}>
          Скасувати сигнал
        </Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 44,
    paddingHorizontal: 24,
  },
  topRow: {
    alignItems: 'center',
  },
  badge: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 13,
    letterSpacing: 0.6,
  },
  center: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radarBox: {
    width: 180,
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  wave: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 1,
  },
  coreDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 12,
  },
  statusTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '300',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  statusSub: {
    color: COLORS.textMuted,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 20,
    maxWidth: 280,
  },
  quietCard: {
    width: '100%',
    borderRadius: 22,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    gap: 10,
  },
  quietClock: {
    fontSize: 32,
    fontWeight: '200',
    letterSpacing: 2,
  },
  quietTitle: {
    fontSize: 20,
    fontWeight: '400',
    textAlign: 'center',
  },
  quietDesc: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 8,
  },
  quietActions: {
    width: '100%',
    gap: 10,
  },
  primaryBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: '600',
  },
  secondaryBtn: {
    width: '100%',
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
  },
  secondaryBtnText: {
    fontSize: 14,
  },
  cancelBtn: {
    paddingVertical: 8,
  },
  cancelText: {
    color: COLORS.textDim,
    fontSize: 13,
    letterSpacing: 0.8,
  },
});
