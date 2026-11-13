import { useState } from 'react';
import {
  Alert,
  Image,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import * as DocumentPicker from 'expo-document-picker';

import AppCard from '../../common/AppCard';
import AppBadge from '../../common/AppBadge';
import AppButton from '../../common/AppButton';
import SectionHeader from '../../common/SectionHeader';

import {
  COLORS,
  FONT_SIZE,
  FONT_WEIGHT,
  SPACING,
  BORDER_RADIUS,
} from '../../../constants/theme';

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
      Alert.alert(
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

      if (result.canceled) {
        return;
      }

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
        Alert.alert(
          'Photo limit',
          `Only ${remainingSlots} photo(s) were added. Maximum limit is 12.`,
        );
      }
    } catch {
      Alert.alert(
        'Unable to select photos',
        'Something went wrong while selecting images. Please try again.',
      );
    } finally {
      setIsPicking(false);
    }
  };

  const getBadgeVariant = (status: WorkPhoto['status']) => {
    switch (status) {
      case 'Approved':
        return 'success' as const;
      case 'In review':
        return 'warning' as const;
      case 'Rejected':
        return 'error' as const;
    }
  };

  return (
    <AppCard>
      <SectionHeader
        title="Previous work"
        subtitle={`${photos.length} of 12 photos`}
      />

      <View style={styles.photoGrid}>
        {photos.map((photo) => (
          <View key={photo.id} style={styles.photoItem}>
            <View style={styles.photoContainer}>
              {photo.uri ? (
                <Image
                  source={{ uri: photo.uri }}
                  style={styles.photoImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.photoPlaceholder}>
                  <Text style={styles.photoIcon}>▧</Text>
                  <Text style={styles.photoTitle}>
                    {photo.title}
                  </Text>
                  <Text style={styles.photoCaption}>After</Text>
                </View>
              )}
            </View>

            <AppBadge
              label={photo.status}
              variant={getBadgeVariant(photo.status)}
              style={styles.badge}
            />
          </View>
        ))}
      </View>

      <AppButton
        title="+ Add photo"
        variant="outline"
        fullWidth
        loading={isPicking}
        disabled={photos.length >= 12}
        onPress={handleAddPhoto}
        style={styles.addButton}
      />

      <View style={styles.guidance}>
        <Text style={styles.guidanceTitle}>
          Photo guidelines
        </Text>

        <Text style={styles.guidanceText}>
          New photos are checked by Dosth before customers see them.
          Do not include faces, number plates or the customer's belongings.
        </Text>
      </View>

      {photos.some((photo) => photo.status === 'Rejected') && (
        <View style={styles.rejectionNotice}>
          <AppBadge label="Rejected" variant="error" />

          <Text style={styles.rejectionText}>
            The rejected photo was too dark: retake it in daylight.
          </Text>
        </View>
      )}
    </AppCard>
  );
}

const styles = StyleSheet.create({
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
    height: 110,
    borderRadius: BORDER_RADIUS.md,
    overflow: 'hidden',
    backgroundColor: COLORS.surfaceSecondary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  photoImage: {
    width: '100%',
    height: '100%',
  },

  photoPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  photoIcon: {
    fontSize: 28,
    color: COLORS.textTertiary,
  },

  photoTitle: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
    marginTop: SPACING.xs,
  },

  photoCaption: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
  },

  badge: {
    marginTop: SPACING.xs,
  },

  addButton: {
    marginTop: SPACING.lg,
  },

  guidance: {
    marginTop: SPACING.lg,
    padding: SPACING.md,
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: BORDER_RADIUS.md,
  },

  guidanceTitle: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },

  guidanceText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },

  rejectionNotice: {
    marginTop: SPACING.md,
    padding: SPACING.md,
    backgroundColor: COLORS.errorLight,
    borderRadius: BORDER_RADIUS.md,
    gap: SPACING.sm,
  },

  rejectionText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
});