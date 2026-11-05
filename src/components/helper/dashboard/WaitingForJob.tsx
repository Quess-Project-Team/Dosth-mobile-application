import { StyleSheet, Text, View } from 'react-native';

import {
  COLORS,
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
} from '../../../constants/theme';

import AppBadge from '../../common/AppBadge';

export default function WaitingForJob() {
  return (
    <View style={styles.container}>
      <View style={styles.messageRow}>
        <AppBadge label="Live" variant="success" />

        <Text style={styles.message}>
          Waiting for the next request. Keep the app open.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: SPACING.lg,
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.lg,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  message: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    marginTop: SPACING.xxs,
    lineHeight: 20,
  },
});