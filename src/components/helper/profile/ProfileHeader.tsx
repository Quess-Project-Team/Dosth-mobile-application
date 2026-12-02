import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import AppBadge from '../../common/AppBadge';

import {
  COLORS,
  FONT_SIZE,
  FONT_WEIGHT,
  SPACING,
  BORDER_RADIUS,
} from '../../../constants/theme';

interface ProfileHeaderProps {
  name?: string;
  approvalStatus?: string;
  phone?: string;
}

export default function ProfileHeader({
  name,
  approvalStatus,
  phone,
}: ProfileHeaderProps) {
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headingRow}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{name || 'My profile'}</Text>
          <Text style={styles.subtitle}>
            {phone ? `${phone} · Professional profile` : 'Your professional profile'}
          </Text>
        </View>

        <View style={styles.liveBadge}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>{approvalStatus || 'Live'}</Text>
        </View>
      </View>

      {/* Description */}
      <View style={styles.descriptionContainer}>
        <View style={styles.descriptionIcon}>
          <Ionicons
            name="person-outline"
            size={17}
            color={COLORS.primary}
          />
        </View>

        <Text style={styles.description}>
          This is how customers see you when browsing helpers.
          A complete profile helps build trust and get more service requests.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.lg,
  },

  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  titleContainer: {
    flex: 1,
  },

  title: {
    color: COLORS.text,
    fontSize: FONT_SIZE.xxl,
    fontWeight: FONT_WEIGHT.bold,
  },

  subtitle: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    marginTop: 3,
  },

  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.successLight,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full ?? 20,
  },

  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.success,
  },

  liveText: {
    color: COLORS.success,
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
  },

  descriptionContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: SPACING.md,
    padding: SPACING.md,
    backgroundColor: COLORS.primaryLight,
    borderRadius: BORDER_RADIUS.md,
  },

  descriptionIcon: {
    marginRight: SPACING.sm,
    marginTop: 1,
  },

  description: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    lineHeight: 19,
  },
});