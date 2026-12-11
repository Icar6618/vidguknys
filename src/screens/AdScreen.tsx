import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../theme';
import { useTheme } from '../ThemeContext';

interface AdScreenProps {
  onFinishAd: () => void;
}

const AD_DURATION_SEC = 5;

export const AdScreen: React.FC<AdScreenProps> = ({ onFinishAd }) => {
  const { theme } = useTheme();
  const [secondsLeft, setSecondsLeft] = useState(AD_DURATION_SEC);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => {
      setSecondsLeft((s) => s - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const canClose = secondsLeft <= 0;

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={styles.topBar}>
        <View style={styles.adBadge}>
          <Text style={styles.adBadgeText}>РЕКЛАМА</Text>
        </View>

        {canClose ? (
          <Pressable
            onPress={onFinishAd}
            style={[styles.closeBtn, { backgroundColor: theme.primaryBtnBg }]}
            hitSlop={10}
          >
            <Text style={[styles.closeBtnText, { color: theme.primaryBtnText }]}>
              Закрити ✕
            </Text>
          </Pressable>
        ) : (
          <View style={[styles.timerBadge, { borderColor: theme.border }]}>
            <Text style={[styles.timerText, { color: theme.textMuted }]}>
              Зачекайте {secondsLeft} с…
            </Text>
          </View>
        )}
      </View>

      <View
        style={[
          styles.adCard,
          { backgroundColor: theme.bgCard, borderColor: theme.borderStrong },
        ]}
      >
        <Text style={styles.adIcon}>✦</Text>
        <Text style={[styles.adTitle, { color: theme.text }]}>
          Рекламний блок
        </Text>
        <Text style={[styles.adDesc, { color: theme.textMuted }]}>
          Тут відображатиметься відео або банер Google AdMob для того, хто завершив розмову.
        </Text>
        <View
          style={[styles.progressTrack, { backgroundColor: theme.bgElevated }]}
        >
          <View
            style={[
              styles.progressFill,
              {
                width: `${((AD_DURATION_SEC - secondsLeft) / AD_DURATION_SEC) * 100}%`,
              },
            ]}
          />
        </View>
      </View>

      <Text style={[styles.footerNote, { color: theme.textDim }]}>
        Після перегляду ви повернетесь на головний екран
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 32,
    paddingHorizontal: 24,
    backgroundColor: '#07090D',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  adBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: 'rgba(212, 168, 116, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(212, 168, 116, 0.4)',
  },
  adBadgeText: {
    color: '#D4A874',
    fontSize: 10,
    letterSpacing: 1.4,
    fontWeight: '600',
  },
  timerBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  timerText: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
  closeBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: COLORS.text,
  },
  closeBtnText: {
    color: '#0B0D12',
    fontSize: 12,
    fontWeight: '600',
  },
  adCard: {
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: 22,
    padding: 28,
    alignItems: 'center',
    gap: 14,
  },
  adIcon: {
    color: '#D4A874',
    fontSize: 28,
  },
  adTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '300',
    letterSpacing: 0.5,
  },
  adDesc: {
    color: COLORS.textMuted,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
  progressTrack: {
    width: '100%',
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.bgElevated,
    overflow: 'hidden',
    marginTop: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#D4A874',
  },
  footerNote: {
    color: COLORS.textDim,
    fontSize: 12,
    textAlign: 'center',
  },
});
