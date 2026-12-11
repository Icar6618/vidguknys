import { Platform, Vibration } from 'react-native';

/**
 * Triggers a short tactile vibration pulse on both native devices and supported browsers.
 */
export function pulseVibration(durationMs: number): void {
  try {
    if (Platform.OS === 'web') {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(durationMs);
      }
      return;
    }
    Vibration.vibrate(durationMs);
  } catch {
    // Ignore on platforms/devices without vibration support
  }
}

/**
 * Stops any ongoing vibration immediately.
 */
export function cancelVibration(): void {
  try {
    if (Platform.OS === 'web') {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(0);
      }
      return;
    }
    Vibration.cancel();
  } catch {
    // Ignore on platforms/devices without vibration support
  }
}
