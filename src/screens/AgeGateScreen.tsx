import React, { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../ThemeContext';
import { useI18n } from '../I18nContext';
import { PRIVACY_POLICY_URL } from '../services/billing';

interface AgeGateScreenProps {
  onConfirmAdult: () => void;
}

export const AgeGateScreen: React.FC<AgeGateScreenProps> = ({
  onConfirmAdult,
}) => {
  const { theme } = useTheme();
  const { t } = useI18n();
  const [denied, setDenied] = useState(false);

  return (
    <View style={styles.container}>
      <View />

      <View
        style={[
          styles.card,
          theme.glassCard,
          { borderColor: theme.borderStrong },
        ]}
      >
        <Text style={[styles.badge, { color: theme.textMuted }]}>18+</Text>

        {!denied ? (
          <>
            <Text style={[styles.title, { color: theme.text }]}>
              {t.ageTitle}
            </Text>
            <Text style={[styles.subtitle, { color: theme.textMuted }]}>
              {t.ageSubtitle}
            </Text>

            <View style={styles.actions}>
              <Pressable
                onPress={onConfirmAdult}
                style={({ pressed }) => [
                  styles.primaryBtn,
                  { backgroundColor: theme.primaryBtnBg },
                  pressed && { opacity: 0.85 },
                ]}
              >
                <Text
                  style={[
                    styles.primaryBtnText,
                    { color: theme.primaryBtnText },
                  ]}
                >
                  {t.ageYes}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setDenied(true)}
                style={({ pressed }) => [
                  styles.secondaryBtn,
                  { borderColor: theme.border },
                  pressed && { opacity: 0.7 },
                ]}
              >
                <Text
                  style={[styles.secondaryBtnText, { color: theme.textMuted }]}
                >
                  {t.ageNo}
                </Text>
              </Pressable>
            </View>
          </>
        ) : (
          <>
            <Text style={[styles.title, { color: theme.text }]}>
              {t.ageDeniedTitle}
            </Text>
            <Text style={[styles.subtitle, { color: theme.textMuted }]}>
              {t.ageDeniedSub}
            </Text>
            <Pressable
              onPress={() => setDenied(false)}
              style={styles.backLink}
              hitSlop={10}
            >
              <Text style={[styles.backLinkText, { color: theme.textDim }]}>
                {t.back}
              </Text>
            </Pressable>
          </>
        )}
      </View>

      <View style={styles.footerWrap}>
        <Text style={[styles.footer, { color: theme.textDim }]}>
          {t.appName}
        </Text>
        <Pressable
          onPress={() => Linking.openURL(PRIVACY_POLICY_URL).catch(() => {})}
          hitSlop={8}
        >
          <Text style={[styles.privacyLink, { color: theme.textMuted }]}>
            {t.privacy}
          </Text>
        </Pressable>
      </View>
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
  card: {
    width: '100%',
    borderRadius: 22,
    borderWidth: 1,
    padding: 26,
    alignItems: 'center',
    gap: 12,
  },
  badge: {
    fontSize: 13,
    letterSpacing: 2.5,
    fontWeight: '500',
  },
  title: {
    fontSize: 24,
    fontWeight: '300',
    textAlign: 'center',
    letterSpacing: 0.4,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 8,
  },
  actions: {
    width: '100%',
    gap: 10,
    marginTop: 6,
  },
  primaryBtn: {
    width: '100%',
    paddingVertical: 15,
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
  backLink: {
    marginTop: 8,
    paddingVertical: 6,
  },
  backLinkText: {
    fontSize: 13,
  },
  footerWrap: {
    alignItems: 'center',
    gap: 6,
  },
  footer: {
    fontSize: 12,
    letterSpacing: 1.4,
  },
  privacyLink: {
    fontSize: 11,
    textDecorationLine: 'underline',
  },
});
