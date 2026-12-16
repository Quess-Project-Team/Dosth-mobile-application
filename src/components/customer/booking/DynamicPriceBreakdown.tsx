import React from 'react';

import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  isDynamicPriceBreakdown,
} from '../../../utils/dynamicQuoteValidation';

interface DynamicPriceBreakdownProps {
  breakdown: unknown;
}

interface PriceRowProps {
  label: string;
  amountMinor: number;
  description?: string | null;
  discount?: boolean;
  total?: boolean;
}

const formatMoney = (
  amountMinor: number
): string => {
  const digits = String(amountMinor).padStart(3, '0');

  const whole = Number(digits.slice(0, -2));
  const fraction = digits.slice(-2);

  return `₹${whole.toLocaleString('en-IN')}.${fraction}`;
};

const PriceRow = ({
  label,
  amountMinor,
  description,
  discount = false,
  total = false,
}: PriceRowProps) => {
  const formattedAmount =
    `${discount && amountMinor > 0 ? '−' : ''}${formatMoney(amountMinor)}`;

  return (
    <View style={styles.priceRow}>
      <View style={styles.labelContainer}>
        <Text
          style={[
            styles.priceLabel,
            discount && styles.discountText,
            total && styles.totalLabel,
          ]}
        >
          {label}
        </Text>

        {!!description?.trim() && (
          <Text style={styles.description}>
            {description}
          </Text>
        )}
      </View>

      <Text
        style={[
          styles.priceAmount,
          discount && styles.discountText,
          total && styles.totalAmount,
        ]}
      >
        {formattedAmount}
      </Text>
    </View>
  );
};

export const DynamicPriceBreakdown = ({
  breakdown,
}: DynamicPriceBreakdownProps) => {
  if (
    !isDynamicPriceBreakdown(breakdown) ||
    breakdown.currency !== 'INR'
  ) {
    return (
      <View style={styles.card}>
        <Text
          accessibilityRole="header"
          style={styles.heading}
        >
          Price breakdown
        </Text>

        <View style={styles.unavailableContainer}>
          <Text
            accessibilityLiveRegion="polite"
            style={styles.unavailableTitle}
          >
            Price unavailable
          </Text>

          <Text style={styles.unavailableDescription}>
            A valid booking estimate is currently
            unavailable. Please request a new estimate.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Text
        accessibilityRole="header"
        style={styles.heading}
      >
        Price breakdown
      </Text>

      <Text style={styles.subtitle}>
        Booking estimate
      </Text>

      <View style={styles.lineItems}>
        {breakdown.lineItems.map(item => (
          <PriceRow
            key={item.id}
            label={item.label}
            amountMinor={item.amountMinor}
            description={item.description}
            discount={item.type === 'DISCOUNT'}
          />
        ))}
      </View>

      <View style={styles.divider} />

      <View style={styles.summary}>
        <PriceRow
          label="Subtotal"
          amountMinor={breakdown.subtotalMinor}
        />

        <PriceRow
          label="Total fees"
          amountMinor={breakdown.feeMinor}
        />

        <PriceRow
          label="Total taxes"
          amountMinor={breakdown.taxMinor}
        />

        {breakdown.discountMinor > 0 && (
          <PriceRow
            label="Total discount"
            amountMinor={breakdown.discountMinor}
            discount
          />
        )}
      </View>

      <View style={styles.divider} />

      <View accessibilityLiveRegion="polite">
        <PriceRow
          label="Total payable"
          amountMinor={breakdown.totalMinor}
          total
        />
      </View>

      {breakdown.discountMinor > 0 && (
        <View style={styles.savingsContainer}>
          <Text style={styles.savingsText}>
            You save {formatMoney(
              breakdown.discountMinor
            )}
          </Text>
        </View>
      )}

      <Text style={styles.footer}>
        Prices are provided by the booking server.
      </Text>
    </View>
  );
};

export default DynamicPriceBreakdown;

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E5EF',
    borderRadius: 18,
    padding: 16,
    gap: 12,
  },

  heading: {
    fontSize: 18,
    fontWeight: '700',
    color: '#201A2E',
  },

  subtitle: {
    fontSize: 13,
    color: '#6B6577',
    marginTop: -6,
  },

  lineItems: {
    gap: 12,
    marginTop: 4,
  },

  priceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },

  labelContainer: {
    flex: 1,
    minWidth: 100,
    gap: 4,
  },

  priceLabel: {
    fontSize: 14,
    lineHeight: 21,
    color: '#5F596C',
  },

  description: {
    fontSize: 12,
    lineHeight: 18,
    color: '#746E80',
  },

  priceAmount: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '600',
    color: '#201A2E',
    textAlign: 'right',
    flexShrink: 1,
    fontVariant: ['tabular-nums'],
  },

  discountText: {
    color: '#18794E',
  },

  divider: {
    height: 1,
    backgroundColor: '#ECE9F1',
    marginVertical: 2,
  },

  summary: {
    gap: 8,
  },

  totalLabel: {
    fontSize: 16,
    lineHeight: 28,
    fontWeight: '700',
    color: '#201A2E',
  },

  totalAmount: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '800',
    color: '#392276',
  },

  savingsContainer: {
    backgroundColor: '#ECF8F0',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },

  savingsText: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '600',
    color: '#18794E',
  },

  footer: {
    fontSize: 12,
    lineHeight: 18,
    color: '#746E80',
  },

  unavailableContainer: {
    backgroundColor: '#FFF7ED',
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },

  unavailableTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#92400E',
  },

  unavailableDescription: {
    fontSize: 13,
    lineHeight: 20,
    color: '#92400E',
  },
});