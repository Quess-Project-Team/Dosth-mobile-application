import {
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';

import {
  COLORS,
  SPACING,
  FONT_SIZE,
  BORDER_RADIUS,
} from '../../constants/theme';

interface AvailabilityCardProps {
  isOnline: boolean;
  onToggle: (value: boolean) => void;
}

export default function AvailabilityCard({
  isOnline,
  onToggle,
}: AvailabilityCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.rowBetween}>
        <View style={styles.flex}>
          <Text style={styles.title}>
            Your availability
          </Text>

          <Text style={styles.description}>
            Manage your availability for new jobs.
          </Text>
        </View>

        <Switch
          value={isOnline}
          onValueChange={onToggle}
          trackColor={{
            false: COLORS.border,
            true: COLORS.success,
          }}
          thumbColor={COLORS.white}
        />
      </View>

      <View style={styles.availabilityRow}>
        <View
          style={[
            styles.statusDot,
            {
              backgroundColor: isOnline
                ? COLORS.success
                : COLORS.textSecondary,
            },
          ]}
        />

        <Text
          style={[
            styles.availabilityText,
            {
              color: isOnline
                ? COLORS.success
                : COLORS.textSecondary,
            },
          ]}
        >
          {isOnline ? 'You are online' : 'You are offline'}
        </Text>
      </View>

      <Text style={styles.note}>
        Demo interaction only. Actual availability will be
        synchronized with the backend.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
  },

  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },

  flex: {
    flex: 1,
  },

  title: {
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
    color: COLORS.text,
  },

  description: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    lineHeight: 20,
  },

  availabilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.lg,
    gap: SPACING.sm,
  },

  statusDot: {
    width: 9,
    height: 9,
    borderRadius: BORDER_RADIUS.full,
  },

  availabilityText: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
  },

  note: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
    lineHeight: 18,
  },
});