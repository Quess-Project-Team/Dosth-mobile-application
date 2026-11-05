import { StyleSheet, Text, View } from 'react-native';

import {
  COLORS,
  SPACING,
  FONT_SIZE,
  BORDER_RADIUS,
} from '../../../constants/theme';

export default function EarningsCard() {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>
        Earnings
      </Text>

      <View style={styles.card}>
        <View>
          <Text style={styles.label}>
            Earnings overview
          </Text>

          <Text style={styles.amount}>
            --
          </Text>

          <Text style={styles.description}>
            Backend earnings data will appear here.
          </Text>
        </View>

        <Text style={styles.arrow}>→</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: SPACING.xl,
  },

  sectionTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },

  card: {
    backgroundColor: COLORS.secondary,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  label: {
    color: '#CBD5E1',
    fontSize: FONT_SIZE.sm,
  },

  amount: {
    color: COLORS.white,
    fontSize: FONT_SIZE.xxl,
    fontWeight: '700',
    marginTop: SPACING.sm,
  },

  description: {
    color: '#CBD5E1',
    fontSize: FONT_SIZE.xs,
    marginTop: SPACING.xs,
  },

  arrow: {
    color: COLORS.white,
    fontSize: FONT_SIZE.xl,
  },
});