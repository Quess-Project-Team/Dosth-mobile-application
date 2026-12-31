import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
import { styles } from '../../styles/customer/customerHelperReviews.styles';
import { customerCatalogService } from '../../services/customerCatalogService';
import type { HelperReview, PublicHelper } from '../../types/customer';
import { parseApiError } from '../../utils/apiError';
import { COLORS, SPACING } from '../../constants/theme';
import { releaseNavigationFocus } from '../../utils/navigationFocus';

type ReviewFilter = 'all' | 'comments' | 'lowest';

const FILTERS: { id: ReviewFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'comments', label: 'With comments' },
  { id: 'lowest', label: 'Lowest first' },
];

function RatingStars({ rating }: { rating: number }) {
  const clamped = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <Text
      style={styles.reviewStars}
      accessibilityLabel={`${clamped} out of 5 stars`}
    >
      {'★'.repeat(clamped)}
      {'☆'.repeat(5 - clamped)}
    </Text>
  );
}

export default function HelperReviewsScreen() {
  const { helperId, helperName } = useLocalSearchParams<{
    helperId?: string;
    helperName?: string;
  }>();

  const numericHelperId = helperId ? Number(helperId) : NaN;

  const [helper, setHelper] = useState<PublicHelper | null>(null);
  const [reviews, setReviews] = useState<HelperReview[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<ReviewFilter>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const loadData = useCallback(async () => {
    if (!Number.isFinite(numericHelperId) || numericHelperId <= 0) {
      setErrorMessage('Invalid helper ID.');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setErrorMessage('');
    try {
      const [profileData, reviewData] = await Promise.all([
        customerCatalogService.getHelperProfile(numericHelperId),
        customerCatalogService.getHelperReviews(numericHelperId),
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
      void loadData();
    });
  }, [loadData]);

  const distribution = useMemo(() => {
    return [5, 4, 3, 2, 1].map((stars) => ({
      stars,
      count: reviews.filter((r) => r.score === stars).length,
    }));
  }, [reviews]);

  const maxCount = Math.max(1, ...distribution.map((d) => d.count));

  const visibleReviews = useMemo(() => {
    const results = [...reviews];
    if (selectedFilter === 'comments') {
      return results.filter((r) => (r.comment || '').trim().length > 0);
    }
    if (selectedFilter === 'lowest') {
      return results.sort((a, b) => a.score - b.score);
    }
    return results;
  }, [reviews, selectedFilter]);

  const handleBack = () => {
    releaseNavigationFocus();
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/customer/cleaning-helpers');
    }
  };

  const displayName = helper?.fullName || helperName || 'Helper';
  const averageRating = helper?.ratingAverage != null ? Number(helper.ratingAverage) : 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      <View style={styles.container}>
        {isLoading ? (
          <View style={localStyles.center}>
            <ActivityIndicator size="large" color={'#151629'} />
            <Text style={localStyles.stateText}>Loading reviews...</Text>
          </View>
        ) : errorMessage ? (
          <View style={localStyles.center}>
            <Text style={localStyles.errorText}>{errorMessage}</Text>
            <Pressable onPress={() => void loadData()} style={localStyles.retryBtn}>
              <Text style={localStyles.retryText}>Retry</Text>
            </Pressable>
          </View>
        ) : (
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.header}>
              <Pressable
                style={styles.backButton}
                onPress={handleBack}
                accessibilityRole="button"
                accessibilityLabel="Go back"
              >
                <Ionicons name="chevron-back" size={22} color="#151629" />
              </Pressable>

              <Text style={styles.pageTitle}>Reviews for {displayName}</Text>
            </View>

            <View style={styles.summaryCard}>
              <View style={styles.ratingOverview}>
                <Text style={styles.ratingValue}>{averageRating.toFixed(1)}</Text>
                <Text style={styles.totalReviews}>{reviews.length} reviews</Text>
              </View>

              <View style={styles.distribution}>
                {distribution.map((item) => (
                  <View key={item.stars} style={styles.distributionRow}>
                    <Text style={styles.distributionStar}>{item.stars}</Text>
                    <View style={styles.barTrack}>
                      <View
                        style={[
                          styles.barFill,
                          { width: `${(item.count / maxCount) * 100}%` },
                        ]}
                      />
                    </View>
                    <Text style={styles.distributionCount}>{item.count}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.filterRow}>
              {FILTERS.map((filter) => {
                const selected = selectedFilter === filter.id;
                return (
                  <Pressable
                    key={filter.id}
                    onPress={() => setSelectedFilter(filter.id)}
                    style={[
                      styles.filterButton,
                      selected && styles.selectedFilterButton,
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                  >
                    <Text
                      style={[
                        styles.filterText,
                        selected && styles.selectedFilterText,
                      ]}
                    >
                      {filter.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.reviewList}>
              {visibleReviews.length > 0 ? (
                visibleReviews.map((review) => (
                  <View key={review.id} style={styles.reviewCard}>
                    <View style={styles.reviewHeading}>
                      <Text style={styles.reviewerName}>
                        Booking #{review.bookingId}
                      </Text>
                      <Text style={styles.reviewDate}>
                        {new Date(review.createdAt).toLocaleDateString()}
                      </Text>
                    </View>

                    <View style={styles.reviewMeta}>
                      <RatingStars rating={review.score} />
                    </View>

                    {review.comment ? (
                      <Text style={styles.reviewComment}>{review.comment}</Text>
                    ) : null}

                    {review.helperReply ? (
                      <View style={styles.replyBox}>
                        <Text style={styles.replyTitle}>{displayName} replied</Text>
                        <Text style={styles.replyText}>{review.helperReply}</Text>
                      </View>
                    ) : null}
                  </View>
                ))
              ) : (
                <View style={styles.emptyCard}>
                  <Text style={styles.emptyText}>No reviews match this filter.</Text>
                </View>
              )}
            </View>
          </ScrollView>
        )}

        <View style={styles.footer}>
          <Pressable
            style={styles.bookButton}
            onPress={() => {
              releaseNavigationFocus();
              router.push('/customer/booking');
            }}
            accessibilityRole="button"
          >
            <Text style={styles.bookButtonText}>Book a service</Text>
          </Pressable>
        </View>
      </View>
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
  errorText: {
    color: COLORS.error,
    fontSize: 14,
    textAlign: 'center',
  },
  retryBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    backgroundColor: '#FFF8DF',
    borderRadius: 8,
  },
  retryText: {
    color: '#151629',
    fontWeight: '600',
  },
});
