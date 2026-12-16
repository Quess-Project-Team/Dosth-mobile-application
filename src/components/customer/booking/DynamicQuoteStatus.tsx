import React, {
  useEffect,
  useState,
} from 'react';

import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type {
  DynamicQuoteState,
} from '../../../types/dynamicPricing';

import {
  isDynamicBookingQuote,
  getQuoteRemainingMilliseconds,
} from '../../../utils/dynamicQuoteValidation';

import {
  DynamicPriceBreakdown,
} from './DynamicPriceBreakdown';

interface DynamicQuoteStatusProps {
  state: DynamicQuoteState;
  onRefresh: () => void;
  disabled?: boolean;
}

interface RefreshButtonProps {
  label: string;
  onPress: () => void;
  disabled: boolean;
}

const formatRemainingTime = (
  milliseconds: number
): string => {
  const totalSeconds = Math.ceil(
    Math.max(0, milliseconds) / 1000
  );

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}:${String(seconds).padStart(2, '0')}`;
};

const RefreshButton = ({
  label,
  onPress,
  disabled,
}: RefreshButtonProps) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    accessibilityState={{ disabled }}
    disabled={disabled}
    onPress={onPress}
    style={({ pressed }) => [
      styles.refreshButton,
      pressed && styles.pressedButton,
      disabled && styles.disabledButton,
    ]}
  >
    <Text style={styles.refreshButtonText}>
      {label}
    </Text>
  </Pressable>
);

export const DynamicQuoteStatus = ({
  state,
  onRefresh,
  disabled = false,
}: DynamicQuoteStatusProps) => {
  const [now, setNow] = useState(
    () => Date.now()
  );

  const readyQuote =
    state.status === 'READY' &&
    isDynamicBookingQuote(state.quote)
      ? state.quote
      : null;

  const quoteId = readyQuote?.quoteId;
  const expiresAt = readyQuote?.expiresAt;

  useEffect(() => {
    if (!quoteId || !expiresAt) {
      return;
    }

    const expiration = Date.parse(expiresAt);

    if (!Number.isFinite(expiration)) {
      return;
    }

    const updateClock = () => {
      setNow(Date.now());
    };

    const initialTimer = setTimeout(
      updateClock,
      0
    );

    const interval = setInterval(() => {
      const currentTime = Date.now();

      setNow(currentTime);

      if (currentTime >= expiration) {
        clearInterval(interval);
      }
    }, 1000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [quoteId, expiresAt]);

  const remainingMilliseconds = readyQuote
    ? getQuoteRemainingMilliseconds(
        readyQuote,
        now
      )
    : 0;

  const expired =
    state.status === 'EXPIRED' ||
    (
      readyQuote !== null &&
      remainingMilliseconds <= 0
    );

  if (expired) {
    return (
      <View style={styles.warningCard}>
        <Text
          accessibilityRole="header"
          accessibilityLiveRegion="polite"
          style={styles.warningTitle}
        >
          Estimate expired
        </Text>

        <Text style={styles.warningDescription}>
          Your previous estimate is no longer valid.
          Please request a fresh estimate before
          confirming your booking.
        </Text>

        <RefreshButton
          label="Refresh estimate"
          onPress={onRefresh}
          disabled={disabled}
        />
      </View>
    );
  }

  if (state.status === 'IDLE') {
    return (
      <View style={styles.card}>
        <Text
          accessibilityRole="header"
          style={styles.heading}
        >
          Booking estimate
        </Text>

        <Text style={styles.description}>
          Complete your booking details to receive
          an estimate.
        </Text>
      </View>
    );
  }

  if (state.status === 'LOADING') {
    return (
      <View
        accessibilityState={{ busy: true }}
        style={styles.card}
      >
        <View style={styles.loadingRow}>
          <ActivityIndicator
            size="small"
            color="#392276"
          />

          <Text
            accessibilityLiveRegion="polite"
            style={styles.heading}
          >
            Calculating estimate...
          </Text>
        </View>

        <Text style={styles.description}>
          Please wait while we calculate your
          booking price.
        </Text>
      </View>
    );
  }

  if (
    state.status === 'UNAVAILABLE' ||
    state.status === 'ERROR'
  ) {
    return (
      <View style={styles.warningCard}>
        <Text
          accessibilityRole="header"
          accessibilityLiveRegion="polite"
          style={styles.warningTitle}
        >
          Estimate unavailable
        </Text>

        <Text style={styles.warningDescription}>
          {state.message.trim() ||
            'Unable to retrieve a booking estimate.'}
        </Text>

        <RefreshButton
          label="Try again"
          onPress={onRefresh}
          disabled={disabled}
        />
      </View>
    );
  }

  if (
    !readyQuote ||
    readyQuote.breakdown.currency !== 'INR'
  ) {
    return (
      <View style={styles.warningCard}>
        <Text
          accessibilityRole="header"
          style={styles.warningTitle}
        >
          Invalid booking estimate
        </Text>

        <Text style={styles.warningDescription}>
          Please request a new estimate to continue.
        </Text>

        <RefreshButton
          label="Refresh estimate"
          onPress={onRefresh}
          disabled={disabled}
        />
      </View>
    );
  }

  const expiresSoon =
    remainingMilliseconds <= 60000;

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.validityCard,
          expiresSoon && styles.expiringSoonCard,
        ]}
      >
        <Text
          style={[
            styles.validityTitle,
            expiresSoon && styles.warningTitle,
          ]}
        >
          {expiresSoon
            ? 'Estimate expiring soon'
            : 'Estimate available'}
        </Text>

        <View style={styles.timerRow}>
          <Text style={styles.description}>
            Valid for
          </Text>

          <Text
            accessibilityLabel={
              `Estimate valid for ${
                Math.ceil(
                  remainingMilliseconds / 1000
                )
              } seconds`
            }
            style={[
              styles.timerText,
              expiresSoon && styles.warningTitle,
            ]}
          >
            {formatRemainingTime(
              remainingMilliseconds
            )}
          </Text>
        </View>
      </View>

      <DynamicPriceBreakdown
        breakdown={readyQuote.breakdown}
      />

      <RefreshButton
        label="Refresh estimate"
        onPress={onRefresh}
        disabled={disabled}
      />
    </View>
  );
};

export default DynamicQuoteStatus;

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E5EF',
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },

  heading: {
    fontSize: 16,
    fontWeight: '700',
    color: '#201A2E',
    flexShrink: 1,
  },

  description: {
    fontSize: 13,
    lineHeight: 20,
    color: '#6B6577',
  },

  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  warningCard: {
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },

  warningTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#92400E',
  },

  warningDescription: {
    fontSize: 13,
    lineHeight: 20,
    color: '#92400E',
  },

  validityCard: {
    backgroundColor: '#ECF8F0',
    borderWidth: 1,
    borderColor: '#CDEBD8',
    borderRadius: 14,
    padding: 14,
    gap: 8,
  },

  expiringSoonCard: {
    backgroundColor: '#FFF7ED',
    borderColor: '#FED7AA',
  },

  validityTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#18794E',
  },

  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },

  timerText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#18794E',
    fontVariant: ['tabular-nums'],
  },

  refreshButton: {
    minHeight: 48,
    backgroundColor: '#392276',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },

  refreshButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },

  pressedButton: {
    opacity: 0.8,
  },

  disabledButton: {
    opacity: 0.45,
  },
});