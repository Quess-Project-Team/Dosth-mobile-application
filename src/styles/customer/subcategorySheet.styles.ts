import { StyleSheet } from 'react-native';
import { COLORS, SPACING } from '../../constants/theme';

export const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'flex-end',
  },

  dismissArea: {
    flex: 1,
  },

  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: SPACING.lg,
    paddingTop: 12,
    paddingBottom: SPACING.lg,
    maxHeight: '82%',
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },

  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#C5BDCE',
    alignSelf: 'center',
    marginBottom: 16,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
    gap: 12,
  },

  title: {
    flex: 1,
    fontSize: 22,
    fontWeight: '700',
    color: '#151629',
  },

  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#EDE7F5',
    alignItems: 'center',
    justifyContent: 'center',
  },

  categoryName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B6478',
    marginBottom: 18,
  },

  scroll: {
    flexGrow: 0,
    flexShrink: 1,
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    columnGap: '4%',
    rowGap: 12,
    paddingBottom: 8,
  },

  taskCard: {
    width: '48%',
    minHeight: 138,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E3DCEC',
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  taskCardPressed: {
    backgroundColor: '#EDE7F5',
    opacity: 0.85,
  },

  imageContainer: {
    width: '100%',
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },

  taskImage: {
    width: '100%',
    height: '100%',
  },

  taskName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#151629',
    textAlign: 'center',
    lineHeight: 19,
  },

  stateContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    paddingHorizontal: 16,
    gap: 12,
  },

  stateTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#151629',
    textAlign: 'center',
  },

  stateText: {
    fontSize: 14,
    color: '#6B6478',
    textAlign: 'center',
    lineHeight: 20,
  },

  retryButton: {
    backgroundColor: '#151629',
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
    minHeight: 44,
    justifyContent: 'center',
  },

  retryText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
