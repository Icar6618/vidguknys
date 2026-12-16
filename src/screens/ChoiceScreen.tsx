import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { COLORS, INTENTS, IntentOption } from '../theme';
import { useTheme } from '../ThemeContext';
import { useI18n } from '../I18nContext';

interface ChoiceScreenProps {
  hasPartner: boolean;
  onSelectIntent: (intent: IntentOption) => void;
  onQuickChat: () => void;
  onBack: () => void;
}

export const ChoiceScreen: React.FC<ChoiceScreenProps> = ({
  hasPartner,
  onSelectIntent,
  onQuickChat,
  onBack,
}) => {
  const { theme } = useTheme();
  const { t } = useI18n();
  const [partnerWarningVisible, setPartnerWarningVisible] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 420,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 420,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  return (
    <Animated.View
      style={[
        styles.container,
        { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
      ]}
    >
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.backButton} hitSlop={12}>
          <Text style={[styles.backText, { color: theme.textMuted }]}>
            {t.back}
          </Text>
        </Pressable>

        <Text style={[styles.title, { color: theme.text }]}>
          {t.choiceTitle}
        </Text>
        <Text style={[styles.subtitle, { color: theme.textMuted }]}>
          {t.choiceSubtitle}
        </Text>
      </View>

      <View style={styles.cards}>
        {INTENTS.map((intent) => {
          const isUnavailable = hasPartner && intent.id === 'romance';
          return (
            <Pressable
              key={intent.id}
              onPress={() =>
                isUnavailable
                  ? setPartnerWarningVisible(true)
                  : onSelectIntent(intent)
              }
              style={({ pressed }) => [
                styles.card,
                theme.glassCard,
                isUnavailable && styles.cardUnavailable,
                !isUnavailable &&
                  pressed && {
                    backgroundColor: intent.accentSoft,
                    borderColor: intent.accent,
                    transform: [{ scale: 0.985 }],
                  },
              ]}
            >
              <View
                style={[
                  styles.symbolWrap,
                  {
                    backgroundColor: isUnavailable
                      ? 'transparent'
                      : intent.accentSoft,
                    borderColor: isUnavailable ? theme.border : intent.accent,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.symbol,
                    { color: isUnavailable ? theme.textDim : intent.accent },
                  ]}
                >
                  {intent.symbol}
                </Text>
              </View>
              <View style={styles.cardBody}>
                <Text
                  style={[
                    styles.cardTitle,
                    { color: isUnavailable ? theme.textMuted : theme.text },
                  ]}
                >
                  {intent.id === 'romance'
                    ? t.romanceTitle
                    : intent.id === 'friends'
                    ? t.friendsTitle
                    : t.eventTitle}
                </Text>
                <Text
                  style={[
                    styles.cardSubtitle,
                    { color: isUnavailable ? theme.textDim : theme.textMuted },
                  ]}
                >
                  {isUnavailable
                    ? t.romanceBlocked
                    : intent.id === 'romance'
                    ? t.romanceSub
                    : intent.id === 'friends'
                    ? t.friendsSub
                    : t.eventSub}
                </Text>
              </View>
              <Text style={[styles.arrow, { color: theme.textDim }]}>
                {isUnavailable ? '✕' : '→'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        onPress={onQuickChat}
        style={({ pressed }) => [
          styles.quickBtn,
          theme.glassCard,
          { borderColor: theme.accent },
          pressed && { opacity: 0.8 },
        ]}
      >
        <Text style={[styles.quickBtnText, { color: theme.accent }]}>
          {t.quickChatBtn}
        </Text>
      </Pressable>

      <Text style={[styles.footnote, { color: theme.textDim }]}>
        {t.choiceFootnote}
      </Text>

      {partnerWarningVisible && (
        <View style={[styles.modalOverlay, { backgroundColor: theme.bg }]}>
          <View
            style={[
              styles.modalCard,
              {
                backgroundColor: theme.bgCard,
                borderColor: theme.borderStrong,
              },
            ]}
          >
            <View
              style={[
                styles.modalIconWrap,
                {
                  backgroundColor: 'rgba(212, 140, 148, 0.14)',
                  borderColor: '#D48C94',
                },
              ]}
            >
              <Text style={[styles.modalIcon, { color: '#D48C94' }]}>☾</Text>
            </View>
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              У вас вже є друга половинка
            </Text>
            <Text style={[styles.modalSubtitle, { color: theme.textMuted }]}>
              Напрям «Шукаю романтику» недоступний, оскільки ви вказали, що вже
              маєте пару. Ви можете обрати нових друзів або компанію на подію.
            </Text>

            <Pressable
              onPress={() => setPartnerWarningVisible(false)}
              style={({ pressed }) => [
                styles.modalPrimaryBtn,
                { backgroundColor: theme.primaryBtnBg },
                pressed && { opacity: 0.85 },
              ]}
            >
              <Text
                style={[
                  styles.modalPrimaryText,
                  { color: theme.primaryBtnText },
                ]}
              >
                Зрозуміло
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setPartnerWarningVisible(false);
                onBack();
              }}
              style={styles.modalSecondaryBtn}
              hitSlop={8}
            >
              <Text
                style={[styles.modalSecondaryText, { color: theme.textMuted }]}
              >
                Змінити відповідь
              </Text>
            </Pressable>
          </View>
        </View>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 40,
    paddingHorizontal: 24,
  },
  header: {
    gap: 14,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 6,
  },
  backText: {
    color: COLORS.textMuted,
    fontSize: 13,
    letterSpacing: 0.8,
  },
  title: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: '300',
    lineHeight: 36,
    letterSpacing: 0.5,
    marginTop: 8,
  },
  subtitle: {
    color: COLORS.textMuted,
    fontSize: 14,
    lineHeight: 21,
  },
  genderSection: {
    marginTop: 6,
    gap: 10,
  },
  genderLabel: {
    color: COLORS.textMuted,
    fontSize: 12,
    letterSpacing: 0.8,
  },
  genderRow: {
    flexDirection: 'row',
    gap: 10,
  },
  genderBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  genderBtnActive: {
    borderColor: COLORS.text,
    backgroundColor: 'rgba(232, 230, 225, 0.12)',
  },
  genderBtnText: {
    color: COLORS.textMuted,
    fontSize: 14,
    letterSpacing: 0.4,
  },
  genderBtnTextActive: {
    color: COLORS.text,
    fontWeight: '500',
  },
  cards: {
    gap: 14,
  },
  cardsDimmed: {
    opacity: 0.45,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 18,
    gap: 14,
  },
  cardUnavailable: {
    opacity: 0.45,
  },
  symbolWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  symbol: {
    fontSize: 18,
  },
  cardBody: {
    flex: 1,
    gap: 4,
  },
  cardTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '400',
    letterSpacing: 0.3,
  },
  cardSubtitle: {
    color: COLORS.textMuted,
    fontSize: 13,
    lineHeight: 18,
  },
  arrow: {
    color: COLORS.textDim,
    fontSize: 16,
  },
  quickBtn: {
    width: '100%',
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  quickBtnText: {
    color: '#38D4FF',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  footnote: {
    color: COLORS.textDim,
    fontSize: 12,
    letterSpacing: 1.2,
    textAlign: 'center',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    zIndex: 20,
  },
  modalCard: {
    width: '100%',
    borderRadius: 22,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  modalIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  modalIcon: {
    fontSize: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '400',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  modalSubtitle: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 6,
  },
  modalPrimaryBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  modalPrimaryText: {
    fontSize: 15,
    fontWeight: '600',
  },
  modalSecondaryBtn: {
    paddingVertical: 8,
  },
  modalSecondaryText: {
    fontSize: 13,
  },
});
