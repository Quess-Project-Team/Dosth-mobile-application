import { StyleSheet, Text, View } from 'react-native';

import {
  COLORS,
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
} from '../../../constants/theme';

interface ServicesOfferedProps {
  services?: string[];
}

export default function ServicesOffered({
  services = ['Cleaning', 'Errands'],
}: ServicesOfferedProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.heading}>Services you offer</Text>

      <Text style={styles.services}>
        {services.join(' · ')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: SPACING.lg,
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.lg,
  },
  heading: {
    color: COLORS.text,
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.semibold,
    marginBottom: SPACING.xs,
  },
  services: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.md,
    lineHeight: 24,
  },
});