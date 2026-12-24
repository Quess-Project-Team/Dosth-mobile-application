import { StyleSheet, Text, View } from 'react-native';

import { HELPER_COLORS } from '../../../constants/helperTheme';
import { BORDER_RADIUS, FONT_SIZE, SPACING } from '../../../constants/theme';

const TOTAL_STEPS = 5;

interface JobProgressProps {
  step: number;
  label: string;
}

/** Five-segment job stage indicator: accepted, travel, start code, work, payment. */
export default function JobProgress({ step, label }: JobProgressProps) {
  const caption = `Step ${step} of ${TOTAL_STEPS}: ${label}`;
  return (
    <View style={styles.container} accessible accessibilityLabel={caption}>
      <View style={styles.row}>
        {Array.from({ length: TOTAL_STEPS }, (_, index) => (
          <View key={index} style={[styles.segment, index < step && styles.segmentDone]} />
        ))}
      </View>
      <Text style={styles.caption}>{caption}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: SPACING.md },
  row: { flexDirection: 'row', gap: SPACING.xs },
  segment: {
    flex: 1,
    height: 4,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: HELPER_COLORS.border,
  },
  segmentDone: { backgroundColor: HELPER_COLORS.progress },
  caption: {
    marginTop: SPACING.xs,
    color: HELPER_COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
  },
});
