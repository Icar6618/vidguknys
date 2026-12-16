import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../ThemeContext';
import { useI18n } from '../I18nContext';

type PlanId = 'week' | 'month' | 'year';

const PLANS: { id: PlanId; title: string; price: string; period: string }[] = [
  { id: 'week', title: 'Тижнева підписка', price: '22,99 грн', period: '/ тиждень' },
  { id: 'month', title: 'Місячна підписка', price: '89,99 грн', period: '/ місяць' },
  { id: 'year', title: 'Річна підписка', price: '389,99 грн', period: '/ рік' },
];

interface NoAdsScreenProps {
  adsDisabled: boolean;
  onSubscribe: () => void;
  onBack: () => void;
}

export const NoAdsScreen: React.FC<NoAdsScreenProps> = ({
  adsDisabled,
  onSubscribe,
  onBack,
}) => {
  const { theme } = useTheme();
  const { t } = useI18n();
  const [selected, setSelected] = useState<PlanId>('month');

  const localizedPlans = [
    { id: 'week' as PlanId, title: t.planWeek, price: '22,99 грн', period: t.perWeek },
    { id: 'month' as PlanId, title: t.planMonth, price: '89,99 грн', period: t.perMonth },
    { id: 'year' as PlanId, title: t.planYear, price: '389,99 грн', period: t.perYear },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={[styles.topBar, { borderBottomColor: theme.border }]}>
        <Pressable onPress={onBack} hitSlop={12} style={styles.backBtn}>
          <Text style={[styles.backText, { color: theme.text }]}>←</Text>
        </Pressable>
        <Text style={[styles.topTitle, { color: theme.text }]}>{t.appName}</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.emblemOuter}>
          <View style={styles.emblemInner}>
            <View style={styles.emblemBanner}>
              <Text style={styles.emblemText}>NO ADS</Text>
            </View>
          </View>
        </View>

        <Text style={[styles.title, { color: theme.text }]}>
          {t.noAdsTitle}
        </Text>
        <Text style={[styles.subtitle, { color: theme.textMuted }]}>
          {t.noAdsSub}
        </Text>

        {adsDisabled ? (
          <View
            style={[
              styles.activeBox,
              { backgroundColor: theme.bgCard, borderColor: '#4CAF6A' },
            ]}
          >
            <Text style={styles.activeTitle}>✓ Реклама вимкнена</Text>
            <Text style={[styles.activeSub, { color: theme.textMuted }]}>
              Дякуємо за підтримку проєкту «Відгукнись»!
            </Text>
          </View>
        ) : (
          <>
            <View style={styles.plans}>
              {localizedPlans.map((plan) => {
                const isSelected = selected === plan.id;
                return (
                  <Pressable
                    key={plan.id}
                    onPress={() => setSelected(plan.id)}
                    style={[
                      styles.planCard,
                      theme.glassCard,
                      {
                        borderColor: isSelected ? theme.accent : theme.borderStrong,
                        borderWidth: isSelected ? 2 : 1,
                      },
                    ]}
                  >
                    <View style={styles.planInfo}>
                      <Text style={[styles.planTitle, { color: theme.text }]}>
                        {plan.title}
                      </Text>
                      <Text style={[styles.planPrice, { color: theme.text }]}>
                        {plan.price}{' '}
                        <Text
                          style={[styles.planPeriod, { color: theme.textMuted }]}
                        >
                          {plan.period}
                        </Text>
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.radioOuter,
                        { borderColor: isSelected ? theme.accent : theme.borderStrong },
                      ]}
                    >
                      {isSelected && (
                        <View
                          style={[
                            styles.radioInner,
                            { backgroundColor: theme.accent },
                          ]}
                        />
                      )}
                    </View>
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.autoNote, { color: theme.textMuted }]}>
              {t.autoRenewNote}
            </Text>

            <Pressable
              onPress={onSubscribe}
              style={({ pressed }) => [
                styles.continueBtn,
                { backgroundColor: theme.primaryBtnBg, borderColor: theme.primaryBtnBg },
                pressed && { opacity: 0.85 },
              ]}
            >
              <Text
                style={[styles.continueText, { color: theme.primaryBtnText }]}
              >
                {t.continuePay}
              </Text>
            </Pressable>
          </>
        )}

        <Text style={[styles.legal, { color: theme.textDim }]}>
          Підписка продовжується автоматично наприкінці кожного періоду, доки ви
          не скасуєте її. Оплата відбувається через акаунт Google Play. Ви
          можете керувати підпискою або скасувати її в будь-який момент у Google
          Play в розділі «Підписки».
        </Text>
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
    fontSize: 17,
    fontWeight: '500',
    letterSpacing: 0.4,
  },
  content: {
    paddingHorizontal: 22,
    paddingVertical: 24,
    alignItems: 'center',
  },
  emblemOuter: {
    width: 108,
    height: 108,
    borderRadius: 54,
    borderWidth: 4,
    borderColor: '#E53946',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  emblemInner: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 3,
    borderColor: '#E53946',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emblemBanner: {
    backgroundColor: '#E53946',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 4,
  },
  emblemText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginBottom: 22,
    maxWidth: 300,
  },
  plans: {
    width: '100%',
    gap: 12,
  },
  planCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 16,
  },
  planInfo: {
    gap: 4,
  },
  planTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  planPrice: {
    fontSize: 15,
    fontWeight: '600',
  },
  planPeriod: {
    fontSize: 13,
    fontWeight: '400',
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
    backgroundColor: '#4CAF6A',
  },
  autoNote: {
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 18,
    marginBottom: 14,
  },
  continueBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#4CAF6A',
    alignItems: 'center',
  },
  continueText: {
    color: '#4CAF6A',
    fontSize: 16,
    fontWeight: '600',
  },
  activeBox: {
    width: '100%',
    padding: 20,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  activeTitle: {
    color: '#4CAF6A',
    fontSize: 17,
    fontWeight: '600',
  },
  activeSub: {
    fontSize: 13,
    textAlign: 'center',
  },
  legal: {
    fontSize: 10,
    lineHeight: 15,
    textAlign: 'center',
    marginTop: 20,
  },
});
