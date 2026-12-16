import React, { ComponentRef, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { WHISPERS } from '../theme';
import { useTheme } from '../ThemeContext';
import { useSettings } from '../SettingsContext';
import { useI18n } from '../I18nContext';
import { soundEngine } from '../utils/sound';
import { cancelVibration, pulseVibration } from '../utils/vibration';

interface HomeScreenProps {
  adsDisabled?: boolean;
  onPressLonely: () => void;
  onOpenNoAds: () => void;
  onOpenSettings: () => void;
}

const BUTTON_SIZE = 216;
const HOLD_DURATION = 1750;
const TICK_COUNT = 36;
const PARTICLE_COUNT = 16;

const PARTICLES = Array.from({ length: PARTICLE_COUNT }).map((_, i) => {
  const angle = (i / PARTICLE_COUNT) * Math.PI * 2;
  const radius = 155 + (i % 3) * 26;
  return {
    id: i,
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius,
    size: i % 3 === 0 ? 5 : 3.5,
  };
});

export const HomeScreen: React.FC<HomeScreenProps> = ({
  adsDisabled,
  onPressLonely,
  onOpenNoAds,
  onOpenSettings,
}) => {
  const { theme, themeId, toggleTheme } = useTheme();
  const { settings } = useSettings();
  const { t } = useI18n();
  const pulse1 = useRef(new Animated.Value(0)).current;
  const pulse2 = useRef(new Animated.Value(0)).current;
  const pressScale = useRef(new Animated.Value(1)).current;
  const charge = useRef(new Animated.Value(0)).current;
  const spin = useRef(new Animated.Value(0)).current;
  const shake = useRef(new Animated.Value(0)).current;
  const burst1 = useRef(new Animated.Value(0)).current;
  const burst2 = useRef(new Animated.Value(0)).current;
  const flash = useRef(new Animated.Value(0)).current;

  const [whisperIndex, setWhisperIndex] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [activeTicks, setActiveTicks] = useState(0);
  const [percent, setPercent] = useState(0);
  const [isCompleting, setIsCompleting] = useState(false);

  const chargeAnimRef = useRef<Animated.CompositeAnimation | null>(null);
  const spinAnimRef = useRef<Animated.CompositeAnimation | null>(null);
  const shakeAnimRef = useRef<Animated.CompositeAnimation | null>(null);
  const vibIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const chargeValueRef = useRef(0);
  const completedRef = useRef(false);
  const webBtnRef = useRef<ComponentRef<typeof Pressable>>(null);
  const pressInRef = useRef<() => void>(() => {});
  const pressOutRef = useRef<() => void>(() => {});

  useEffect(() => {
    const createPulse = (anim: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {
            toValue: 1,
            duration: 3600,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      );

    const a1 = createPulse(pulse1, 0);
    const a2 = createPulse(pulse2, 1800);
    a1.start();
    a2.start();

    const interval = setInterval(() => {
      setWhisperIndex((prev) => (prev + 1) % WHISPERS.length);
    }, 5500);

    const listenerId = charge.addListener(({ value }) => {
      chargeValueRef.current = value;
      setActiveTicks(Math.round(value * TICK_COUNT));
      setPercent(Math.round(value * 100));
    });

    return () => {
      a1.stop();
      a2.stop();
      clearInterval(interval);
      if (vibIntervalRef.current) {
        clearInterval(vibIntervalRef.current);
        vibIntervalRef.current = null;
      }
      cancelVibration();
      charge.removeListener(listenerId);
      soundEngine.stopCharge(true);
    };
  }, [pulse1, pulse2, charge]);

  const startHoldEffects = () => {
    spin.setValue(0);
    spinAnimRef.current = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 2400,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    spinAnimRef.current.start();

    shakeAnimRef.current = Animated.loop(
      Animated.sequence([
        Animated.timing(shake, {
          toValue: 1,
          duration: 42,
          useNativeDriver: false,
        }),
        Animated.timing(shake, {
          toValue: -1,
          duration: 42,
          useNativeDriver: false,
        }),
      ])
    );
    shakeAnimRef.current.start();

    pulseVibration(18);
    if (vibIntervalRef.current) clearInterval(vibIntervalRef.current);
    vibIntervalRef.current = setInterval(() => {
      const pulseMs = Math.round(14 + chargeValueRef.current * 34);
      pulseVibration(pulseMs);
    }, 115);
  };

  const stopHoldEffects = () => {
    spinAnimRef.current?.stop();
    shakeAnimRef.current?.stop();
    shake.setValue(0);
    if (vibIntervalRef.current) {
      clearInterval(vibIntervalRef.current);
      vibIntervalRef.current = null;
    }
    cancelVibration();
  };

  const handlePressIn = () => {
    if (completedRef.current) return;
    setIsHolding(true);
    soundEngine.startCharge(HOLD_DURATION);
    startHoldEffects();

    Animated.spring(pressScale, {
      toValue: 0.93,
      useNativeDriver: true,
    }).start();

    chargeAnimRef.current?.stop();
    chargeAnimRef.current = Animated.timing(charge, {
      toValue: 1,
      duration: HOLD_DURATION,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: false,
    });

    chargeAnimRef.current.start(({ finished }) => {
      if (finished && !completedRef.current) {
        completedRef.current = true;
        setIsCompleting(true);
        stopHoldEffects();
        pulseVibration(95);
        soundEngine.playReleaseChord();

        Animated.parallel([
          Animated.spring(pressScale, {
            toValue: 1.08,
            friction: 5,
            useNativeDriver: true,
          }),
          Animated.timing(burst1, {
            toValue: 1,
            duration: 520,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.delay(90),
            Animated.timing(burst2, {
              toValue: 1,
              duration: 520,
              easing: Easing.out(Easing.cubic),
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.timing(flash, {
              toValue: 1,
              duration: 140,
              useNativeDriver: true,
            }),
            Animated.timing(flash, {
              toValue: 0,
              duration: 380,
              useNativeDriver: true,
            }),
          ]),
        ]).start(() => {
          onPressLonely();
        });
      }
    });
  };

  const handlePressOut = () => {
    if (completedRef.current) return;
    setIsHolding(false);
    stopHoldEffects();
    soundEngine.stopCharge(false);

    chargeAnimRef.current?.stop();

    Animated.spring(pressScale, {
      toValue: 1,
      friction: 5,
      useNativeDriver: true,
    }).start();

    Animated.timing(charge, {
      toValue: 0,
      duration: 380,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();
  };

  pressInRef.current = handlePressIn;
  pressOutRef.current = handlePressOut;

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const node = webBtnRef.current as unknown as HTMLElement | null;
    if (!node || typeof node.addEventListener !== 'function') return;

    const onTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      pressInRef.current();
    };
    const onTouchEnd = (e: TouchEvent) => {
      e.preventDefault();
      pressOutRef.current();
    };
    const onMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return;
      pressInRef.current();
    };
    const onMouseUp = () => pressOutRef.current();
    const onContextMenu = (e: Event) => e.preventDefault();

    node.addEventListener('touchstart', onTouchStart, { passive: false });
    node.addEventListener('touchend', onTouchEnd, { passive: false });
    node.addEventListener('touchcancel', onTouchEnd, { passive: false });
    node.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    node.addEventListener('contextmenu', onContextMenu);

    return () => {
      node.removeEventListener('touchstart', onTouchStart);
      node.removeEventListener('touchend', onTouchEnd);
      node.removeEventListener('touchcancel', onTouchEnd);
      node.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      node.removeEventListener('contextmenu', onContextMenu);
    };
  }, []);

  const ringStyle = (anim: Animated.Value) => ({
    transform: [
      {
        scale: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 1.85],
        }),
      },
    ],
    opacity: anim.interpolate({
      inputRange: [0, 0.3, 1],
      outputRange: [0.24, 0.12, 0],
    }),
  });

  const energyFillScale = charge.interpolate({
    inputRange: [0, 1],
    outputRange: [0.1, 1.05],
  });

  const energyFillOpacity = charge.interpolate({
    inputRange: [0, 0.2, 1],
    outputRange: [0, 0.14, 0.44],
  });

  const auraScale = charge.interpolate({
    inputRange: [0, 1],
    outputRange: [0.95, 1.48],
  });

  const auraOpacity = charge.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.5],
  });

  const spinCW = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const spinCCW = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ['360deg', '0deg'],
  });

  const tremorX = Animated.multiply(
    shake,
    charge.interpolate({
      inputRange: [0, 0.4, 1],
      outputRange: [0, 1.1, 3.2],
    })
  );

  const tremorY = Animated.multiply(
    shake,
    charge.interpolate({
      inputRange: [0, 0.5, 1],
      outputRange: [0, -0.7, -1.8],
    })
  );

  const makeBurstStyle = (anim: Animated.Value) => ({
    transform: [
      {
        scale: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 3.0],
        }),
      },
    ],
    opacity: anim.interpolate({
      inputRange: [0, 0.25, 1],
      outputRange: [0, 0.85, 0],
    }),
  });

  return (
    <View style={styles.container}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.screenFlash,
          {
            opacity: flash.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 0.22],
            }),
          },
        ]}
      />

      <View style={styles.topRow}>
        <Pressable
          onPress={onOpenNoAds}
          style={({ pressed }) => [
            styles.noAdsBtn,
            pressed && { opacity: 0.75 },
          ]}
          hitSlop={10}
        >
          <View style={styles.adsBadge}>
            <Text style={styles.adsBadgeText}>ADS</Text>
            <View style={styles.adsSlash} />
          </View>
          <Text style={styles.noAdsText}>
            {adsDisabled ? t.adsDisabled : t.noAds}
          </Text>
        </Pressable>

        <View style={styles.topIcons}>
          {settings.showThemeOnHome && (
            <Pressable
              onPress={toggleTheme}
              style={[
                styles.circleBtn,
                { backgroundColor: theme.bgCard, borderColor: theme.border },
              ]}
              hitSlop={8}
              accessibilityLabel="Перемкнути тему"
            >
              <Text style={[styles.circleBtnIcon, { color: theme.text }]}>
                {themeId === 'dark' ? '☾' : '☀'}
              </Text>
            </Pressable>
          )}
          <Pressable
            onPress={onOpenSettings}
            style={[
              styles.circleBtn,
              { backgroundColor: theme.bgCard, borderColor: theme.border },
            ]}
            hitSlop={8}
            accessibilityLabel="Налаштування"
          >
            <Text style={[styles.circleBtnIcon, { color: theme.text }]}>⚙</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.center}>
        {!isHolding && !isCompleting && (
          <>
            <Animated.View style={[styles.pulseRing, ringStyle(pulse1)]} />
            <Animated.View style={[styles.pulseRing, ringStyle(pulse2)]} />
          </>
        )}

        {/* Energy particles pulled inward while holding */}
        {PARTICLES.map((p) => {
          const translateX = charge.interpolate({
            inputRange: [0, 1],
            outputRange: [p.x, p.x * 0.18],
          });
          const translateY = charge.interpolate({
            inputRange: [0, 1],
            outputRange: [p.y, p.y * 0.18],
          });
          const pOpacity = charge.interpolate({
            inputRange: [0, 0.15, 0.85, 1],
            outputRange: [0, 0.85, 0.95, 0],
          });
          const pScale = charge.interpolate({
            inputRange: [0, 0.7, 1],
            outputRange: [0.5, 1.3, 0.4],
          });

          return (
            <Animated.View
              key={p.id}
              pointerEvents="none"
              style={[
                styles.particle,
                {
                  width: p.size,
                  height: p.size,
                  borderRadius: p.size / 2,
                  opacity: pOpacity,
                  transform: [{ translateX }, { translateY }, { scale: pScale }],
                },
              ]}
            />
          );
        })}

        {/* Rotating orbital rings */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.orbitalOuter,
            {
              opacity: auraOpacity,
              transform: [{ rotate: spinCW }, { scale: auraScale }],
            },
          ]}
        />
        <Animated.View
          pointerEvents="none"
          style={[
            styles.orbitalInner,
            {
              opacity: auraOpacity,
              transform: [{ rotate: spinCCW }],
            },
          ]}
        />

        <Animated.View
          pointerEvents="none"
          style={[
            styles.energyAura,
            {
              opacity: auraOpacity,
              transform: [{ scale: auraScale }],
            },
          ]}
        />

        <Animated.View
          pointerEvents="none"
          style={[styles.burstRing, makeBurstStyle(burst1)]}
        />
        <Animated.View
          pointerEvents="none"
          style={[styles.burstRingSecondary, makeBurstStyle(burst2)]}
        />

        <Animated.View style={{ transform: [{ scale: pressScale }] }}>
          <Animated.View
            style={[
              styles.buttonWrapper,
              {
                transform: [{ translateX: tremorX }, { translateY: tremorY }],
              },
            ]}
          >
            <View pointerEvents="none" style={styles.ticksLayer}>
              {Array.from({ length: TICK_COUNT }).map((_, index) => {
                const angle = (index / TICK_COUNT) * 360 - 90;
                const isLit = index < activeTicks;
                return (
                  <View
                    key={index}
                    style={[
                      styles.tickSlot,
                      { transform: [{ rotate: `${angle}deg` }] },
                    ]}
                  >
                    <View style={[styles.tick, isLit && styles.tickLit]} />
                  </View>
                );
              })}
            </View>

            <Pressable
              ref={webBtnRef}
              onPressIn={Platform.OS === 'web' ? undefined : handlePressIn}
              onPressOut={Platform.OS === 'web' ? undefined : handlePressOut}
              pressRetentionOffset={{ top: 90, bottom: 90, left: 90, right: 90 }}
              style={[
                styles.mainButton,
                {
                  backgroundColor: theme.bgElevated,
                  borderColor: theme.borderStrong,
                },
                isHolding && styles.mainButtonHolding,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Відгукнись — натисни і тримай"
            >
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.energyCore,
                  {
                    opacity: energyFillOpacity,
                    transform: [{ scale: energyFillScale }],
                  },
                ]}
              />
              <View style={[styles.innerRing, { borderColor: theme.border }]}>
                <Text style={[styles.buttonText, { color: theme.text }]}>
                  {t.appName}
                </Text>
                <Text
                  style={[
                    styles.holdHint,
                    { color: theme.textMuted },
                    isHolding && styles.holdHintActive,
                  ]}
                >
                  {isCompleting
                    ? t.signalSent
                    : isHolding
                    ? `${percent}%`
                    : t.holdHint}
                </Text>
              </View>
            </Pressable>
          </Animated.View>
        </Animated.View>
      </View>

      <View style={styles.footer}>
        <Text style={[styles.whisperText, { color: theme.textDim }]}>
          {isHolding
            ? t.accumulating
            : t.whispers[whisperIndex % t.whispers.length]}
        </Text>
      </View>
    </View>
  );
};

const TICK_RING_SIZE = BUTTON_SIZE + 30;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 28,
  },
  noAdsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 6,
    paddingVertical: 8,
    borderRadius: 999,
  },
  topRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  circleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleBtnIcon: {
    fontSize: 17,
  },
  adsBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#E53946',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  adsBadgeText: {
    color: '#E53946',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  adsSlash: {
    position: 'absolute',
    width: 28,
    height: 2,
    backgroundColor: '#E53946',
    transform: [{ rotate: '-45deg' }],
  },
  noAdsText: {
    color: '#E53946',
    fontSize: 14,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
  screenFlash: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#38D4FF',
    zIndex: 10,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonWrapper: {
    width: TICK_RING_SIZE,
    height: TICK_RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ticksLayer: {
    position: 'absolute',
    width: TICK_RING_SIZE,
    height: TICK_RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tickSlot: {
    position: 'absolute',
    width: TICK_RING_SIZE,
    height: 4,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  tick: {
    width: 6,
    height: 2,
    borderRadius: 1,
    backgroundColor: 'rgba(232, 230, 225, 0.12)',
  },
  tickLit: {
    width: 13,
    backgroundColor: '#38D4FF',
    shadowColor: '#00A8FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
  },
  particle: {
    position: 'absolute',
    backgroundColor: '#66E0FF',
    shadowColor: '#00A8FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 8,
  },
  orbitalOuter: {
    position: 'absolute',
    width: BUTTON_SIZE + 56,
    height: BUTTON_SIZE + 56,
    borderRadius: (BUTTON_SIZE + 56) / 2,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(0, 184, 255, 0.65)',
  },
  orbitalInner: {
    position: 'absolute',
    width: BUTTON_SIZE + 14,
    height: BUTTON_SIZE + 14,
    borderRadius: (BUTTON_SIZE + 14) / 2,
    borderWidth: 1.5,
    borderStyle: 'dotted',
    borderColor: 'rgba(56, 212, 255, 0.85)',
  },
  pulseRing: {
    position: 'absolute',
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    borderWidth: 1,
    borderColor: '#8B909E',
  },
  energyAura: {
    position: 'absolute',
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    backgroundColor: 'rgba(0, 168, 255, 0.34)',
    shadowColor: '#00A8FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 36,
  },
  burstRing: {
    position: 'absolute',
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    borderWidth: 2.5,
    borderColor: '#38D4FF',
  },
  burstRingSecondary: {
    position: 'absolute',
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    borderWidth: 1.5,
    borderColor: '#0088FF',
  },
  mainButton: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 10,
    ...(Platform.OS === 'web'
      ? ({
          userSelect: 'none',
          WebkitUserSelect: 'none',
          WebkitTouchCallout: 'none',
          touchAction: 'none',
        } as object)
      : {}),
  },
  mainButtonHolding: {
    borderColor: '#38D4FF',
    shadowColor: '#00B8FF',
    shadowOpacity: 0.85,
    shadowRadius: 36,
  },
  energyCore: {
    position: 'absolute',
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    backgroundColor: '#00A8FF',
  },
  innerRing: {
    width: BUTTON_SIZE - 22,
    height: BUTTON_SIZE - 22,
    borderRadius: (BUTTON_SIZE - 22) / 2,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonText: {
    fontSize: 22,
    fontWeight: '300',
    textAlign: 'center',
    letterSpacing: 1.4,
    lineHeight: 30,
    userSelect: 'none',
  },
  holdHint: {
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'lowercase',
    userSelect: 'none',
  },
  holdHintActive: {
    color: '#7CE4FF',
    fontSize: 13,
    letterSpacing: 1.8,
  },
  footer: {
    minHeight: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  whisperText: {
    fontSize: 13,
    letterSpacing: 0.6,
    textAlign: 'center',
  },
});
