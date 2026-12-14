import { StyleSheet } from 'react-native';
import { COLORS } from '../../constants/theme';

export const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    minHeight: 48,
    paddingHorizontal: 16,
    gap: 10,
  },

  input: {
    flex: 1,
    fontSize: 14,
    color: COLORS.primary,
    paddingVertical: 0,
  },
});