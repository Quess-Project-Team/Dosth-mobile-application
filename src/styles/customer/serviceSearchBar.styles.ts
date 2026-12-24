import { Platform, StyleSheet, type TextStyle } from 'react-native';
import { COLORS } from '../../constants/theme';

export const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F2F6',
    borderRadius: 999,
    minHeight: 48,
    width: '100%',
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#E8E1F2',
    gap: 10,
  },

  // NEW: Search bar focus styling
  containerFocused: {
    borderColor: '#A78BFA',
    borderWidth: 2,
  },

  input: {
    flex: 1,
    minWidth: 0,
    fontSize: 16,
    color: COLORS.primary,
    paddingVertical: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',

    ...(Platform.OS === 'web'
      ? ({
          outlineStyle: 'none',
          outlineWidth: 0,
          outlineColor: 'transparent',
        } as unknown as TextStyle)
      : {}),
  },
});
