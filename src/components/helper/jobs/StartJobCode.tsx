import { useEffect, useRef, useState } from 'react';
import { Platform,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { HELPER_COLORS as COLORS } from '../../../constants/helperTheme';
import {
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
  SHADOWS,
} from '../../../constants/theme';
import JobProgress from './JobProgress';

interface StartJobCodeProps {
  onBack: () => void;
  onStartJob: () => void;
  onVerifyCode?: (code: string) => Promise<void>;
  codeLength?: number;
}

const MAX_ATTEMPTS = 5;

export default function StartJobCode({
  onBack,
  onStartJob,
  onVerifyCode,
  codeLength = 6,
}: StartJobCodeProps) {
  const { height } = useWindowDimensions();

  const [otp, setOtp] = useState('');
  const [attemptsLeft, setAttemptsLeft] = useState(MAX_ATTEMPTS);
  const [error, setError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const compact = height < 750;
  const keyHeight = Math.min(59, Math.max(46, height * 0.075));

  // Animations
  const screenOpacity = useRef(new Animated.Value(0)).current;
  const contentTranslate = useRef(new Animated.Value(24)).current;
  const otpScale = useRef(new Animated.Value(0.92)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;
  const errorAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(screenOpacity, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }),
      Animated.timing(contentTranslate, {
        toValue: 0,
        duration: 450,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(otpScale, {
        toValue: 1,
        friction: 7,
        tension: 65,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleNumberPress = (number: string) => {
    if (otp.length >= codeLength || attemptsLeft <= 0 || isVerifying) return;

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

  const triggerErrorAnimation = () => {
    errorAnim.setValue(0);

    Animated.sequence([
      Animated.timing(errorAnim, {
        toValue: 1,
        duration: 70,
        useNativeDriver: true,
      }),
      Animated.timing(errorAnim, {
        toValue: -1,
        duration: 70,
        useNativeDriver: true,
      }),
      Animated.timing(errorAnim, {
        toValue: 1,
        duration: 70,
        useNativeDriver: true,
      }),
      Animated.timing(errorAnim, {
        toValue: 0,
        duration: 70,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleStartJob = async () => {
    if (otp.length !== codeLength || attemptsLeft <= 0 || isVerifying) return;

    if (onVerifyCode) {
      setIsVerifying(true);
      try {
        await onVerifyCode(otp);
        onStartJob();
      } catch (err) {
        const remaining = attemptsLeft - 1;
        setAttemptsLeft(remaining);
        setOtp('');
        setError(
          err instanceof Error ? err.message : 'Incorrect code. Please try again.'
        );
        triggerErrorAnimation();
      } finally {
        setIsVerifying(false);
      }
      return;
    }

    setError('Job verification service is unavailable.');
    triggerErrorAnimation();
  };

  const renderNumber = (number: string) => (
    <Pressable
      key={number}
      style={({ pressed }) => [
        styles.key,
        { height: keyHeight },
        pressed && styles.keyPressed,
        (otp.length >= codeLength || attemptsLeft <= 0 || isVerifying) && styles.keyDisabled,
      ]}
      onPress={() => handleNumberPress(number)}
      disabled={otp.length >= codeLength || attemptsLeft <= 0 || isVerifying}
      accessibilityRole="button"
      accessibilityLabel={`Enter ${number}`}
    >
      <Text style={styles.keyText}>{number}</Text>
    </Pressable>
  );

  const canStartJob = otp.length === codeLength && attemptsLeft > 0 && !isVerifying;

  return (
    <Animated.View needsOffscreenAlphaCompositing
      style={[
        styles.screen,
        {
          opacity: screenOpacity,
          transform: [{ translateY: contentTranslate }],
        },
      ]}
    >
      {/* Back button */}
      <Pressable
        style={[
          styles.backButton,
          { marginBottom: compact ? 18 : 28 },
        ]}
        onPress={onBack}
        accessibilityRole="button"
      >
        <View style={styles.backIconContainer}>
          <Ionicons
            name="chevron-back"
            size={22}
            color={COLORS.primary}
          />
        </View>
      </Pressable>

      <JobProgress step={3} label="Start code" />

      {/* Heading */}
      <View style={styles.headingSection}>
        <View style={styles.headingAccent}>
          <View style={styles.headingAccentInner} />
        </View>

        <Text style={styles.heading}>
          Ask customer for{' \n'}the start code
        </Text>

        <Text style={styles.subtitle}>
          Timing and billing begin only when the correct code is entered.
        </Text>
      </View>

      {/* OTP boxes */}
      <Animated.View
        style={[
          styles.otpContainer,
          {
            transform: [{ scale: otpScale }],
          },
        ]}
      >
        {Array.from({ length: codeLength }, (_, idx) => idx).map((index) => {
          const isActive = otp.length === index && attemptsLeft > 0;
          const isFilled = otp.length > index;

          return (
            <View
              key={index}
              style={[
                styles.otpBox,
                { height: compact ? 62 : 74 },
                isActive && styles.otpBoxActive,
                isFilled && styles.otpBoxFilled,
                error !== '' && styles.otpBoxError,
              ]}
            >
              {isFilled ? (
                <Animated.Text style={styles.otpDigit}>
                  {otp[index]}
                </Animated.Text>
              ) : (
                <View
                  style={[
                    styles.otpPlaceholder,
                    isActive && styles.otpPlaceholderActive,
                  ]}
                />
              )}
            </View>
          );
        })}
      </Animated.View>

      {/* Attempts remaining */}
      <View
        style={[
          styles.attemptBadge,
          attemptsLeft <= 1 && styles.attemptBadgeWarning,
        ]}
      >
        <Ionicons
          name="shield-checkmark-outline"
          size={14}
          color={attemptsLeft <= 1 ? COLORS.error : COLORS.primary}
        />
        <Text
          style={[
            styles.attemptText,
            attemptsLeft <= 1 && styles.attemptTextWarning,
          ]}
        >
          {attemptsLeft} attempts left
        </Text>
      </View>

      {/* Error feedback */}
      {error !== '' && (
        <Animated.View
          style={[
            styles.errorContainer,
            {
              opacity: errorAnim.interpolate({
                inputRange: [-1, 0, 1],
                outputRange: [0.65, 1, 0.65],
              }),
              transform: [
                {
                  translateX: errorAnim.interpolate({
                    inputRange: [-1, 0, 1],
                    outputRange: [-8, 0, 8],
                  }),
                },
              ],
            },
          ]}
        >
          <Ionicons
            name="alert-circle"
            size={16}
            color={COLORS.error}
          />
          <Text style={styles.errorText}>{error}</Text>
        </Animated.View>
      )}

      {/* Keypad */}
      <View style={styles.keypad}>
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
          {/* Clear */}
          <Pressable
            style={({ pressed }) => [
              styles.key,
              styles.utilityKey,
              { height: keyHeight },
              pressed && styles.keyPressed,
              attemptsLeft <= 0 && styles.keyDisabled,
            ]}
            onPress={handleClear}
            disabled={attemptsLeft <= 0}
            accessibilityRole="button"
          >
            <Text style={styles.keyActionText}>Clear</Text>
          </Pressable>

          {renderNumber('0')}

          {/* Backspace */}
          <Pressable
            style={({ pressed }) => [
              styles.key,
              styles.utilityKey,
              { height: keyHeight },
              pressed && styles.keyPressed,
              attemptsLeft <= 0 && styles.keyDisabled,
            ]}
            onPress={handleBackspace}
            disabled={attemptsLeft <= 0}
            accessibilityRole="button"
            accessibilityLabel="Delete last digit"
          >
            <Ionicons
              name="backspace-outline"
              size={23}
              color={COLORS.primary}
            />
          </Pressable>
        </View>
      </View>

      {/* Start job */}
      <Animated.View
        style={{
          transform: [{ scale: buttonScale }],
        }}
      >
        <Pressable
          style={({ pressed }) => [
            styles.startButton,
            !canStartJob && styles.startButtonDisabled,
            pressed && canStartJob && styles.startButtonPressed,
          ]}
          onPress={handleStartJob}
          disabled={!canStartJob}
          accessibilityRole="button"
        >
          <Text style={styles.startButtonText}>Start job</Text>

          <View style={styles.startButtonIcon}>
            <Ionicons
              name="arrow-forward"
              size={19}
              color={COLORS.surface}
            />
          </View>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
  },

  backButton: {
    width: 42,
    height: 42,
    justifyContent: 'center',
  },

  backIconContainer: {
    width: 38,
    height: 38,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headingSection: {
    marginBottom: SPACING.lg,
  },

  headingAccent: {
    width: 34,
    height: 5,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.primaryMuted,
    marginBottom: SPACING.md,
  },

  headingAccentInner: {
    width: 20,
    height: 5,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.accent,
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
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  otpBoxActive: {
    borderWidth: 2,
    borderColor: COLORS.accent,
    backgroundColor: COLORS.primaryLight,
  },

  otpBoxFilled: {
    borderColor: COLORS.primaryMuted,
    backgroundColor: COLORS.surface,
  },

  otpBoxError: {
    borderColor: COLORS.error,
    backgroundColor: COLORS.errorLight,
  },

  otpDigit: {
    // Monospace: the zero is slashed on iOS and most computers.
    fontFamily: Platform.select({ ios: 'Menlo', web: 'Menlo, Consolas, monospace', default: 'monospace' }),
    fontSize: 29,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
  },

  otpPlaceholder: {
    width: 8,
    height: 8,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.border,
  },

  otpPlaceholderActive: {
    width: 10,
    height: 10,
    backgroundColor: COLORS.accent,
  },

  attemptBadge: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primaryLight,
    borderRadius: BORDER_RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginTop: SPACING.md,
  },

  attemptBadgeWarning: {
    backgroundColor: COLORS.errorLight,
  },

  attemptText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.primary,
  },

  attemptTextWarning: {
    color: COLORS.error,
  },

  errorContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: SPACING.sm,
  },

  errorText: {
    textAlign: 'center',
    color: COLORS.error,
    fontSize: FONT_SIZE.xs,
  },

  keypad: {
    gap: SPACING.sm,
    marginTop: 'auto',
  },

  keyRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },

  key: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },

  keyPressed: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primaryMuted,
    transform: [{ scale: 0.96 }],
  },

  keyDisabled: {
    opacity: 0.45,
  },

  keyText: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },

  utilityKey: {
    backgroundColor: COLORS.surfaceSecondary,
    borderColor: COLORS.divider,
  },

  keyActionText: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.primary,
  },

  startButton: {
    height: 54,
    flexShrink: 0,
    backgroundColor: COLORS.accent,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    marginTop: SPACING.md,
    position: 'relative',
    ...SHADOWS.small,
  },

  startButtonDisabled: {
    opacity: 0.45,
    elevation: 0,
    shadowOpacity: 0,
  },

  startButtonPressed: {
    backgroundColor: '#E9B200',
  },

  startButtonText: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.onAccent,
  },

  startButtonIcon: {
    position: 'absolute',
    right: 16,
    width: 30,
    height: 30,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: 'rgba(23,21,43,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});