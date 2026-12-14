import { StyleSheet } from 'react-native';
import { COLORS } from '../../constants/theme';

export const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    minHeight: 48,
    width: '100%',
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#E8E1F2',
    gap: 10,
  },

  input: {
    flex: 1,
    minWidth: 0,
    fontSize: 16,
    color: COLORS.primary,
    paddingVertical: 0,
  },
});