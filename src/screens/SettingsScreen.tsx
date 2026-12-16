import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../ThemeContext';
import { AppSettings, useSettings } from '../SettingsContext';
import { useI18n } from '../I18nContext';
import { PRIVACY_POLICY_URL } from '../services/billing';
import { soundEngine } from '../utils/sound';
import { pulseVibration } from '../utils/vibration';

interface SettingsScreenProps {
  adsDisabled: boolean;
  onOpenNoAds: () => void;
  onOpenLanguage: () => void;
  onBack: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  adsDisabled,
  onOpenNoAds,
  onOpenLanguage,
  onBack,
}) => {
  const { theme, themeId, setThemeId } = useTheme();
  const { settings, toggleSetting } = useSettings();
  const { locale, t } = useI18n();

  const renderCheckbox = (label: string, key: keyof AppSettings) => {
    const checked = settings[key];
    return (
      <Pressable
        onPress={() => {
          const willEnable = !checked;
          toggleSetting(key);
          if (willEnable) {
            if (key === 'chatOpenVibrate' || key === 'newMsgVibrate') {
              pulseVibration(35);
            } else if (key === 'chatOpenSound') {
              soundEngine.playChatOpenSound();
            } else if (key === 'newMsgSound') {
              soundEngine.playMessageSound();
            }
          }
        }}
        style={[
          styles.row,
          { backgroundColor: theme.bgCard, borderBottomColor: theme.border },
        ]}
      >
        <Text style={[styles.rowLabel, { color: theme.text }]}>{label}</Text>
        <View
          style={[
            styles.checkbox,
            { borderColor: checked ? theme.accent : theme.borderStrong },
            checked && { backgroundColor: theme.accent },
          ]}
        >
          {checked && (
            <Text style={[styles.checkMark, { color: theme.primaryBtnText }]}>
              ✓
            </Text>
          )}
        </View>
      </Pressable>
    );
  };

  const renderRadio = (label: string, selected: boolean, onPress: () => void) => (
    <Pressable
      onPress={onPress}
      style={[
        styles.row,
        { backgroundColor: theme.bgCard, borderBottomColor: theme.border },
      ]}
    >
      <Text style={[styles.rowLabel, { color: theme.text }]}>{label}</Text>
      <View
        style={[
          styles.radioOuter,
          { borderColor: selected ? theme.accent : theme.borderStrong },
        ]}
      >
        {selected && (
          <View style={[styles.radioInner, { backgroundColor: theme.accent }]} />
        )}
      </View>
    </Pressable>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={[styles.topBar, { borderBottomColor: theme.border }]}>
        <Pressable onPress={onBack} hitSlop={12} style={styles.backBtn}>
          <Text style={[styles.backText, { color: theme.text }]}>←</Text>
        </Pressable>
        <Text style={[styles.topTitle, { color: theme.text }]}>
          Налаштування
        </Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>
          Нове повідомлення в чаті
        </Text>
        {renderCheckbox(
          'Сповіщати лише у фоновому режимі',
          'notifyOnlyBackground'
        )}
        {renderCheckbox('Вібрація', 'newMsgVibrate')}
        {renderCheckbox('Звук', 'newMsgSound')}

        <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>
          Оформлення
        </Text>
        {renderRadio('Світла тема', themeId === 'light', () =>
          setThemeId('light')
        )}
        {renderRadio('Темна тема', themeId === 'dark', () =>
          setThemeId('dark')
        )}
        {renderCheckbox(
          'Показувати вибір теми на головному екрані',
          'showThemeOnHome'
        )}
        <Pressable
          onPress={onOpenLanguage}
          style={[
            styles.row,
            { backgroundColor: theme.bgCard, borderBottomColor: theme.border },
          ]}
        >
          <Text style={[styles.rowLabel, { color: theme.text }]}>
            {t.languageLabel}
          </Text>
          <Text style={{ color: theme.accent, fontSize: 13, fontWeight: '600' }}>
            {locale.toUpperCase()} →
          </Text>
        </Pressable>

        <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>
          Відкриття і закриття чату
        </Text>
        {renderCheckbox('Вібрація', 'chatOpenVibrate')}
        {renderCheckbox('Звук', 'chatOpenSound')}

        <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>
          Швидкий чат
        </Text>
        {renderCheckbox(
          'Отримувати сповіщення про швидкий чат',
          'quickChatAlerts'
        )}

        <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>
          Платний функціонал
        </Text>
        <Pressable
          onPress={onOpenNoAds}
          style={[
            styles.row,
            { backgroundColor: theme.bgCard, borderBottomColor: theme.border },
          ]}
        >
          <Text style={styles.noAdsLabel}>
            {adsDisabled ? 'Реклама вимкнена ✓' : 'Вимкнути рекламу'}
          </Text>
        </Pressable>

        <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>
          Інформація
        </Text>
        <Pressable
          onPress={() => Linking.openURL(PRIVACY_POLICY_URL).catch(() => {})}
          style={[
            styles.row,
            { backgroundColor: theme.bgCard, borderBottomColor: theme.border },
          ]}
        >
          <Text style={[styles.rowLabel, { color: theme.text }]}>
            Політика конфіденційності
          </Text>
          <Text style={{ color: theme.textMuted, fontSize: 14 }}>↗</Text>
        </Pressable>

        <View style={{ height: 28 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 32,
  },
  backText: {
    fontSize: 22,
  },
  topTitle: {
    fontSize: 18,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 12,
    letterSpacing: 0.4,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 15,
    borderBottomWidth: 1,
    gap: 12,
  },
  rowLabel: {
    flex: 1,
    fontSize: 14,
  },
  noAdsLabel: {
    color: '#E53946',
    fontSize: 14,
    fontWeight: '500',
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: '#6E85A8',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 5,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#6E85A8',
    borderColor: '#6E85A8',
  },
  checkMark: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
