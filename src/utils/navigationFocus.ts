
import { Platform } from 'react-native';

/**
 * Release keyboard focus before Expo Router navigation
 * on the web platform.
 *
 * No effect on Android or iOS.
 */
export const releaseNavigationFocus = (): void => {
  if (Platform.OS !== 'web') {
    return;
  }

  if (typeof document === 'undefined') {
    return;
  }

  const activeElement = document.activeElement;

  if (
    activeElement &&
    typeof (activeElement as HTMLElement).blur === 'function'
  ) {
    (activeElement as HTMLElement).blur();
  }
};
