import { StyleSheet, Text, View } from 'react-native';

import {
  COLORS,
  SPACING,
  FONT_SIZE,
  BORDER_RADIUS,
} from '../../constants/theme';

interface HelperHeaderProps {
  name?: string;
}

export default function HelperHeader({ name }: HelperHeaderProps) {
  const displayName = name || 'Helper';

  return (
    <View style={styles.header}>
      <View style={styles.headerContent}>
        <Text style={styles.greeting}>Welcome back,</Text>

        <Text style={styles.name}>
          {displayName} 👋
        </Text>

        <Text style={styles.subtitle}>
          Here's your activity overview.
        </Text>
      </View>

      <View style={styles.avatar}>
        <Text style={styles.avatarText}>
          {displayName.charAt(0).toUpperCase()}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },

  headerContent: {
    flex: 1,
  },

  greeting: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
  },

  name: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: SPACING.xs,
  },

  subtitle: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },

  avatar: {
    width: 52,
    height: 52,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: SPACING.md,
  },

  avatarText: {
    color: COLORS.white,
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
  },
});