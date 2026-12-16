import { Capacitor } from '@capacitor/core';
import { AdMob } from '@capacitor-community/admob';

// Google's official test Interstitial Ad Unit ID for Android.
// Replace via EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID before publishing to Google Play.
const INTERSTITIAL_AD_ID =
  process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID ||
  'ca-app-pub-3940256099942544/1033173712';

let initialized = false;

export async function initAdMob(): Promise<void> {
  if (!Capacitor.isNativePlatform() || initialized) return;
  try {
    await AdMob.initialize({
      initializeForTesting: !process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID,
    });
    initialized = true;
  } catch {
    // ignore
  }
}

/**
 * Shows a real Google AdMob interstitial ad on native Android/iOS.
 * Returns true if shown natively, or false on web (so the app can show AdScreen fallback).
 */
export async function showNativeInterstitialAd(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;
  try {
    await initAdMob();
    await AdMob.prepareInterstitial({
      adId: INTERSTITIAL_AD_ID,
      isTesting: !process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID,
    });
    await AdMob.showInterstitial();
    return true;
  } catch {
    return false;
  }
}
