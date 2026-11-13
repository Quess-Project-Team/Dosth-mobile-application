import { StyleSheet, Text, View } from 'react-native';

import AppBadge from '../../common/AppBadge';

import {
  COLORS,
  FONT_SIZE,
  FONT_WEIGHT,
  SPACING,
} from '../../../constants/theme';

export default function ProfileHeader() {
  return (
    <View style={styles.container}>
      <View style={styles.headingRow}>
        <Text style={styles.title}>My profile</Text>

        <AppBadge
          label="Profile live"
          variant="success"
        />
      </View>

      <Text style={styles.description}>
        This is what customers see when they browse helpers.
        A complete profile gets more requests.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },

  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  title: {
    color: COLORS.text,
    fontSize: FONT_SIZE.xxl,
    fontWeight: FONT_WEIGHT.bold,
  },

  description: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    lineHeight: 18,
    marginTop: SPACING.md,
  },
});