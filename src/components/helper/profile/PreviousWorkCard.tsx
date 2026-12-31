import LazyImage from '../../../components/common/LazyImage';
import { useState } from 'react';
import {
  
  StyleSheet,
  Text,
  View,
} from 'react-native';

import * as DocumentPicker from 'expo-document-picker';
import Ionicons from '@expo/vector-icons/Ionicons';

import AppCard from '../../common/AppCard';
import AppButton from '../../common/AppButton';
import SectionHeader from '../../common/SectionHeader';

import {
  COLORS,
  FONT_SIZE,
  FONT_WEIGHT,
  SPACING,
  BORDER_RADIUS,
} from '../../../constants/theme';
import { platformAlert } from '../../../utils/platformAlert';

interface WorkPhoto {
  id: number;
  title: string;
  status: 'Approved' | 'In review' | 'Rejected';
  uri?: string;
}

const INITIAL_PHOTOS: WorkPhoto[] = [
  { id: 1, title: 'Kitchen', status: 'Approved' },
  { id: 2, title: 'Bathroom', status: 'Approved' },
  { id: 3, title: '2 BHK', status: 'In review' },
  { id: 4, title: 'Kitchen', status: 'Approved' },
  { id: 5, title: 'Bathroom', status: 'Rejected' },
];

export default function PreviousWorkCard() {
  const [photos, setPhotos] = useState(INITIAL_PHOTOS);
  const [isPicking, setIsPicking] = useState(false);

  const handleAddPhoto = async () => {
    if (photos.length >= 12) {
      platformAlert.warning(
        'Photo limit reached',
        'You can add up to 12 photos.',
      );
      return;
    }

    try {
      setIsPicking(true);

      const remainingSlots = 12 - photos.length;

      const result = await DocumentPicker.getDocumentAsync({
        type: 'image/*',
        multiple: true,
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const selectedFiles = result.assets.slice(0, remainingSlots);

      const newPhotos: WorkPhoto[] = selectedFiles.map(
        (file, index) => ({
          id: Date.now() + index,
          title: file.name.replace(/\.[^/.]+$/, ''),
          status: 'In review',
          uri: file.uri,
        }),
      );

      setPhotos((previous) => [...previous, ...newPhotos]);

      if (result.assets.length > remainingSlots) {
        platformAlert.warning(
          'Photo limit',
          `Only ${remainingSlots} photo(s) were added. Maximum limit is 12.`,
        );
      }
    } catch {
      platformAlert.error(
        'Unable to select photos',
        'Something went wrong while selecting images. Please try again.',
      );
    } finally {
      setIsPicking(false);
    }
  };

  const approvedCount = photos.filter(
    (photo) => photo.status === 'Approved',
  ).length;

  const reviewCount = photos.filter(
    (photo) => photo.status === 'In review',
  ).length;

  const rejectedCount = photos.filter(
    (photo) => photo.status === 'Rejected',
  ).length;

  const getStatusConfig = (status: WorkPhoto['status']) => {
    switch (status) {
      case 'Approved':
        return {
          icon: 'checkmark-circle' as const,
          background: COLORS.successLight,
          foreground: COLORS.success,
        };

      case 'In review':
        return {
          icon: 'time-outline' as const,
          background: COLORS.warningLight,
          foreground: COLORS.warning,
        };

      case 'Rejected':
        return {
          icon: 'close-circle' as const,
          background: COLORS.errorLight,
          foreground: COLORS.error,
        };
    }
  };

  return (
    <AppCard>
      <SectionHeader
        title="Previous work"
        subtitle="Show customers what you can do"
      />

      {/* Portfolio Summary */}
      <View style={styles.summaryContainer}>
        <View style={styles.summaryIconContainer}>
          <Ionicons
            name="images-outline"
            size={22}
            color={COLORS.primary}
          />
        </View>

        <View style={styles.summaryContent}>
          <Text style={styles.summaryTitle}>
            Your work portfolio
          </Text>
          <Text style={styles.summarySubtitle}>
            {photos.length} of 12 photos uploaded
          </Text>
        </View>

        <Text style={styles.counter}>
          {photos.length}/12
        </Text>
      </View>

      {/* Status Overview */}
      <View style={styles.statusOverview}>
        <View style={styles.statusItem}>
          <View style={[styles.statusDot, styles.approvedDot]} />
          <Text style={styles.statusCount}>{approvedCount}</Text>
          <Text style={styles.statusLabel}>Approved</Text>
        </View>

        <View style={styles.statusDivider} />

        <View style={styles.statusItem}>
          <View style={[styles.statusDot, styles.reviewDot]} />
          <Text style={styles.statusCount}>{reviewCount}</Text>
          <Text style={styles.statusLabel}>In review</Text>
        </View>

        <View style={styles.statusDivider} />

        <View style={styles.statusItem}>
          <View style={[styles.statusDot, styles.rejectedDot]} />
          <Text style={styles.statusCount}>{rejectedCount}</Text>
          <Text style={styles.statusLabel}>Rejected</Text>
        </View>
      </View>

      {/* Photo Grid */}
      <View style={styles.photoGrid}>
        {photos.map((photo) => {
          const statusConfig = getStatusConfig(photo.status);

          return (
            <View key={photo.id} style={styles.photoItem}>
              <View style={styles.photoContainer}>
                {/* Image / Placeholder */}
                <View style={styles.photoVisual}>
                  {photo.uri ? (
                    <LazyImage
                      source={{ uri: photo.uri }}
                      style={styles.photoImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.photoPlaceholder}>
                      <View style={styles.placeholderIconContainer}>
                        <Ionicons
                          name="image-outline"
                          size={26}
                          color={COLORS.primary}
                        />
                      </View>

                      <Text style={styles.photoTitle}>
                        {photo.title}
                      </Text>

                      <Text style={styles.photoCaption}>
                        Sample portfolio
                      </Text>
                    </View>
                  )}
                </View>

                {/* Status Badge - Below photo content */}
                <View style={styles.photoStatusRow}>
                  <View
                    style={[
                      styles.photoStatusBadge,
                      { backgroundColor: statusConfig.background },
                    ]}
                  >
                    <Ionicons
                      name={statusConfig.icon}
                      size={12}
                      color={statusConfig.foreground}
                    />

                    <Text
                      style={[
                        styles.photoStatusText,
                        { color: statusConfig.foreground },
                      ]}
                    >
                      {photo.status}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          );
        })}
      </View>

      {/* Add Photo Button */}
      <AppButton
        title="Add photos to portfolio"
        variant="outline"
        fullWidth
        loading={isPicking}
        disabled={photos.length >= 12}
        onPress={handleAddPhoto}
        style={styles.addButton}
      />

      {/* Photo Guidelines */}
      <View style={styles.guidance}>
        <View style={styles.guidanceHeader}>
          <View style={styles.guidanceIcon}>
            <Ionicons
              name="bulb-outline"
              size={18}
              color={COLORS.primary}
            />
          </View>

          <Text style={styles.guidanceTitle}>
            Photo guidelines
          </Text>
        </View>

        <Text style={styles.guidanceText}>
          New photos are checked by MyDosth before customers see them.
          Use clear, well-lit photos of your completed work.
        </Text>

        <View style={styles.guidanceDivider} />

        <View style={styles.guidanceWarning}>
          <Ionicons
            name="shield-checkmark-outline"
            size={16}
            color={COLORS.textSecondary}
          />

          <Text style={styles.guidanceWarningText}>
            Avoid faces, number plates, or customers&apos; personal belongings.
          </Text>
        </View>
      </View>

      {/* Rejection Notice */}
      {photos.some((photo) => photo.status === 'Rejected') && (
        <View style={styles.rejectionNotice}>
          <View style={styles.rejectionHeader}>
            <Ionicons
              name="alert-circle"
              size={18}
              color={COLORS.error}
            />

            <Text style={styles.rejectionTitle}>
              Action required
            </Text>
          </View>

          <Text style={styles.rejectionText}>
            One of your photos was rejected because it was too dark.
            Retake it in daylight for a clearer result.
          </Text>
        </View>
      )}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  summaryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.md,
    padding: SPACING.md,
    backgroundColor: COLORS.primaryLight,
    borderRadius: BORDER_RADIUS.lg,
  },

  summaryIconContainer: {
    width: 44,
    height: 44,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  summaryContent: {
    flex: 1,
    marginLeft: SPACING.md,
  },

  summaryTitle: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },

  summarySubtitle: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    marginTop: 3,
  },

  counter: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
  },

  statusOverview: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: SPACING.md,
    marginTop: SPACING.md,
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: BORDER_RADIUS.md,
  },

  statusItem: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },

  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: 2,
  },

  approvedDot: {
    backgroundColor: COLORS.success,
  },

  reviewDot: {
    backgroundColor: COLORS.warning,
  },

  rejectedDot: {
    backgroundColor: COLORS.error,
  },

  statusCount: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },

  statusLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
  },

  statusDivider: {
    width: 1,
    height: 32,
    backgroundColor: COLORS.border,
  },

  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginTop: SPACING.md,
  },

  photoItem: {
    width: '47%',
  },

  photoContainer: {
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    backgroundColor: COLORS.surfaceSecondary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  photoVisual: {
    height: 125,
  },

  photoImage: {
    width: '100%',
    height: '100%',
  },

  photoPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.sm,
  },

  placeholderIconContainer: {
    width: 44,
    height: 44,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },

  photoTitle: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
    textAlign: 'center',
  },

  photoCaption: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    marginTop: 3,
    textAlign: 'center',
  },

  photoStatusRow: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.xs,
    backgroundColor: COLORS.surface,
  },

  photoStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    alignSelf: 'center',
  },

  photoStatusText: {
    fontSize: 10,
    fontWeight: FONT_WEIGHT.semibold,
  },

  addButton: {
    marginTop: SPACING.lg,
  },

  guidance: {
    marginTop: SPACING.lg,
    padding: SPACING.md,
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: BORDER_RADIUS.lg,
  },

  guidanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },

  guidanceIcon: {
    width: 32,
    height: 32,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },

  guidanceTitle: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },

  guidanceText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },

  guidanceDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.md,
  },

  guidanceWarning: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },

  guidanceWarningText: {
    flex: 1,
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },

  rejectionNotice: {
    marginTop: SPACING.md,
    padding: SPACING.md,
    backgroundColor: COLORS.errorLight,
    borderRadius: BORDER_RADIUS.md,
  },

  rejectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.xs,
  },

  rejectionTitle: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.error,
  },

  rejectionText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
});