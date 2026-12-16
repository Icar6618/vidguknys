import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';

let pushInitialized = false;

/**
 * Registers the Android/iOS device for native push notifications (FCM / APNs).
 * Safely no-ops on web browsers.
 */
export async function initPushNotifications(): Promise<void> {
  if (!Capacitor.isNativePlatform() || pushInitialized) return;
  pushInitialized = true;

  try {
    let perm = await PushNotifications.checkPermissions();
    if (perm.receive === 'prompt') {
      perm = await PushNotifications.requestPermissions();
    }
    if (perm.receive !== 'granted') return;

    await PushNotifications.register();

    PushNotifications.addListener('registration', (token) => {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem('vidguknys_fcm_token', token.value);
      }
    });
  } catch {
    // ignore if Firebase google-services.json is not yet added
  }
}
