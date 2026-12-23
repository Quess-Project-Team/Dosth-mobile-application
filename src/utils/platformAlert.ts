
import { Alert, Platform } from 'react-native';

export const platformAlert = {
  show(title: string, message: string): void {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') {
        window.alert(`${title}\n\n${message}`);
      }
      return;
    }

    Alert.alert(title, message);
  },

  confirm(
    title: string,
    message: string,
    onConfirm: () => void
  ): void {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') {
        const confirmed = window.confirm(
          `${title}\n\n${message}`
        );

        if (confirmed) {
          onConfirm();
        }
      }
      return;
    }

    Alert.alert(title, message, [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Confirm',
        style: 'destructive',
        onPress: onConfirm,
      },
    ]);
  },
};
