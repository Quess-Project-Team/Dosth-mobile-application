
import { StyleSheet } from 'react-native';
import { FONT_WEIGHT } from '../../constants/theme';

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  container: {
    flex: 1,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },

  scrollView: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 20,
  },

  // Header
  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 18,
  },

  backButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headingText: {
    flex: 1,
  },

  title: {
    fontSize: 20,
    fontWeight: FONT_WEIGHT.bold,
    color: '#151629',
  },

  subtitle: {
    fontSize: 12,
    color: '#6B6478',
    marginTop: 3,
  },

  // Sorting filters
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginBottom: 18,
  },

  filterButton: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E4EC',
    backgroundColor: '#FFFFFF',
  },

  filterSelected: {
    backgroundColor: '#151629',
    borderColor: '#151629',
  },

  filterText: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.medium,
    color: '#151629',
  },

  filterSelectedText: {
    color: '#FFFFFF',
  },

  // Helper list
  helperList: {
    gap: 12,
  },

  helperCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E4EC',
    borderRadius: 15,
    padding: 14,
  },

  helperTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },

  // Helper avatar
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#E8DEF4',
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    fontSize: 16,
    fontWeight: FONT_WEIGHT.bold,
    color: '#4C2886',
  },

  // Helper information
  helperInfo: {
    flex: 1,
  },

  helperName: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.bold,
    color: '#151629',
  },

  helperMeta: {
    fontSize: 11,
    color: '#6B6478',
    marginTop: 3,
    lineHeight: 16,
  },

  // Verification badge
  statusBadge: {
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 5,
    alignSelf: 'center',
  },

  onlineBadge: {
    backgroundColor: '#DCFCE7',
  },

  offlineBadge: {
    backgroundColor: '#F1F0F4',
  },

  statusText: {
    fontSize: 10,
    fontWeight: FONT_WEIGHT.semibold,
  },

  onlineText: {
    color: '#166534',
  },

  offlineText: {
    color: '#6B6478',
  },

  // Footer booking action
  footer: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E9E3F2',
  },

  matchButton: {
    minHeight: 46,
    backgroundColor: '#151629',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },

  matchText: {
    fontSize: 13,
    fontWeight: FONT_WEIGHT.bold,
    color: '#FFFFFF',
    textAlign: 'center',
  },

  footerDescription: {
    fontSize: 11,
    lineHeight: 17,
    color: '#6B6478',
    textAlign: 'center',
    marginTop: 9,
  },
});
