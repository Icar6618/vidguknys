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

interface RadarScreenProps {
  intent: IntentOption;
  onMatchAccepted: (companion: CompanionProfile) => void;
  onCancel: () => void;
}

export const RadarScreen: React.FC<RadarScreenProps> = ({
  intent,
  onMatchAccepted,
  onCancel,
}) => {
  const { theme } = useTheme();
  const wave1 = useRef(new Animated.Value(0)).current;
  const wave2 = useRef(new Animated.Value(0)).current;
  const wave3 = useRef(new Animated.Value(0)).current;

  const [phase, setPhase] = useState<'sending' | 'listening'>('sending');

  const pool = COMPANIONS[intent.id];
  const currentMatch = pool[Math.floor(Math.random() * pool.length)];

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
    const t2 = setTimeout(() => {
      onMatchAccepted(currentMatch);
    }, 3200);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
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
  matchCard: {
    width: '100%',
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: 22,
    padding: 24,
    alignItems: 'center',
  },
  foundLabel: {
    fontSize: 12,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  matchName: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: '300',
    letterSpacing: 0.5,
  },
  matchDistance: {
    color: COLORS.textMuted,
    fontSize: 13,
    marginTop: 4,
  },
  moodBox: {
    marginTop: 20,
    marginBottom: 24,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: COLORS.bgElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    width: '100%',
  },
  moodQuote: {
    color: COLORS.text,
    fontSize: 14,
    fontStyle: 'italic',
    textAlign: 'center',
    opacity: 0.9,
  },
  actions: {
    width: '100%',
    gap: 10,
  },
  primaryBtn: {
    width: '100%',
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#0B0D12',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  secondaryBtn: {
    width: '100%',
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: COLORS.textMuted,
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
