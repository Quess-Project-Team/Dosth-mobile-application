import { useCallback } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';

/** Runs `refresh` on screen focus, on app resume and every `intervalMs` while focused. */
export function useFocusedPoll(refresh: () => void, intervalMs: number) {
  useFocusEffect(
    useCallback(() => {
      refresh();
      const timer = setInterval(refresh, intervalMs);
      const subscription = AppState.addEventListener('change', (state) => {
        if (state === 'active') refresh();
      });
      return () => {
        clearInterval(timer);
        subscription.remove();
      };
    }, [refresh, intervalMs])
  );
}
