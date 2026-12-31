import React, { useCallback, useEffect, useState } from 'react';
import { styles } from '../../styles/customer/customerHelperProfile.styles';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { router, useLocalSearchParams } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { customerCatalogService } from '../../services/customerCatalogService';
import type { HelperReview, PublicHelper } from '../../types/customer';
import { parseApiError } from '../../utils/apiError';
import { COLORS, SPACING } from '../../constants/theme';
import { releaseNavigationFocus } from '../../utils/navigationFocus';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || 'H';
}

function ProfileChip({ label }: { label: string }) {
  return (
    <View style={styles.chip}>
      <Text style={styles.chipText}>{label}</Text>
    </View>
  );
}

function ProfileStatistic({ value, label }: { value?: string; label: string }) {
  return (
    <View style={styles.statItem}>
      <Text style={styles.statValue}>{value || '—'}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function HelperProfileScreen() {
  const { helperId } = useLocalSearchParams<{ helperId?: string }>();
  const numericHelperId = helperId ? Number(helperId) : NaN;

  const [helper, setHelper] = useState<PublicHelper | null>(null);
  const [reviews, setReviews] = useState<HelperReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const loadHelper = useCallback(async () => {
    if (!Number.isFinite(numericHelperId) || numericHelperId <= 0) {
      setErrorMessage('Invalid helper identifier.');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setErrorMessage('');
    try {
      const [profileData, reviewData] = await Promise.all([
        customerCatalogService.getHelperProfile(numericHelperId),
        customerCatalogService.getHelperReviews(numericHelperId).catch(() => []),
      ]);
      setHelper(profileData);
      setReviews(reviewData);
    } catch (error) {
      setErrorMessage(parseApiError(error).userMessage);
    } finally {
      setIsLoading(false);
    }
  }, [numericHelperId]);

  useEffect(() => {
    queueMicrotask(() => {
      void loadHelper();
    });
  }, [loadHelper]);

  const handleBack = () => {
    releaseNavigationFocus();
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/customer/cleaning-helpers');
    }
  };

  const handleAllReviews = () => {
    if (!helper) return;
    releaseNavigationFocus();
    router.push({
      pathname: '/customer/helper-reviews',
      params: { helperId: String(helper.id), helperName: helper.fullName },
    });
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={localStyles.center}>
          <ActivityIndicator size="large" color={'#151629'} />
          <Text style={localStyles.stateText}>Loading helper profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (errorMessage || !helper) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <StatusBar style="dark" />
        <View style={styles.content}>
          <View style={styles.navigation}>
            <Pressable
              style={styles.backButton}
              onPress={handleBack}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Ionicons name="chevron-back" size={22} color="#151629" />
            </Pressable>
            <Text style={styles.pageHeading}>Helper profile</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Helper not available</Text>
            <Text style={styles.bodyText}>
              {errorMessage || 'The selected helper profile is unavailable.'}
            </Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const ratingStr = helper.ratingAverage != null ? Number(helper.ratingAverage).toFixed(1) : '—';
  const acceptanceStr =
    helper.acceptanceRate != null ? `${Math.round(Number(helper.acceptanceRate))}%` : '—';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.navigation}>
          <Pressable
            style={styles.backButton}
            onPress={handleBack}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Ionicons name="chevron-back" size={22} color="#172024" />
          </Pressable>
          <Text style={styles.pageHeading}>Helper profile</Text>
        </View>

        <View style={styles.profileHeader}>
          <View style={[styles.avatar, { backgroundColor: '#D2E6E3' }]}>
            <Text style={[styles.avatarText, { color: '#115E59' }]}>
              {getInitials(helper.fullName)}
            </Text>
          </View>

          <View style={styles.profileDetails}>
            <Text style={styles.helperName}>{helper.fullName}</Text>
            <Text style={styles.profileSubtitle}>
              {helper.categories.length > 0 ? helper.categories.join(', ') : 'MyDosth Helper'}
            </Text>

            <View style={styles.verificationRow}>
              <View style={styles.verifiedBadge}>
                <Ionicons name="checkmark-circle" size={12} color="#15803D" />
                <Text style={styles.verifiedText}>KYC Verified</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.statsCard}>
          <ProfileStatistic value={ratingStr} label="Rating" />
          <ProfileStatistic value={String(helper.ratingCount)} label="Reviews" />
          <ProfileStatistic value={acceptanceStr} label="Acceptance" />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Service categories</Text>
          {helper.categories.length > 0 ? (
            <View style={styles.chipRow}>
              {helper.categories.map((cat) => (
                <ProfileChip key={cat} label={cat} />
              ))}
            </View>
          ) : (
            <Text style={styles.emptyInformation}>No categories assigned yet.</Text>
          )}
        </View>

        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Reviews</Text>
            <Text style={styles.secondaryText}>
              {reviews.length > 0
                ? `${ratingStr} from ${helper.ratingCount} reviews`
                : 'No reviews yet'}
            </Text>
          </View>

          {reviews.length > 0 ? (
            <>
              {reviews.slice(0, 3).map((review) => (
                <View key={review.id} style={styles.reviewItem}>
                  <Text style={styles.reviewHeading}>
                    ★ {review.score}/5 · {new Date(review.createdAt).toLocaleDateString()}
                  </Text>
                  {review.comment ? (
                    <Text style={styles.reviewBody}>{review.comment}</Text>
                  ) : null}
                  {review.helperReply ? (
                    <Text style={styles.reviewReply}>
                      <Text style={styles.replyAuthor}>{helper.fullName} replied:</Text>{' '}
                      {review.helperReply}
                    </Text>
                  ) : null}
                </View>
              ))}

              <Pressable
                style={styles.seeReviewsButton}
                onPress={handleAllReviews}
                accessibilityRole="button"
                accessibilityLabel="See all reviews"
              >
                <Text style={styles.seeReviewsText}>
                  See all {reviews.length} reviews
                </Text>
              </Pressable>
            </>
          ) : (
            <View style={styles.emptyReviews}>
              <Ionicons name="chatbubbles-outline" size={26} color="#151629" />
              <Text style={styles.emptyReviewTitle}>No customer reviews yet</Text>
              <Text style={styles.emptyReviewDescription}>
                Reviews will appear here once customers complete and rate bookings.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const localStyles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  stateText: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
});
