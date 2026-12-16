import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { UserGender } from '../theme';
import { useTheme } from '../ThemeContext';
import { useI18n } from '../I18nContext';
import { subscribeOnlineCount } from '../services/realtime';

export type SeekingGender = 'girl' | 'boy' | 'any';
export type AgeRange = '18-25' | '25-35' | '35+';

export interface UserSetup {
  gender: UserGender | null;
  seeking: SeekingGender | null;
  ageRange: AgeRange | null;
  hasPartner: boolean | null;
}

interface ProfileSetupScreenProps {
  setup: UserSetup;
  onChange: (next: UserSetup) => void;
  onContinue: () => void;
  onBack: () => void;
}

export const ProfileSetupScreen: React.FC<ProfileSetupScreenProps> = ({
  setup,
  onChange,
  onContinue,
  onBack,
}) => {
  const { theme, themeId, toggleTheme } = useTheme();
  const { t } = useI18n();
  const [onlineCount, setOnlineCount] = useState<number>(1);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    return subscribeOnlineCount(setOnlineCount);
  }, []);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 380,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 380,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  const isComplete =
    setup.gender !== null &&
    setup.seeking !== null &&
    setup.ageRange !== null &&
    setup.hasPartner !== null;

  return (
    <Animated.View
      style={[
        styles.container,
        { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.topRow}>
          <Pressable onPress={onBack} style={styles.backButton} hitSlop={12}>
            <Text style={[styles.backText, { color: theme.textMuted }]}>
              {t.backToSilence}
            </Text>
          </Pressable>

          <Pressable
            onPress={toggleTheme}
            style={[
              styles.themeToggle,
              { backgroundColor: theme.bgCard, borderColor: theme.borderStrong },
            ]}
            hitSlop={10}
            accessibilityLabel="Перемкнути тему"
          >
            <Text style={[styles.themeIcon, { color: theme.text }]}>
              {themeId === 'dark' ? '☾' : '☀'}
            </Text>
          </Pressable>
        </View>

        <Text style={[styles.title, { color: theme.text }]}>
          {t.setupTitle}
        </Text>

        <View
          style={[
            styles.onlinePill,
            { backgroundColor: theme.bgCard, borderColor: theme.border },
          ]}
        >
          <View style={styles.onlineDot} />
          <Text style={[styles.onlineText, { color: theme.textMuted }]}>
            {t.onlineNow} {onlineCount}
          </Text>
        </View>
      </View>

      <View style={styles.questions}>

        {/* 1. Я */}
        <View style={styles.block}>
          <Text style={[styles.label, { color: theme.textMuted }]}>{t.labelMe}</Text>
          <View style={styles.row}>
            <Pressable
              onPress={() => onChange({ ...setup, gender: 'girl' })}
              style={[
                styles.optionBtn,
                theme.glassCard,
                {
                  backgroundColor:
                    setup.gender === 'girl' ? theme.activeOptionBg : theme.bgCard,
                  borderColor:
                    setup.gender === 'girl' ? theme.accent : theme.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.optionText,
                  {
                    color:
                      setup.gender === 'girl' ? theme.text : theme.textMuted,
                  },
                  setup.gender === 'girl' && styles.optionTextActive,
                ]}
              >
                {t.girl}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => onChange({ ...setup, gender: 'boy' })}
              style={[
                styles.optionBtn,
                theme.glassCard,
                {
                  backgroundColor:
                    setup.gender === 'boy' ? theme.activeOptionBg : theme.bgCard,
                  borderColor:
                    setup.gender === 'boy' ? theme.accent : theme.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.optionText,
                  {
                    color:
                      setup.gender === 'boy' ? theme.text : theme.textMuted,
                  },
                  setup.gender === 'boy' && styles.optionTextActive,
                ]}
              >
                {t.boy}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* 2. Шукаю */}
        <View style={styles.block}>
          <Text style={[styles.label, { color: theme.textMuted }]}>{t.labelSeeking}</Text>
          <View style={styles.row}>
            {(
              [
                ['girl', t.seekingGirl],
                ['boy', t.seekingBoy],
                ['any', t.seekingAny],
              ] as const
            ).map(([val, label]) => {
              const active = setup.seeking === val;
              return (
                <Pressable
                  key={val}
                  onPress={() => onChange({ ...setup, seeking: val })}
                  style={[
                    styles.optionBtn,
                    theme.glassCard,
                    {
                      backgroundColor: active
                        ? theme.activeOptionBg
                        : theme.bgCard,
                      borderColor: active ? theme.accent : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.optionText,
                      { color: active ? theme.text : theme.textMuted },
                      active && styles.optionTextActive,
                    ]}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* 3. Вік */}
        <View style={styles.block}>
          <Text style={[styles.label, { color: theme.textMuted }]}>{t.labelAge}</Text>
          <View style={styles.row}>
            {(
              [
                ['18-25', '18–25'],
                ['25-35', '25–35'],
                ['35+', '35+'],
              ] as const
            ).map(([val, label]) => {
              const active = setup.ageRange === val;
              return (
                <Pressable
                  key={val}
                  onPress={() => onChange({ ...setup, ageRange: val })}
                  style={[
                    styles.optionBtn,
                    theme.glassCard,
                    {
                      backgroundColor: active
                        ? theme.activeOptionBg
                        : theme.bgCard,
                      borderColor: active ? theme.accent : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.optionText,
                      { color: active ? theme.text : theme.textMuted },
                      active && styles.optionTextActive,
                    ]}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* 4. Чи є в мене дівчина чи хлопець? */}
        <View style={styles.block}>
          <Text style={[styles.label, { color: theme.textMuted }]}>
            {t.labelPartner}
          </Text>
          <View style={styles.row}>
            {(
              [
                [true, t.yes],
                [false, t.no],
              ] as const
            ).map(([val, label]) => {
              const active = setup.hasPartner === val;
              return (
                <Pressable
                  key={label}
                  onPress={() => onChange({ ...setup, hasPartner: val })}
                  style={[
                    styles.optionBtn,
                    theme.glassCard,
                    {
                      backgroundColor: active
                        ? theme.activeOptionBg
                        : theme.bgCard,
                      borderColor: active ? theme.accent : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.optionText,
                      { color: active ? theme.text : theme.textMuted },
                      active && styles.optionTextActive,
                    ]}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>

      <Pressable
        disabled={!isComplete}
        onPress={onContinue}
        style={({ pressed }) => [
          styles.continueBtn,
          isComplete
            ? { backgroundColor: theme.primaryBtnBg }
            : {
                backgroundColor: theme.bgCard,
                borderWidth: 1,
                borderColor: theme.border,
              },
          pressed && isComplete && { opacity: 0.85 },
        ]}
      >
        <Text
          style={[
            styles.continueText,
            { color: isComplete ? theme.primaryBtnText : theme.textDim },
          ]}
        >
          {t.continueBtn}
        </Text>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 32,
    paddingHorizontal: 24,
  },
  header: {
    gap: 10,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  backText: {
    fontSize: 13,
    letterSpacing: 0.8,
  },
  title: {
    fontSize: 26,
    fontWeight: '300',
    lineHeight: 34,
    letterSpacing: 0.5,
  },
  onlinePill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    marginTop: 2,
  },
  onlineDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#4CAF6A',
  },
  onlineText: {
    fontSize: 12,
    letterSpacing: 0.3,
  },
  questions: {
    gap: 18,
  },
  block: {
    gap: 8,
  },
  label: {
    fontSize: 12,
    letterSpacing: 0.6,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  themeToggle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeIcon: {
    fontSize: 18,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  optionBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
  },
  optionText: {
    fontSize: 14,
    letterSpacing: 0.3,
  },
  optionTextActive: {
    fontWeight: '600',
  },
  continueBtn: {
    width: '100%',
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: 'center',
  },
  continueText: {
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.6,
  },
});
