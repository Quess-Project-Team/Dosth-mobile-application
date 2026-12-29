import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import AppButton from '../HelperButton';
import AppCard from '../HelperCard';
import { HELPER_COLORS as COLORS } from '../../../constants/helperTheme';
import { FONT_SIZE, FONT_WEIGHT, SPACING } from '../../../constants/theme';

export function Loading() {
  return <ActivityIndicator size="large" color={COLORS.primary} style={styles.loading} />;
}

export function Message({ text, onRetry }: { text: string; onRetry?: () => void }) {
  return (
    <AppCard>
      <Text style={styles.meta}>{text}</Text>
      {onRetry ? <AppButton title="Retry" variant="outline" size="small" onPress={onRetry} /> : null}
    </AppCard>
  );
}

export function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.meta}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

export const styles = StyleSheet.create({
  loading: { marginTop: SPACING.xl },
  list: { gap: SPACING.md },
  title: { color: COLORS.text, fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold },
  meta: { color: COLORS.textSecondary, fontSize: FONT_SIZE.sm, marginVertical: 2 },
  value: {
    flex: 1,
    textAlign: 'right',
    color: COLORS.text,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
  },
  error: { color: COLORS.error, fontSize: FONT_SIZE.sm, marginVertical: SPACING.xs },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: SPACING.md, paddingVertical: 3 },
  actions: { gap: SPACING.sm, marginTop: SPACING.sm },
});
