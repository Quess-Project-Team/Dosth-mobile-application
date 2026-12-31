import React, { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import {
  BORDER_RADIUS,
  COLORS,
  FONT_SIZE,
  FONT_WEIGHT,
  SPACING,
} from '../../constants/theme';
import { useAuth } from '../../context/authContext';
import {
  DISPUTE_CATEGORIES,
  DISPUTE_CATEGORY_LABELS,
  DISPUTE_DESCRIPTION_MAX_LENGTH,
  type CreateDisputeRequest,
  type DisputeCategory,
} from '../../types/dispute';
import { parseApiError } from '../../utils/apiError';
import { platformAlert } from '../../utils/platformAlert';
import AppButton from './AppButton';
import HelperButton from '../helper/HelperButton';
import { HELPER_COLORS } from '../../constants/helperTheme';

export interface ReportProblemModalProps {
  helperTheme?: boolean;
  visible: boolean;
  bookingId: number;
  onClose: () => void;
  onSubmit: (payload: CreateDisputeRequest) => Promise<void>;
  onSubmitted?: () => void;
}

const DUPLICATE_DISPUTE_MESSAGE =
  'You already reported this job. We are reviewing it.';

function resolveDisputeErrorMessage(error: unknown): {
  bannerError: string;
  fieldError?: string;
} {
  const parsed = parseApiError(error);

  if (parsed.status === 409 && parsed.code === 'DISPUTE_EXISTS') {
    return { bannerError: DUPLICATE_DISPUTE_MESSAGE };
  }

  if (parsed.code === 'VALIDATION_ERROR') {
    const fieldError =
      parsed.fieldErrors.description || parsed.fieldErrors.category;
    return {
      bannerError: fieldError || parsed.userMessage,
      fieldError: parsed.fieldErrors.description,
    };
  }

  if (parsed.code === 'DISPUTE_NOT_ELIGIBLE') {
    return {
      bannerError:
        parsed.userMessage ||
        'This job is not eligible for reporting right now.',
    };
  }

  if (parsed.code === 'BOOKING_CONFLICT') {
    return {
      bannerError:
        parsed.userMessage ||
        'This booking could not be updated due to a status conflict. Please refresh and try again.',
    };
  }

  if (parsed.status === 403 || parsed.isForbidden) {
    return {
      bannerError:
        parsed.userMessage ||
        'You are not authorized to report a problem for this booking.',
    };
  }

  if (parsed.code === 'BOOKING_NOT_FOUND' || parsed.status === 404) {
    return {
      bannerError: parsed.userMessage || 'Booking not found.',
    };
  }

  return { bannerError: parsed.userMessage };
}

export default function ReportProblemModal({
  helperTheme = false,
  visible,
  bookingId,
  onClose,
  onSubmit,
  onSubmitted,
}: ReportProblemModalProps) {
  const { user } = useAuth();
  const contextKey = `${user?.id ?? 'anon'}:${
    Number.isSafeInteger(bookingId) && bookingId > 0 ? bookingId : 'invalid'
  }`;

  const [prevContextKey, setPrevContextKey] = useState(contextKey);
  const [category, setCategory] = useState<DisputeCategory>('GENERAL');
  const [description, setDescription] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (prevContextKey !== contextKey) {
    setPrevContextKey(contextKey);
    setCategory('GENERAL');
    setDescription('');
    setErrorMessage('');
    setFieldError('');
    setIsSubmitting(false);
  }

  const isSubmittingRef = useRef(false);
  const mountedRef = useRef(true);
  const activeContextRef = useRef(contextKey);
  const requestIdRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    activeContextRef.current = contextKey;
    requestIdRef.current += 1;
    isSubmittingRef.current = false;
  }, [contextKey]);

  const resetForm = () => {
    setCategory('GENERAL');
    setDescription('');
    setErrorMessage('');
    setFieldError('');
    isSubmittingRef.current = false;
    setIsSubmitting(false);
  };

  const handleClose = () => {
    if (isSubmittingRef.current) {
      return;
    }
    resetForm();
    onClose();
  };

  const handleSubmit = async () => {
    if (isSubmittingRef.current) {
      return;
    }

    if (!Number.isSafeInteger(bookingId) || bookingId <= 0) {
      setErrorMessage('Invalid booking ID. Please refresh and try again.');
      return;
    }

    const trimmed = description.trim();
    if (!trimmed) {
      setFieldError('Please describe the problem.');
      setErrorMessage('');
      return;
    }

    if (trimmed.length > DISPUTE_DESCRIPTION_MAX_LENGTH) {
      setFieldError(
        `Description must be ${DISPUTE_DESCRIPTION_MAX_LENGTH} characters or fewer.`
      );
      setErrorMessage('');
      return;
    }

    const targetContext = contextKey;
    const currentRequestId = ++requestIdRef.current;
    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setErrorMessage('');
    setFieldError('');

    try {
      await onSubmit({
        category,
        description: trimmed,
      });

      if (
        !mountedRef.current ||
        activeContextRef.current !== targetContext ||
        requestIdRef.current !== currentRequestId
      ) {
        return;
      }

      try {
        onSubmitted?.();
      } catch {
        // Do not report a successful submission as failed if refresh throws.
      }
      resetForm();
      onClose();
      platformAlert.show(
        'Report Submitted',
        'Thank you. Our admin team will review your report.'
      );
    } catch (error) {
      if (
        !mountedRef.current ||
        activeContextRef.current !== targetContext ||
        requestIdRef.current !== currentRequestId
      ) {
        return;
      }

      const parsed = parseApiError(error);
      if (parsed.status === 409 && parsed.code === 'DISPUTE_EXISTS') {
        try {
          onSubmitted?.();
        } catch {
          // Ignore refresh errors on duplicate dispute notice.
        }
      }

      const resolved = resolveDisputeErrorMessage(error);
      setErrorMessage(resolved.bannerError);
      if (resolved.fieldError) {
        setFieldError(resolved.fieldError);
      }
    } finally {
      if (requestIdRef.current === currentRequestId) {
        isSubmittingRef.current = false;
        if (mountedRef.current) {
          setIsSubmitting(false);
        }
      }
    }
  };

  const Button = helperTheme ? HelperButton : AppButton;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>Report a Problem</Text>
            <Pressable
              onPress={handleClose}
              disabled={isSubmitting}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Close report modal"
            >
              <Ionicons
                name="close"
                size={24}
                color={isSubmitting ? COLORS.textSecondary : COLORS.text}
              />
            </Pressable>
          </View>

          <ScrollView
            style={styles.scrollArea}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={[styles.privacyBanner, helperTheme && helperStyles.tint]}>
              <Ionicons
                name="shield-checkmark-outline"
                size={18}
                color={helperTheme ? HELPER_COLORS.primary : '#151629'}
              />
              <Text style={[styles.privacyText, helperTheme && helperStyles.ink]}>
                Your report is private and visible only to the MyDosth admin
                team. Reporting will not pause or block the current job.
              </Text>
            </View>

            {errorMessage ? (
              <View style={styles.errorBanner}>
                <Ionicons
                  name="alert-circle-outline"
                  size={18}
                  color={COLORS.error}
                />
                <Text style={styles.errorBannerText}>{errorMessage}</Text>
              </View>
            ) : null}

            <Text style={styles.label}>Category</Text>
            <View style={styles.categoryGrid}>
              {DISPUTE_CATEGORIES.map((item) => {
                const selected = category === item;
                return (
                  <Pressable
                    key={item}
                    style={[
                      styles.categoryChip,
                      selected && styles.categoryChipSelected,
                      selected && helperTheme && helperStyles.chip,
                    ]}
                    onPress={() => setCategory(item)}
                    disabled={isSubmitting}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                  >
                    <Text
                      style={[
                        styles.categoryChipText,
                        selected && styles.categoryChipTextSelected,
                        selected && helperTheme && helperStyles.ink,
                      ]}
                    >
                      {DISPUTE_CATEGORY_LABELS[item]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.labelRow}>
              <Text style={styles.label}>Description *</Text>
              <Text style={styles.charCount}>
                {description.length} / {DISPUTE_DESCRIPTION_MAX_LENGTH}
              </Text>
            </View>

            <TextInput
              style={[
                styles.textArea,
                fieldError ? styles.textAreaError : undefined,
              ]}
              value={description}
              onChangeText={(text) => {
                setDescription(text);
                if (fieldError) {
                  setFieldError('');
                }
              }}
              placeholder="Describe what happened..."
              placeholderTextColor={COLORS.textSecondary}
              multiline
              maxLength={DISPUTE_DESCRIPTION_MAX_LENGTH}
              editable={!isSubmitting}
              textAlignVertical="top"
            />

            {fieldError ? (
              <Text style={styles.fieldErrorText}>{fieldError}</Text>
            ) : null}
          </ScrollView>

          <View style={styles.footer}>
            <View style={styles.footerButton}>
              <Button
                title="Cancel"
                variant="outline"
                onPress={handleClose}
                disabled={isSubmitting}
                fullWidth
                {...(!helperTheme
                  ? {
                      textColor: '#151629',
                      style: styles.customerCancelBtn,
                    }
                  : {})}
              />
            </View>
            <View style={styles.footerButton}>
              <Button
                title="Submit Report"
                variant="primary"
                {...(!helperTheme
                  ? {
                      textColor: '#151629',
                      style: styles.customerSubmitBtn,
                    }
                  : {})}
                onPress={() => void handleSubmit()}
                loading={isSubmitting}
                disabled={isSubmitting}
                fullWidth
              />
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.md,
  },
  card: {
    width: '100%',
    maxWidth: 500,
    maxHeight: '90%',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },
  scrollArea: {
    flexGrow: 0,
  },
  scrollContent: {
    paddingBottom: SPACING.sm,
  },
  privacyBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.xs,
    backgroundColor: '#FFF8DF',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.sm,
    marginBottom: SPACING.md,
  },
  privacyText: {
    flex: 1,
    fontSize: FONT_SIZE.xs,
    color: '#151629',
    lineHeight: 18,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.xs,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.sm,
    marginBottom: SPACING.md,
  },
  errorBannerText: {
    flex: 1,
    fontSize: FONT_SIZE.xs,
    color: '#C62828',
    lineHeight: 18,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  label: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: '#151629',
    marginBottom: SPACING.xs,
  },
  charCount: {
    fontSize: FONT_SIZE.xs,
    color: '#5F667A',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  categoryChip: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: '#E2E4EC',
    backgroundColor: '#FFFFFF',
  },
  categoryChipSelected: {
    borderColor: '#FFC619',
    backgroundColor: '#FFF2C2',
  },
  categoryChipText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.medium,
    color: '#5F667A',
  },
  categoryChipTextSelected: {
    color: '#151629',
    fontWeight: FONT_WEIGHT.semibold,
  },
  textArea: {
    minHeight: 110,
    borderWidth: 1,
    borderColor: '#E2E4EC',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.sm,
    fontSize: FONT_SIZE.sm,
    color: '#151629',
    backgroundColor: '#FFFFFF',
  },
  textAreaError: {
    borderColor: '#C62828',
  },
  fieldErrorText: {
    marginTop: SPACING.xs,
    fontSize: FONT_SIZE.xs,
    color: '#C62828',
  },
  footer: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  footerButton: {
    flex: 1,
  },
  customerCancelBtn: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E4EC',
    borderRadius: 12,
  },
  customerSubmitBtn: {
    backgroundColor: '#FFC619',
    borderRadius: 12,
  },
});

const helperStyles = StyleSheet.create({
  tint: { backgroundColor: HELPER_COLORS.primaryLight },
  chip: { backgroundColor: HELPER_COLORS.primaryLight, borderColor: HELPER_COLORS.accent },
  ink: { color: HELPER_COLORS.primary },
});
