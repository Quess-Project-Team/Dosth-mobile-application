import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type {
  BookingNumericConstraint,
} from '../../../types/dynamicBooking';

import {
  changeNumericValue,
  isValidNumericConstraint,
  isValidNumericValue,
} from '../../../utils/dynamicBookingConstraints';

interface BookingNumericSelectorProps {
  label: string;
  description?: string;
  value: number;
  constraint: BookingNumericConstraint;
  onChange: (value: number) => void;
  disabled?: boolean;
  error?: string;
}

export default function BookingNumericSelector({
  label,
  description,
  value,
  constraint,
  onChange,
  disabled = false,
  error,
}: BookingNumericSelectorProps) {
  if (!isValidNumericConstraint(constraint)) {
    return (
      <View style={styles.container}>
        <Text style={styles.label}>{label}</Text>

        <Text style={styles.error}>
          This service configuration is unavailable.
        </Text>
      </View>
    );
  }

  const currentValue = isValidNumericValue(
    value,
    constraint
  )
    ? value
    : constraint.defaultValue;

  const previousValue = changeNumericValue(
    currentValue,
    -1,
    constraint
  );

  const nextValue = changeNumericValue(
    currentValue,
    1,
    constraint
  );

  const decrementDisabled =
    disabled ||
    previousValue === null ||
    previousValue === currentValue;

  const incrementDisabled =
    disabled ||
    nextValue === null ||
    nextValue === currentValue;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      {description ? (
        <Text style={styles.description}>
          {description}
        </Text>
      ) : null}

      <View style={styles.controlRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Decrease ${label}`}
          accessibilityState={{
            disabled: decrementDisabled,
          }}
          disabled={decrementDisabled}
          onPress={() => {
            if (
              !decrementDisabled &&
              previousValue !== null
            ) {
              onChange(previousValue);
            }
          }}
          style={({ pressed }) => [
            styles.button,
            decrementDisabled && styles.disabledButton,
            pressed && styles.pressedButton,
          ]}
        >
          <Text style={styles.buttonText}>−</Text>
        </Pressable>

        <View style={styles.valueContainer}>
          <Text
            style={styles.value}
            accessibilityLiveRegion="polite"
            accessibilityLabel={
              `${label}: ${currentValue} ${constraint.unitLabel}`
            }
          >
            {currentValue}
          </Text>

          <Text style={styles.unit}>
            {constraint.unitLabel}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Increase ${label}`}
          accessibilityState={{
            disabled: incrementDisabled,
          }}
          disabled={incrementDisabled}
          onPress={() => {
            if (
              !incrementDisabled &&
              nextValue !== null
            ) {
              onChange(nextValue);
            }
          }}
          style={({ pressed }) => [
            styles.button,
            incrementDisabled && styles.disabledButton,
            pressed && styles.pressedButton,
          ]}
        >
          <Text style={styles.buttonText}>+</Text>
        </Pressable>
      </View>

      <Text style={styles.range}>
        Minimum: {constraint.minimum}
        {' · '}
        Maximum: {constraint.maximum}
        {' '}
        {constraint.unitLabel}
      </Text>

      {error ? (
        <Text
          style={styles.error}
          accessibilityLiveRegion="polite"
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E4EC',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },

  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#151629',
  },

  description: {
    fontSize: 12,
    lineHeight: 18,
    color: '#6B6478',
    marginTop: 4,
  },

  controlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    marginVertical: 16,
  },

  button: {
    width: 48,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E4EC',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  buttonText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#151629',
  },

  disabledButton: {
    opacity: 0.35,
  },

  pressedButton: {
    backgroundColor: '#E7DDF8',
  },

  valueContainer: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
  },

  value: {
    fontSize: 24,
    fontWeight: '700',
    color: '#151629',
    textAlign: 'center',
  },

  unit: {
    fontSize: 12,
    color: '#6B6478',
    textAlign: 'center',
    marginTop: 2,
  },

  range: {
    fontSize: 11,
    lineHeight: 16,
    color: '#6B6478',
    textAlign: 'center',
  },

  error: {
    fontSize: 12,
    lineHeight: 17,
    color: '#B42318',
    marginTop: 8,
  },
});