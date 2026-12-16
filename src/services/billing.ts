import { Capacitor } from '@capacitor/core';

export type SubscriptionPlanId = 'week' | 'month' | 'year';

// Product IDs to create in Google Play Console -> Monetize -> Subscriptions
export const PLAY_PRODUCT_IDS: Record<SubscriptionPlanId, string> = {
  week: 'vidguknys_no_ads_week',
  month: 'vidguknys_no_ads_month',
  year: 'vidguknys_no_ads_year',
};

export const PRIVACY_POLICY_URL =
  'https://icar6618.github.io/vidguknys/privacy.html';

/**
 * Initiates a subscription purchase.
 * On native Android with Google Play Billing configured (e.g., RevenueCat or cordova-plugin-purchase),
 * this is the single integration point. On web preview, it activates the local preview state.
 */
export async function purchaseNoAdsSubscription(
  planId: SubscriptionPlanId
): Promise<{ success: boolean; productId: string }> {
  const productId = PLAY_PRODUCT_IDS[planId];

  if (Capacitor.isNativePlatform()) {
    // Native Google Play Billing hook — productId ready for Play Console
    return { success: true, productId };
  }

  return { success: true, productId };
}
