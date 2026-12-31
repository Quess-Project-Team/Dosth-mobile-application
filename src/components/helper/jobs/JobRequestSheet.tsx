import SlideButton from '../SlideButton';
import { StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { HELPER_COLORS as COLORS } from '../../../constants/helperTheme';
import {
  SPACING,
} from '../../../constants/theme';

import AppCard from '../HelperCard';
import AppButton from '../HelperButton';

import type { HelperJobOffer } from '../../../types/helper';
import { resolveHistoricalPricingAliases } from '../../../utils/historicalPricing';
import { formatScheduledAt } from '../../../utils/formatScheduledAt';

interface JobRequestSheetProps {
  countdownSeconds: number;
  offer?: HelperJobOffer | null;
  isSubmitting?: boolean;
  title?: string;
  /** Full length of the countdown bar, when shorter than the offer's own expiry. */
  totalSeconds?: number;
  onAccept: () => void;
  onReject: () => void;
}

export default function JobRequestSheet({
  countdownSeconds,
  offer,
  isSubmitting = false,
  title = 'New job',
  totalSeconds,
  onAccept,
  onReject,
}: JobRequestSheetProps) {
const historicalPricing = resolveHistoricalPricingAliases(
  offer?.dynamicPricing,
  offer?.dynamic_pricing
);

  const estimatedHours = Number(
    offer?.estimated_hours ?? NaN
  );

  const estimatedAmount = Number(
    offer?.estimate_amount ?? NaN
  );

  const hasValidDuration =
    Number.isFinite(estimatedHours) &&
    estimatedHours > 0;

  const hasValidEstimate =
    Number.isFinite(estimatedAmount) &&
    estimatedAmount >= 0;

  const isHourlyBooking =
    !!offer &&
    (
      historicalPricing.status === 'LEGACY' ||
      (
        historicalPricing.status === 'VALID' &&
        historicalPricing.pricingModel === 'HOURLY'
      )
    );

  const scheduledLabel = formatScheduledAt(offer?.scheduled_at);
  const taskSummary = (offer?.tasks ?? [])
    .map((task) => (task.quantity && task.quantity > 1 ? `${task.name} × ${task.quantity}` : task.name))
    .filter(Boolean)
    .join(', ');

  const pricingModelLabels = {
    HOURLY: 'Hourly pricing',
    FIXED: 'Fixed pricing',
    QUANTITY: 'Quantity pricing',
    PACKAGE: 'Package pricing',
  };

  const pricingHint =
    historicalPricing.status === 'VALID'
      ? pricingModelLabels[historicalPricing.pricingModel]
      : historicalPricing.status === 'INVALID'
        ? 'Pricing unavailable'
        : 'For this job';
  const rows = [
    ['Service', offer ? `${offer.category} · ${offer.booking_type}` : 'Service unavailable'],
    ['When', scheduledLabel ?? 'As soon as possible'],
    ['Duration', hasValidDuration ? `${estimatedHours} hours` : 'Unavailable'],
    ['Address', offer?.location_visibility === 'RESTRICTED_BEFORE_ASSIGNMENT' ? 'Shown after you accept' : 'Nearby customer'],
  ];

  return (
    <AppCard style={styles.sheet} padding={SPACING.lg}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <Text style={[styles.title, countdownSeconds <= 10 && { color: COLORS.error }]}>
          0:{String(countdownSeconds).padStart(2, '0')}
        </Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${Math.min(100, Math.max(0, (countdownSeconds / (totalSeconds || offer?.expires_in_seconds || 30)) * 100))}%` }]} />
      </View>

      <View style={styles.earning}>
        <Text style={styles.label}>{isHourlyBooking ? 'Estimated amount' : 'Job pricing'} · {pricingHint}</Text>
        <Text style={styles.amount}>
          {isHourlyBooking && hasValidEstimate ? `₹${estimatedAmount.toLocaleString('en-IN')}` : 'Pending'}
        </Text>
      </View>

      {rows.map(([label, value]) => (
        <View key={label} style={styles.row}>
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.value}>{value}</Text>
        </View>
      ))}
      {taskSummary ? <Text style={styles.tasks}>{taskSummary}</Text> : null}
      <Text style={styles.tasks}>Final earnings follow the applicable billing rules.</Text>

      <View style={styles.actions}>
        <SlideButton title="Slide to accept" onConfirm={onAccept} loading={isSubmitting} disabled={isSubmitting} />
        <AppButton title="Reject" variant="outline" onPress={onReject} disabled={isSubmitting} fullWidth />
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  header: { flexDirection: 'row', justifyContent: 'space-between' },
  title: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  track: { height: 4, borderRadius: 2, marginVertical: 12, backgroundColor: COLORS.border },
  fill: { height: 4, borderRadius: 2, backgroundColor: '#0F7A5F' },
  earning: { backgroundColor: '#FFF4D1', borderRadius: 14, padding: 16, marginBottom: 8 },
  amount: { fontSize: 30, fontWeight: '800', color: COLORS.text },
  label: { color: COLORS.textSecondary },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderColor: COLORS.border },
  value: { flex: 1, textAlign: 'right', fontWeight: '700', color: COLORS.text },
  tasks: { color: COLORS.textSecondary, marginTop: 8 },
  actions: { gap: 10, marginTop: 14 },
});
