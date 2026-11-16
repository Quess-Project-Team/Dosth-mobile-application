
import React, { useMemo, useState } from 'react';

import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import {
  COLORS,
  FONT_WEIGHT,
} from '../../constants/theme';

import { platformAlert } from '../../utils/platformAlert';
import { releaseNavigationFocus } from '../../utils/navigationFocus';

// Page 14 — Helper Reviews
// Frontend sample data based on the approved UI.
// Actual ratings and reviews will come from the backend.

type ReviewFilter = 'all' | 'comments' | 'lowest';

type CustomerReview = {
  id: string;
  name: string;
  service: string;
  date: string;
  rating: number;
  comment: string;
  tags: string[];
  helperReply?: string;
  order: number;
};

const HELPER = {
  name: 'Ravi K.',
  firstName: 'Ravi',
  rating: 4.8,
  totalReviews: 126,
  ratingDistribution: [
    { stars: 5, count: 106 },
    { stars: 4, count: 14 },
    { stars: 3, count: 5 },
    { stars: 2, count: 1 },
    { stars: 1, count: 0 },
  ],
};

const REVIEWS: CustomerReview[] = [
  {
    id: 'asha',
    name: 'Asha',
    service: 'Cleaning',
    date: '2 days ago',
    rating: 5,
    comment:
      'Very thorough and on time. The kitchen looked new.',
    tags: ['On time', 'Thorough'],
    order: 1,
  },
  {
    id: 'karthik',
    name: 'Karthik',
    service: 'Errands',
    date: '1 week ago',
    rating: 5,
    comment:
      'Polite and quick. Kept me updated throughout.',
    tags: ['Polite', 'Good communication'],
    helperReply: 'Thank you, happy to help.',
    order: 2,
  },
  {
    id: 'divya',
    name: 'Divya',
    service: 'Cleaning',
    date: '2 weeks ago',
    rating: 4,
    comment:
      'Good work on the bathroom. Arrived about ten minutes late.',
    tags: ['Thorough'],
    helperReply:
      'Sorry for the delay, traffic was heavy. ' +
      'Thanks for the feedback.',
    order: 3,
  },
  {
    id: 'imran',
    name: 'Imran',
    service: 'Cleaning',
    date: '3 weeks ago',
    rating: 5,
    comment:
      'Brought his own supplies and cleaned the whole flat in under three hours.',
    tags: ['Brought supplies', 'Efficient'],
    order: 4,
  },
];

const FILTERS: {
  id: ReviewFilter;
  label: string;
}[] = [
  { id: 'all', label: 'All' },
  { id: 'comments', label: 'With comments' },
  { id: 'lowest', label: 'Lowest first' },
];

function RatingStars({ rating }: { rating: number }) {
  return (
    <Text
      style={styles.reviewStars}
      accessibilityLabel={`${rating} out of 5 stars`}
    >
      {'★'.repeat(rating)}
      {'☆'.repeat(5 - rating)}
    </Text>
  );
}

function RatingDistribution() {
  const maxCount = Math.max(
    ...HELPER.ratingDistribution.map(
      (item) => item.count
    )
  );

  return (
    <View style={styles.distribution}>
      {HELPER.ratingDistribution.map((item) => (
        <View
          key={item.stars}
          style={styles.distributionRow}
        >
          <Text style={styles.distributionStar}>
            {item.stars}
          </Text>

          <View style={styles.barTrack}>
            <View
              style={[
                styles.barFill,
                {
                  width: `${
                    (item.count / maxCount) * 100
                  }%`,
                },
              ]}
            />
          </View>

          <Text style={styles.distributionCount}>
            {item.count}
          </Text>
        </View>
      ))}
    </View>
  );
}

function ReviewCard({
  review,
}: {
  review: CustomerReview;
}) {
  return (
    <View style={styles.reviewCard}>
      <View style={styles.reviewHeading}>
        <Text style={styles.reviewerName}>
          {review.name}
        </Text>

        <Text style={styles.reviewDate}>
          {review.date}
        </Text>
      </View>

      <View style={styles.reviewMeta}>
        <RatingStars rating={review.rating} />

        <Text style={styles.serviceText}>
          · {review.service}
        </Text>
      </View>

      <Text style={styles.reviewComment}>
        {review.comment}
      </Text>

      {review.tags.length > 0 ? (
        <View style={styles.tagsRow}>
          {review.tags.map((tag) => (
            <View
              key={tag}
              style={styles.tag}
            >
              <Text style={styles.tagText}>
                {tag}
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      {review.helperReply ? (
        <View style={styles.replyBox}>
          <Text style={styles.replyTitle}>
            Ravi replied
          </Text>

          <Text style={styles.replyText}>
            {review.helperReply}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

export default function HelperReviewsScreen() {
  const [selectedFilter, setSelectedFilter] =
    useState<ReviewFilter>('all');

  const visibleReviews = useMemo(() => {
    const results = [...REVIEWS];

    if (selectedFilter === 'comments') {
      return results.filter(
        (review) => review.comment.trim().length > 0
      );
    }

    if (selectedFilter === 'lowest') {
      return results.sort(
        (a, b) =>
          a.rating - b.rating ||
          a.order - b.order
      );
    }

    return results.sort(
      (a, b) => a.order - b.order
    );
  }, [selectedFilter]);

  const handleBack = () => {
    releaseNavigationFocus();

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace({
        pathname: '/customer/helper-profile',
        params: { helperId: 'ravi' },
      });
    }
  };

  const handleBookRavi = () => {
    platformAlert.show(
      'Book Ravi',
      'Direct helper booking will be connected ' +
        'to the booking and helper-acceptance APIs. ' +
        'No booking has been created.'
    );
  };

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top', 'bottom']}
    >
      <StatusBar style="dark" />

      <View style={styles.container}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Page header */}
          <View style={styles.header}>
            <Pressable
              style={styles.backButton}
              onPress={handleBack}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Ionicons
                name="chevron-back"
                size={22}
                color="#182126"
              />
            </Pressable>

            <Text style={styles.pageTitle}>
              Reviews for {HELPER.name}
            </Text>
          </View>

          {/* Overall rating */}
          <View style={styles.summaryCard}>
            <View style={styles.ratingOverview}>
              <Text style={styles.ratingValue}>
                {HELPER.rating.toFixed(1)}
              </Text>

              <Text style={styles.totalReviews}>
                {HELPER.totalReviews} reviews
              </Text>
            </View>

            <RatingDistribution />
          </View>

          {/* Review filters */}
          <View style={styles.filterRow}>
            {FILTERS.map((filter) => {
              const selected =
                selectedFilter === filter.id;

              return (
                <Pressable
                  key={filter.id}
                  onPress={() =>
                    setSelectedFilter(filter.id)
                  }
                  style={[
                    styles.filterButton,
                    selected &&
                      styles.selectedFilterButton,
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{
                    selected,
                  }}
                >
                  <Text
                    style={[
                      styles.filterText,
                      selected &&
                        styles.selectedFilterText,
                    ]}
                  >
                    {filter.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Customer reviews */}
          <View style={styles.reviewList}>
            {visibleReviews.length > 0 ? (
              visibleReviews.map((review) => (
                <ReviewCard
                  key={review.id}
                  review={review}
                />
              ))
            ) : (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyText}>
                  No reviews match this filter.
                </Text>
              </View>
            )}
          </View>

          {/* Review policy */}
          <Text style={styles.reviewPolicy}>
            Only customers who completed and paid for
            a job can leave a review. Dosth removes
            reviews that break our rules.
          </Text>
        </ScrollView>

        {/* Fixed bottom button */}
        <View style={styles.footer}>
          <Pressable
            style={styles.bookButton}
            onPress={handleBookRavi}
            accessibilityRole="button"
            accessibilityLabel="Book Ravi"
          >
            <Text style={styles.bookButtonText}>
              Book Ravi
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8F8F6',
  },

  container: {
    flex: 1,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },

  scrollView: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 18,
    paddingTop: 13,
    paddingBottom: 20,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginBottom: 13,
  },

  backButton: {
    width: 27,
    height: 29,
    alignItems: 'center',
    justifyContent: 'center',
  },

  pageTitle: {
    fontSize: 16,
    fontWeight: FONT_WEIGHT.bold,
    color: '#141B20',
  },

  // Overall rating
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E5E2',
    borderRadius: 15,
    paddingHorizontal: 13,
    paddingVertical: 13,
    marginBottom: 11,
  },

  ratingOverview: {
    width: 94,
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingLeft: 4,
  },

  ratingValue: {
    fontSize: 34,
    lineHeight: 39,
    fontWeight: FONT_WEIGHT.extrabold,
    color: '#141B20',
  },

  totalReviews: {
    fontSize: 11,
    lineHeight: 15,
    color: '#64748B',
  },

  distribution: {
    flex: 1,
    gap: 6,
  },

  distributionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  distributionStar: {
    width: 12,
    fontSize: 11,
    color: '#64748B',
    textAlign: 'center',
  },

  barTrack: {
    flex: 1,
    height: 6,
    borderRadius: 10,
    backgroundColor: '#E7EBE8',
    overflow: 'hidden',
  },

  barFill: {
    height: '100%',
    borderRadius: 10,
    backgroundColor: COLORS.primary,
  },

  distributionCount: {
    width: 26,
    textAlign: 'right',
    fontSize: 11,
    color: '#64748B',
  },

  // Filters
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginBottom: 11,
  },

  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D9DEDA',
  },

  selectedFilterButton: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  filterText: {
    fontSize: 11,
    fontWeight: FONT_WEIGHT.medium,
    color: '#283238',
  },

  selectedFilterText: {
    color: '#FFFFFF',
    fontWeight: FONT_WEIGHT.semibold,
  },

  // Review cards
  reviewList: {
    gap: 10,
  },

  reviewCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E5E2',
    borderRadius: 15,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },

  reviewHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 5,
  },

  reviewerName: {
    flexShrink: 1,
    fontSize: 13,
    fontWeight: FONT_WEIGHT.bold,
    color: '#141B20',
  },

  reviewDate: {
    fontSize: 10,
    color: '#64748B',
  },

  reviewMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
  },

  reviewStars: {
    fontSize: 12,
    lineHeight: 16,
    color: '#4B5563',
    letterSpacing: 1,
  },

  serviceText: {
    fontSize: 11,
    color: '#64748B',
  },

  reviewComment: {
    fontSize: 12,
    lineHeight: 18,
    color: '#374151',
    marginBottom: 8,
  },

  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },

  tag: {
    backgroundColor: '#E5F2EE',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 13,
  },

  tagText: {
    fontSize: 10,
    fontWeight: FONT_WEIGHT.medium,
    color: '#176D64',
  },

  replyBox: {
    marginTop: 10,
    backgroundColor: '#F0F7F4',
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },

  replyTitle: {
    fontSize: 11,
    fontWeight: FONT_WEIGHT.bold,
    color: '#374151',
    marginBottom: 3,
  },

  replyText: {
    fontSize: 11,
    lineHeight: 16,
    color: '#64748B',
  },

  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E5E2',
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
  },

  emptyText: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
  },

  // Review policy
  reviewPolicy: {
    fontSize: 11,
    lineHeight: 17,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 13,
    paddingHorizontal: 6,
  },

  // Fixed bottom action
  footer: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 12,
    backgroundColor: '#F8F8F6',
  },

  bookButton: {
    minHeight: 46,
    borderRadius: 11,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },

  bookButtonText: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.bold,
    color: '#FFFFFF',
  },
});
