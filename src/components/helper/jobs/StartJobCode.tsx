import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import {
  COLORS,
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
} from '../../../constants/theme';

interface StartJobCodeProps {
  onBack: () => void;
  onStartJob: () => void;
}

const MOCK_START_OTP = '4826';
const MAX_ATTEMPTS = 4;

export default function StartJobCode({
  onBack,
  onStartJob,
}: StartJobCodeProps) {
  const { height, width } = useWindowDimensions();

  const [otp, setOtp] = useState('');
  const [attemptsLeft, setAttemptsLeft] = useState(MAX_ATTEMPTS);
  const [error, setError] = useState('');

  const compact = height < 750;
  const keyHeight = Math.min(59, Math.max(46, height * 0.075));

  const handleNumberPress = (number: string) => {
    if (otp.length >= 4 || attemptsLeft <= 0) return;

    setError('');
    setOtp((previous) => previous + number);
  };

  const handleClear = () => {
    if (attemptsLeft <= 0) return;

    setOtp('');
    setError('');
  };

  const handleBackspace = () => {
    if (attemptsLeft <= 0) return;

    setOtp((previous) => previous.slice(0, -1));
    setError('');
  };

  const handleStartJob = () => {
    if (otp.length !== 4 || attemptsLeft <= 0) return;

    if (otp === MOCK_START_OTP) {
      onStartJob();
      return;
    }

    const remaining = attemptsLeft - 1;

    setAttemptsLeft(remaining);
    setOtp('');

    setError(
      remaining > 0
        ? 'Incorrect code. Please try again.'
        : 'All attempts used. Please contact support.',
    );
  };

  const renderNumber = (number: string) => (
    <Pressable
      key={number}
      style={[styles.key, { height: keyHeight }]}
      onPress={() => handleNumberPress(number)}
      disabled={otp.length >= 4 || attemptsLeft <= 0}
      accessibilityRole="button"
      accessibilityLabel={`Enter ${number}`}
    >
      <Text style={styles.keyText}>{number}</Text>
    </Pressable>
  );

  const canStartJob = otp.length === 4 && attemptsLeft > 0;

  return (
    <View style={styles.screen}>
      {/* Back button */}
      <Pressable
        style={[
          styles.backButton,
          { marginBottom: compact ? 18 : 28 },
        ]}
        onPress={onBack}
        accessibilityRole="button"
      >
        <Ionicons
          name="chevron-back"
          size={28}
          color={COLORS.text}
        />
      </Pressable>

      {/* Instructions */}
      <View style={styles.headingSection}>
        <Text style={styles.heading}>
          Ask Asha for{' \n'}the start code
        </Text>

        <Text style={styles.subtitle}>
          Timing and billing begin only when the correct
          code is entered.
        </Text>
      </View>

      {/* OTP boxes */}
      <View style={styles.otpContainer}>
        {[0, 1, 2, 3].map((index) => {
          const isActive = otp.length === index && attemptsLeft > 0;

          return (
            <View
              key={index}
              style={[
                styles.otpBox,
                { height: compact ? 62 : 74 },
                isActive && styles.otpBoxActive,
                error !== '' && styles.otpBoxError,
              ]}
            >
              <Text style={styles.otpDigit}>
                {otp[index] || ''}
              </Text>
            </View>
          );
        })}
      </View>

      {/* Attempts remaining */}
      <View style={styles.attemptBadge}>
        <Text style={styles.attemptText}>
          {attemptsLeft} attempts left
        </Text>
      </View>

      {error !== '' && (
        <Text style={styles.errorText}>{error}</Text>
      )}

      {/* Numeric keypad */}
      <View
        style={[
          styles.keypad,
          { marginTop: 'auto' },
        ]}
      >
        <View style={styles.keyRow}>
          {['1', '2', '3'].map(renderNumber)}
        </View>

        <View style={styles.keyRow}>
          {['4', '5', '6'].map(renderNumber)}
        </View>

        <View style={styles.keyRow}>
          {['7', '8', '9'].map(renderNumber)}
        </View>

        <View style={styles.keyRow}>
          <Pressable
            style={[styles.key, { height: keyHeight }]}
            onPress={handleClear}
            disabled={attemptsLeft <= 0}
            accessibilityRole="button"
          >
            <Text style={styles.keyActionText}>Clear</Text>
          </Pressable>

          {renderNumber('0')}

          <Pressable
            style={[styles.key, { height: keyHeight }]}
            onPress={handleBackspace}
            disabled={attemptsLeft <= 0}
            accessibilityRole="button"
            accessibilityLabel="Delete last digit"
          >
            <Ionicons
              name="backspace-outline"
              size={24}
              color={COLORS.text}
            />
          </Pressable>
        </View>
      </View>

      {/* Start job button - always below keypad */}
      <Pressable
        style={[
          styles.startButton,
          !canStartJob && styles.startButtonDisabled,
        ]}
        onPress={handleStartJob}
        disabled={!canStartJob}
        accessibilityRole="button"
      >
        <Text style={styles.startButtonText}>
          Start job
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F7F7F5',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
  },

  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },

  headingSection: {
    marginBottom: SPACING.lg,
  },

  heading: {
    fontSize: 29,
    lineHeight: 36,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },

  subtitle: {
    fontSize: FONT_SIZE.md,
    lineHeight: 24,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
  },

  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.md,
  },

  otpBox: {
    flex: 1,
    maxWidth: 68,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1.3,
    borderColor: '#D0D2CE',
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  otpBoxActive: {
    borderWidth: 2,
    borderColor: COLORS.primary,
  },

  otpBoxError: {
    borderColor: COLORS.error,
  },

  otpDigit: {
    fontSize: 30,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },

  attemptBadge: {
    alignSelf: 'center',
    backgroundColor: '#FFF1C7',
    borderRadius: BORDER_RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginTop: SPACING.md,
  },

  attemptText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    color: '#A64B00',
  },

  errorText: {
    textAlign: 'center',
    color: COLORS.error,
    fontSize: FONT_SIZE.xs,
    marginTop: SPACING.sm,
  },

  keypad: {
    gap: SPACING.sm,
  },

  keyRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },

  key: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: '#DADCD8',
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },

  keyText: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },

  keyActionText: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.text,
  },

  startButton: {
    height: 54,
    flexShrink: 0,
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.md,
  },

  startButtonDisabled: {
    opacity: 0.55,
  },

  startButtonText: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.surface,
  },
});