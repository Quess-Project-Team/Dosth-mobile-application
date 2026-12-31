import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import {
  COLORS,
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  SHADOWS,
} from '../../constants/theme';
import {
  createDialogHostId,
  getActiveDialogHostId,
  getCurrentDialog,
  registerDialogHost,
  resolveDialog,
  subscribeDialogs,
  type DialogType,
} from '../../utils/dialogStore';

import AppCard from './AppCard';
import AppButton from './AppButton';

const APPEARANCE: Record<
  DialogType,
  { icon: keyof typeof Ionicons.glyphMap; color: string; background: string }
> = {
  success: { icon: 'checkmark-circle-outline', color: COLORS.success, background: COLORS.successLight },
  error: { icon: 'close-circle-outline', color: COLORS.error, background: COLORS.errorLight },
  warning: { icon: 'alert-circle-outline', color: COLORS.warning, background: COLORS.warningLight },
  info: { icon: 'information-circle-outline', color: COLORS.primary, background: COLORS.primaryLight },
};

const CUSTOMER_ADDRESS_DIALOG_TITLES = new Set([
  'Location Services Disabled',
  'Location Permission Required',
  'Address Not Found',
  'Address Filled',
  'Unable to Fill Address',
  'Missing Fields',
  'Invalid City',
  'Invalid Postal Code',
  'Location Required',
  'Outside Service Area',
  'Address Error',
  'Delete Failed',
]);

/** Mount once in the root layout, and once as the last child of any Modal. */
export default function AppDialogHost({ isRoot = false }: { isRoot?: boolean }) {
  const [hostId] = useState(createDialogHostId);
  const dialog = useSyncExternalStore(subscribeDialogs, getCurrentDialog, getCurrentDialog);
  const activeHostId = useSyncExternalStore(
    subscribeDialogs,
    getActiveDialogHostId,
    getActiveDialogHostId
  );

  useEffect(() => {
    return registerDialogHost(isRoot, hostId).unregister;
  }, [isRoot, hostId]);

  if (!dialog || hostId !== activeHostId) return null;

  const appearance = APPEARANCE[dialog.type];
  const isCancelBookingDialog =
    dialog.title === 'Cancel booking?' && dialog.destructive;
  const isRatingSuccessDialog =
    dialog.type === 'success' &&
    dialog.title === 'Thank you!' &&
    dialog.message === 'Your rating has been submitted.';
  const isCustomerAddressDialog =
    !dialog.destructive && CUSTOMER_ADDRESS_DIALOG_TITLES.has(dialog.title);
  const iconBackground = isCancelBookingDialog
    ? '#FFF8DF'
    : isRatingSuccessDialog
      ? '#E6F4F1'
      : appearance.background;
  const iconColor = isRatingSuccessDialog ? '#0C7D68' : appearance.color;
  const buttonStyle = isCancelBookingDialog
    ? styles.cancelDialogButton
    : isRatingSuccessDialog || isCustomerAddressDialog
      ? styles.ratingSuccessButton
      : styles.button;
  // Android back button and web Escape: cancels a confirmation, closes a message.
  const dismiss = () => resolveDialog(dialog.id, false);

  return (
    <Modal visible transparent animationType="fade" onRequestClose={dismiss}>
      <View style={styles.overlay}>
        <View
          style={styles.dialog}
          accessibilityViewIsModal
          accessibilityRole="alert"
          accessibilityLiveRegion="assertive"
        >
          <AppCard
            padding={SPACING.lg}
            elevated
            style={
              isCancelBookingDialog ||
              isRatingSuccessDialog ||
              isCustomerAddressDialog
                ? { ...styles.card, ...styles.cancelDialogCard }
                : styles.card
            }
          >
            <View style={[styles.icon, { backgroundColor: iconBackground }]}>
              <Ionicons name={appearance.icon} size={28} color={iconColor} />
            </View>
            <Text style={styles.title} accessibilityRole="header">
              {dialog.title}
            </Text>
            <ScrollView style={styles.messageScroll}>
              <Text style={styles.message}>{dialog.message}</Text>
            </ScrollView>
            <View style={styles.actions}>
              {dialog.cancelLabel ? (
                <AppButton
                  title={dialog.cancelLabel}
                  variant="outline"
                  onPress={dismiss}
                  style={buttonStyle}
                />
              ) : null}
              <AppButton
                title={dialog.confirmLabel}
                onPress={() => resolveDialog(dialog.id, true)}
                style={
                  dialog.destructive
                    ? { ...buttonStyle, backgroundColor: '#C62828' }
                    : buttonStyle
                }
              />
            </View>
          </AppCard>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  dialog: {
    width: '100%',
    maxWidth: 400,
    maxHeight: '100%',
  },
  card: {
    ...SHADOWS.medium,
  },
  cancelDialogCard: {
    borderRadius: 20,
  },
  icon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    color: COLORS.text,
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  messageScroll: {
    maxHeight: 240,
    flexGrow: 0,
  },
  message: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    lineHeight: 20,
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginTop: SPACING.lg,
  },
  button: {
    flexGrow: 1,
    flexBasis: 120,
  },
  cancelDialogButton: {
    flex: 1,
    flexBasis: 120,
  },
  ratingSuccessButton: {
    flex: 1,
    backgroundColor: '#FFC619',
    borderRadius: 12,
  },
});
