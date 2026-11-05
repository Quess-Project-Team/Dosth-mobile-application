import { StyleSheet, Text, View } from 'react-native';

import {
  COLORS,
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
} from '../../../constants/theme';

import AppBadge from '../../common/AppBadge';

interface HelperHeaderProps {
  name?: string;
}

export default function HelperHeader({ name }: HelperHeaderProps) {
  const displayName = name?.trim() || 'Helper';

  return (
    <View style={styles.container}>
      <View style={styles.greetingContainer}>
        <Text style={styles.greeting}>Good afternoon</Text>

        <Text style={styles.name}>{displayName}</Text>
      </View>

      <AppBadge
        label="Verified"
        variant="success"
        style={styles.badge}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },

  greetingContainer: {
    flex: 1,
  },

  greeting: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
  },

  name: {
    color: COLORS.text,
    fontSize: FONT_SIZE.xxl,
    fontWeight: FONT_WEIGHT.bold,
    marginTop: SPACING.xxs,
  },

  badge: {
    marginLeft: SPACING.sm,
  },
});