import { useState } from 'react';
import {
  Alert,
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import {
  COLORS,
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
} from '../../../constants/theme';

interface JobNavigationSheetProps {
  onArrived: () => void;
  onCancel: () => void;
}

const JOB_DETAILS = {
  customerName: 'Asha',
  distance: '1.4 km',
  duration: '7 min',
  address: '12 Sample Street, Floor 2',
  area: 'Indiranagar · Cleaning · 2 hours estimated',
  phone: '+919876543210',
};

export default function JobNavigationSheet({
  onArrived,
  onCancel,
}: JobNavigationSheetProps) {
  const { height } = useWindowDimensions();

  const [cancelModalVisible, setCancelModalVisible] = useState(false);

  const handleCall = async () => {
    const phoneUrl = `tel:${JOB_DETAILS.phone}`;

    try {
      const supported = await Linking.canOpenURL(phoneUrl);

      if (supported) {
        await Linking.openURL(phoneUrl);
      } else {
        Alert.alert('Unable to call', 'Calling is not supported on this device.');
      }
    } catch {
      Alert.alert('Unable to call', 'Please try again.');
    }
  };

  const handleOpenMaps = async () => {
    const destination = encodeURIComponent(JOB_DETAILS.address);
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${destination}`;

    try {
      await Linking.openURL(mapsUrl);
    } catch {
      Alert.alert('Unable to open maps', 'Please try again.');
    }
  };

  const handleCancel = () => {
    setCancelModalVisible(true);
  };

  const confirmCancel = () => {
    setCancelModalVisible(false);
    onCancel();
  };

  return (
    <>
      <View style={[styles.sheet, { height: height * 0.63 }]}>
        {/* Drag handle */}
        <View style={styles.handle} />

        {/* Heading and distance */}
        <View style={styles.headingRow}>
          <Text style={styles.heading}>
            Head to {JOB_DETAILS.customerName}
          </Text>

          <View style={styles.distanceBadge}>
            <Text style={styles.distanceText}>
              {JOB_DETAILS.distance} · {JOB_DETAILS.duration}
            </Text>
          </View>
        </View>

        {/* Route progress */}
        <View style={styles.progressRow}>
          <View style={styles.progressActive} />
          <View style={styles.progressActive} />
          <View style={styles.progressInactive} />
          <View style={styles.progressInactive} />
        </View>

        {/* Customer address */}
        <View style={styles.addressCard}>
          <Text style={styles.addressLabel}>Address</Text>

          <Text style={styles.address}>
            {JOB_DETAILS.address}
          </Text>

          <Text style={styles.addressArea}>
            {JOB_DETAILS.area}
          </Text>
        </View>

        {/* Customer actions */}
        <View style={styles.actionsRow}>
          <Pressable
            style={styles.secondaryButton}
            onPress={handleCall}
            accessibilityRole="button"
          >
            <Text style={styles.secondaryButtonText}>
              Call Asha
            </Text>
          </Pressable>

          <Pressable
            style={styles.secondaryButton}
            onPress={handleOpenMaps}
            accessibilityRole="button"
          >
            <Text style={styles.secondaryButtonText}>
              Open in Maps
            </Text>
          </Pressable>
        </View>

        {/* Push primary action towards the bottom */}
        <View style={styles.spacer} />

        {/* Arrival action */}
        <Pressable
          style={styles.arrivedButton}
          onPress={onArrived}
          accessibilityRole="button"
        >
          <Text style={styles.arrivedButtonText}>
            I have arrived
          </Text>
        </Pressable>

        {/* Cancellation */}
        <View style={styles.cancelRow}>
          <Text style={styles.cancelLabel}>
            Need to cancel?
          </Text>

          <Pressable
            onPress={handleCancel}
            accessibilityRole="button"
          >
            <Text style={styles.cancelButtonText}>
              Cancel this job
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Cross-platform cancellation confirmation */}
      <Modal
        visible={cancelModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCancelModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              Cancel this job?
            </Text>

            <Text style={styles.modalDescription}>
              Are you sure you want to cancel this accepted job?
            </Text>

            <View style={styles.modalActions}>
              <Pressable
                style={styles.keepButton}
                onPress={() => setCancelModalVisible(false)}
                accessibilityRole="button"
              >
                <Text style={styles.keepButtonText}>
                  Keep job
                </Text>
              </Pressable>

              <Pressable
                style={styles.confirmCancelButton}
                onPress={confirmCancel}
                accessibilityRole="button"
              >
                <Text style={styles.confirmCancelText}>
                  Cancel job
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  sheet: {
    width: '100%',
    backgroundColor: '#F7F7F5',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xl,
    elevation: 15,
  },

  handle: {
    width: 40,
    height: 4,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: '#D8D8D5',
    alignSelf: 'center',
    marginBottom: SPACING.lg,
  },

  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },

  heading: {
    flex: 1,
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },

  distanceBadge: {
    backgroundColor: '#DFF0ED',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
  },

  distanceText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.primaryDark,
  },

  progressRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
    marginTop: SPACING.lg,
    marginBottom: SPACING.lg,
  },

  progressActive: {
    flex: 1,
    height: 6,
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.full,
  },

  progressInactive: {
    flex: 1,
    height: 6,
    backgroundColor: '#E2E3DF',
    borderRadius: BORDER_RADIUS.full,
  },

  addressCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
  },

  addressLabel: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },

  address: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },

  addressArea: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },

  actionsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.md,
  },

  secondaryButton: {
    flex: 1,
    height: 50,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: '#CFCFCB',
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  secondaryButtonText: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },

  spacer: {
    flex: 1,
    minHeight: SPACING.xl,
  },

  arrivedButton: {
    height: 54,
    width: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },

  arrivedButtonText: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.surface,
  },

  cancelRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
    marginTop: SPACING.md,
  },

  cancelLabel: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
  },

  cancelButtonText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.error,
    fontWeight: FONT_WEIGHT.semibold,
  },

  // Cancellation modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },

  modalCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
  },

  modalTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },

  modalDescription: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
    lineHeight: 21,
  },

  modalActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.lg,
  },

  keepButton: {
    flex: 1,
    height: 46,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },

  keepButtonText: {
    color: COLORS.text,
    fontWeight: FONT_WEIGHT.semibold,
  },

  confirmCancelButton: {
    flex: 1,
    height: 46,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.error,
    justifyContent: 'center',
    alignItems: 'center',
  },

  confirmCancelText: {
    color: COLORS.surface,
    fontWeight: FONT_WEIGHT.semibold,
  },
});