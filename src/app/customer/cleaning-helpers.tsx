import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { COLORS, SPACING } from '../../constants/theme';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { styles } from '../../styles/customer/customerCleaningHelpers.styles';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { customerCatalogService } from '../../services/customerCatalogService';
import type { PublicHelper } from '../../types/customer';
import { parseApiError } from '../../utils/apiError';
import { releaseNavigationFocus } from '../../utils/navigationFocus';

type SortOption = 'top-rated' | 'most-reviewed' | 'acceptance';

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'top-rated', label: 'Top rated' },
  { value: 'most-reviewed', label: 'Most reviewed' },
  { value: 'acceptance', label: 'High acceptance' },
];

const AVATAR_PALETTES = [
  { bg: '#D2E6E3', text: '#115E59' },
  { bg: '#E8DEF4', text: '#4C2886' },
  { bg: '#FAE5C9', text: '#81500D' },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || 'H';
}

export default function CleaningHelpersScreen() {
  const params = useLocalSearchParams<{
    categoryId?: string;
    categoryName?: string;
  }>();

  const categoryId = params.categoryId ? Number(params.categoryId) : undefined;
  const categoryName = params.categoryName || 'Available';

  const [helpers, setHelpers] = useState<PublicHelper[]>([]);
  const [selectedSort, setSelectedSort] = useState<SortOption>('top-rated');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const loadHelpers = useCallback(async () => {
    try {
      const response = await customerCatalogService.discoverHelpers({
        categoryId: categoryId && Number.isFinite(categoryId) ? categoryId : undefined,
        page: 0,
        size: 20,
      });

      setHelpers(response.content);
      setErrorMessage('');
    } catch (error) {
      setErrorMessage(parseApiError(error).userMessage);
    } finally {
      setIsLoading(false);
    }
  }, [categoryId]);

  useEffect(() => {
    let isActive = true;

    const fetchHelpers = async () => {
      try {
        const response = await customerCatalogService.discoverHelpers({
          categoryId:
            categoryId && Number.isFinite(categoryId) ? categoryId : undefined,
          page: 0,
          size: 20,
        });

        if (isActive) {
          setHelpers(response.content);
          setErrorMessage('');
        }
      } catch (error) {
        if (isActive) {
          setErrorMessage(parseApiError(error).userMessage);
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void fetchHelpers();

    return () => {
      isActive = false;
    };
  }, [categoryId]);

  const visibleHelpers = useMemo(() => {
    const result = [...helpers];
    if (selectedSort === 'top-rated') {
      return result.sort(
        (a, b) => Number(b.ratingAverage ?? 0) - Number(a.ratingAverage ?? 0)
      );
    }
    if (selectedSort === 'most-reviewed') {
      return result.sort((a, b) => (b.ratingCount ?? 0) - (a.ratingCount ?? 0));
    }
    return result.sort(
      (a, b) => Number(b.acceptanceRate ?? 0) - Number(a.acceptanceRate ?? 0)
    );
  }, [helpers, selectedSort]);

  const handleBack = () => {
    releaseNavigationFocus();
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/customer/(tabs)');
    }
  };

  const handleStartBooking = () => {
    releaseNavigationFocus();
    router.push({
      pathname: '/customer/booking',
      params: {
        ...(categoryId ? { categoryId: String(categoryId), categoryName } : {}),
      },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      <View style={styles.container}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headingRow}>
            <Pressable
              onPress={handleBack}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              style={styles.backButton}
            >
              <Ionicons name="chevron-back" size={23} color="#392276" />
            </Pressable>

            <View style={styles.headingText}>
              <Text style={styles.title}>{categoryName} helpers</Text>
              <Text style={styles.subtitle}>
                Verified MyDosth helpers available for service
              </Text>
            </View>
          </View>

          <View style={styles.filters}>
            {SORT_OPTIONS.map((option) => {
              const isSelected = selectedSort === option.value;
              return (
                <Pressable
                  key={option.value}
                  style={[styles.filterButton, isSelected && styles.filterSelected]}
                  onPress={() => setSelectedSort(option.value)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                >
                  <Text
                    style={[
                      styles.filterText,
                      isSelected && styles.filterSelectedText,
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {isLoading ? (
            <View style={localStyles.stateBox}>
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={localStyles.stateText}>Finding verified helpers...</Text>
            </View>
          ) : errorMessage ? (
            <View style={localStyles.stateBox}>
              <Text style={localStyles.errorText}>{errorMessage}</Text>
              <Pressable
                onPress={() => {
                  setIsLoading(true);
                  setErrorMessage('');
                  void loadHelpers();
                }}
                style={localStyles.retryBtn}
              >
                <Text style={localStyles.retryText}>Retry</Text>
              </Pressable>
            </View>
          ) : visibleHelpers.length === 0 ? (
            <View style={localStyles.stateBox}>
              <Text style={localStyles.stateText}>
                No approved helpers found for this category yet.
              </Text>
            </View>
          ) : (
            <View style={styles.helperList}>
              {visibleHelpers.map((helper, index) => {
                const palette = AVATAR_PALETTES[index % AVATAR_PALETTES.length];
                const rating = Number(helper.ratingAverage ?? 0);
                const acceptance = Math.round(Number(helper.acceptanceRate ?? 0));

                return (
                  <Pressable
                    key={helper.id}
                    style={styles.helperCard}
                    onPress={() => {
                      releaseNavigationFocus();
                      router.push({
                        pathname: '/customer/helper-profile',
                        params: { helperId: String(helper.id) },
                      });
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`View ${helper.fullName}'s profile`}
                  >
                    <View style={styles.helperTop}>
                      <View
                        style={[
                          styles.avatar,
                          { backgroundColor: palette.bg },
                        ]}
                      >
                        <Text
                          style={[
                            styles.avatarText,
                            { color: palette.text },
                          ]}
                        >
                          {getInitials(helper.fullName)}
                        </Text>
                      </View>

                      <View style={styles.helperInfo}>
                        <Text style={styles.helperName}>{helper.fullName}</Text>

                        <Text style={styles.helperMeta}>
                          ★ {rating.toFixed(1)} ({helper.ratingCount} reviews)
                          {acceptance > 0 ? ` · ${acceptance}% acceptance` : ''}
                        </Text>

                        <Text style={styles.helperMeta}>
                          {helper.categories.length > 0
                            ? helper.categories.join(', ')
                            : 'General service'}
                        </Text>
                      </View>

                      <View style={[styles.statusBadge, styles.onlineBadge]}>
                        <Text style={[styles.statusText, styles.onlineText]}>
                          Verified
                        </Text>
                      </View>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}
        </ScrollView>

        <View style={styles.footer}>
          <Pressable
            style={styles.matchButton}
            onPress={handleStartBooking}
            accessibilityRole="button"
            accessibilityLabel="Book a service now"
          >
            <Text style={styles.matchText}>Create a booking request</Text>
          </Pressable>

          <Text style={styles.footerDescription}>
            Create a booking with your address and schedule to match with an available verified helper.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const localStyles = StyleSheet.create({
  stateBox: {
    paddingVertical: SPACING.xl,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  stateText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    textAlign: 'center',
  },
  errorText: {
    color: COLORS.error,
    fontSize: 14,
    textAlign: 'center',
  },
  retryBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 8,
  },
  retryText: {
    color: COLORS.primary,
    fontWeight: '600',
  },
});
