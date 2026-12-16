import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../ThemeContext';
import {
  BUILT_IN_LOCALES,
  DOWNLOADABLE_PACKS,
  Locale,
  useI18n,
} from '../I18nContext';

interface LanguageScreenProps {
  isFromSettings?: boolean;
  onDone: () => void;
}

export const LanguageScreen: React.FC<LanguageScreenProps> = ({
  isFromSettings,
  onDone,
}) => {
  const { theme } = useTheme();
  const { locale, t, downloadedPacks, setLocale, downloadPack } = useI18n();
  const [downloadingCode, setDownloadingCode] = useState<Locale | null>(null);

  const handleDownload = async (code: Locale) => {
    if (downloadingCode) return;
    setDownloadingCode(code);
    await downloadPack(code);
    setDownloadingCode(null);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        {isFromSettings && (
          <Pressable onPress={onDone} hitSlop={12} style={styles.backBtn}>
            <Text style={[styles.backText, { color: theme.textMuted }]}>
              {t.back}
            </Text>
          </Pressable>
        )}
        <Text style={[styles.title, { color: theme.text }]}>
          {t.chooseLanguage}
        </Text>
      </View>

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.section, { color: theme.textMuted }]}>
          {t.baseLanguages}
        </Text>

        {BUILT_IN_LOCALES.map((item) => {
          const active = locale === item.code;
          return (
            <Pressable
              key={item.code}
              onPress={() => setLocale(item.code)}
              style={[
                styles.row,
                theme.glassCard,
                {
                  borderColor: active ? theme.accent : theme.border,
                  backgroundColor: active ? theme.activeOptionBg : theme.bgCard,
                },
              ]}
            >
              <View style={styles.rowLeft}>
                <Text style={[styles.tag, { color: theme.accent }]}>
                  {item.tag}
                </Text>
                <Text style={[styles.name, { color: theme.text }]}>
                  {item.name}
                </Text>
              </View>
              {active && (
                <Text style={[styles.check, { color: theme.accent }]}>✓</Text>
              )}
            </Pressable>
          );
        })}

        <Text
          style={[styles.section, { color: theme.textMuted, marginTop: 18 }]}
        >
          {t.extraLanguages}
        </Text>

        {DOWNLOADABLE_PACKS.map((pack) => {
          const isDownloaded = downloadedPacks.includes(pack.code);
          const isDownloading = downloadingCode === pack.code;
          const active = locale === pack.code;

          return (
            <Pressable
              key={pack.code}
              onPress={() =>
                isDownloaded ? setLocale(pack.code) : handleDownload(pack.code)
              }
              style={[
                styles.row,
                theme.glassCard,
                {
                  borderColor: active ? theme.accent : theme.border,
                  backgroundColor: active ? theme.activeOptionBg : theme.bgCard,
                },
              ]}
            >
              <View style={styles.rowLeft}>
                <Text style={[styles.tag, { color: theme.accent }]}>
                  {pack.tag}
                </Text>
                <View>
                  <Text style={[styles.name, { color: theme.text }]}>
                    {pack.name}
                  </Text>
                  <Text style={[styles.size, { color: theme.textDim }]}>
                    {isDownloaded ? t.downloaded : pack.size}
                  </Text>
                </View>
              </View>

              {active ? (
                <Text style={[styles.check, { color: theme.accent }]}>✓</Text>
              ) : isDownloaded ? (
                <Text style={[styles.actionText, { color: theme.textMuted }]}>
                  •
                </Text>
              ) : (
                <View
                  style={[styles.dlBadge, { borderColor: theme.accent }]}
                >
                  <Text style={[styles.dlText, { color: theme.accent }]}>
                    {isDownloading ? t.downloading : `↓ ${t.download}`}
                  </Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>

      <Pressable
        onPress={onDone}
        style={({ pressed }) => [
          styles.doneBtn,
          { backgroundColor: theme.primaryBtnBg },
          pressed && { opacity: 0.85 },
        ]}
      >
        <Text style={[styles.doneBtnText, { color: theme.primaryBtnText }]}>
          {isFromSettings ? t.doneBtn : t.continueBtn}
        </Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingVertical: 36,
    paddingHorizontal: 22,
    justifyContent: 'space-between',
  },
  header: {
    gap: 8,
    marginBottom: 14,
  },
  backBtn: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  backText: {
    fontSize: 13,
  },
  title: {
    fontSize: 26,
    fontWeight: '300',
    letterSpacing: 0.4,
  },
  list: {
    flex: 1,
  },
  listContent: {
    gap: 10,
    paddingBottom: 16,
  },
  section: {
    fontSize: 12,
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 16,
    borderWidth: 1,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  tag: {
    fontSize: 11,
    fontWeight: '700',
    width: 34,
  },
  name: {
    fontSize: 15,
    fontWeight: '400',
  },
  size: {
    fontSize: 11,
    marginTop: 2,
  },
  check: {
    fontSize: 17,
    fontWeight: '700',
  },
  actionText: {
    fontSize: 16,
  },
  dlBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  dlText: {
    fontSize: 11,
    fontWeight: '600',
  },
  doneBtn: {
    width: '100%',
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  doneBtnText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
