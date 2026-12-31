import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { isHelperSelectable } from '../../../utils/scheduledFulfilment';
import { getVisibleHelpersForSection } from '../../../utils/bookingHelperDiscovery';
import type { EligibleHelper } from '../../../types/customer';

export type HelperSelectionMode = 'AUTO' | 'DIRECT' | 'NEEDS_RESELECTION';

interface BookingHelperSectionProps {
  selectionMode: HelperSelectionMode;
  selectedHelperId?: number;
  isScheduled: boolean;
  hasValidServiceAddress: boolean;
  hasSingleTask: boolean;
  hasValidSchedule: boolean;
  helpers: EligibleHelper[];
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  error: string;
  loadMoreError: string;
  helperClearedNotice: string;
  contextKey?: string | null;
  onSelectAuto: () => void;
  onSelectHelper: (helper: EligibleHelper) => void;
  onRetry: () => void;
  onLoadMore: () => void;
}

export function BookingHelperSection({
  selectionMode,
  selectedHelperId,
  isScheduled,
  hasValidServiceAddress,
  hasSingleTask,
  hasValidSchedule,
  helpers,
  isLoading,
  isLoadingMore,
  hasMore,
  error,
  loadMoreError,
  helperClearedNotice,
  contextKey,
  onSelectAuto,
  onSelectHelper,
  onRetry,
  onLoadMore,
}: BookingHelperSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const [lastContextKey, setLastContextKey] = useState<string | null | undefined>(
    contextKey
  );
  if (contextKey !== lastContextKey) {
    setLastContextKey(contextKey);
    if (expanded) {
      setExpanded(false);
    }
  }

  const visibleHelpers = useMemo(
    () =>
      getVisibleHelpersForSection(
        helpers,
        expanded,
        selectionMode === 'DIRECT' ? selectedHelperId : undefined,
        2
      ),
    [helpers, expanded, selectionMode, selectedHelperId]
  );
  const isAutoSelected = selectionMode === 'AUTO';

  return (
    <View style={styles.section}>
      <Text style={styles.heading}>Choose your helper (optional)</Text>

      {helperClearedNotice ? (
        <View style={styles.noticeBanner}>
          <Ionicons name="alert-circle-outline" size={16} color="#151629" />
          <Text style={styles.noticeText}>{helperClearedNotice}</Text>
        </View>
      ) : null}

      <Pressable
        onPress={onSelectAuto}
        accessibilityRole="button"
        accessibilityLabel={`Find a helper for me, ${
          isScheduled
            ? "We'll find a helper for your selected date and time."
            : "We'll find an available helper near you."
        }`}
        accessibilityState={{ selected: isAutoSelected }}
        style={[
          styles.card,
          isAutoSelected ? styles.cardSelected : styles.cardUnselected,
        ]}
      >
        <View style={styles.autoIconWrap}>
          <MaterialIcons name="person-search" size={22} color="#151629" />
        </View>
        <View style={styles.cardBody}>
          <Text style={styles.cardTitle}>Find a helper for me</Text>
          <Text style={styles.cardSubtitle}>
            {isScheduled
              ? "We'll find a helper for your selected date and time."
              : "We'll find an available helper near you."}
          </Text>
        </View>
        <View
          style={[
            styles.radioOuter,
            isAutoSelected && styles.radioOuterSelected,
          ]}
        >
          {isAutoSelected ? <View style={styles.radioInner} /> : null}
        </View>
      </Pressable>

      {!hasValidServiceAddress ? (
        <Text style={styles.infoText}>
          Select a service address above to see available helpers.
        </Text>
      ) : !hasSingleTask ? (
        <Text style={styles.infoText}>
          Direct helper selection is available when a single service task is selected.
        </Text>
      ) : isScheduled && !hasValidSchedule ? (
        <Text style={styles.infoText}>
          Select a valid date and time above to view helpers available for your schedule.
        </Text>
      ) : isLoading ? (
        <View style={styles.stateBox}>
          <ActivityIndicator size="small" color="#151629" />
          <Text style={styles.infoText}>Finding eligible helpers...</Text>
        </View>
      ) : error ? (
        <View style={styles.stateBox}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={onRetry} style={styles.retryBtn}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </Pressable>
        </View>
      ) : helpers.length === 0 ? (
        <Text style={styles.infoText}>
          No specific helpers available right now. You can still use &quot;Find a helper for me&quot;.
        </Text>
      ) : (
        <View style={styles.list}>
          {visibleHelpers.map((helper) => {
            const selectable = isHelperSelectable(helper, isScheduled);
            const isSelected =
              selectionMode === 'DIRECT' &&
              selectedHelperId === helper.helperId;
            const ratingText =
              typeof helper.rating === 'number'
                ? helper.rating.toFixed(1)
                : 'New';
            const reviewsCount = helper.reviewCount ?? 0;
            const distanceText =
              typeof helper.approximateDistanceMeters === 'number'
                ? `${(helper.approximateDistanceMeters / 1000).toFixed(1)} km away`
                : null;

            return (
              <Pressable
                key={helper.helperId}
                disabled={!selectable}
                onPress={() => onSelectHelper(helper)}
                accessibilityRole="button"
                accessibilityState={{
                  selected: isSelected,
                  disabled: !selectable,
                }}
                style={[
                  styles.card,
                  isSelected
                    ? styles.cardSelected
                    : selectable
                      ? styles.cardUnselected
                      : styles.cardDisabled,
                ]}
              >
                {helper.profilePictureUrl ? (
                  <Image
                    source={{ uri: helper.profilePictureUrl }}
                    style={styles.avatar}
                  />
                ) : (
                  <View style={styles.avatarFallback}>
                    <Text style={styles.avatarInitial}>
                      {helper.displayName.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                )}

                <View style={styles.cardBody}>
                  <Text style={styles.cardTitle}>{helper.displayName}</Text>
                  <Text style={styles.cardSubtitle}>
                    ★ {ratingText} ({reviewsCount})
                    {distanceText ? ` • ${distanceText}` : ''}
                  </Text>
                  <Text
                    style={[
                      styles.statusText,
                      selectable ? styles.statusAvailable : styles.statusUnavailable,
                    ]}
                  >
                    {isScheduled
                      ? selectable
                        ? 'Available for schedule'
                        : 'Unavailable for schedule'
                      : helper.availableNow
                        ? 'Available now'
                        : 'Currently offline'}
                  </Text>
                </View>

                <View
                  style={[
                    styles.radioOuter,
                    isSelected && styles.radioOuterSelected,
                  ]}
                >
                  {isSelected ? <View style={styles.radioInner} /> : null}
                </View>
              </Pressable>
            );
          })}

          {loadMoreError ? (
            <Text style={styles.errorText}>{loadMoreError}</Text>
          ) : null}

          {helpers.length > 2 ? (
            <Pressable
              onPress={() => setExpanded((prev) => !prev)}
              accessibilityRole="button"
              style={styles.toggleBtn}
            >
              <Text style={styles.toggleBtnText}>
                {expanded ? 'See less' : 'See more helpers'}
              </Text>
              <Ionicons
                name={expanded ? 'chevron-up' : 'chevron-down'}
                size={16}
                color="#151629"
              />
            </Pressable>
          ) : null}

          {hasMore && (expanded || helpers.length <= 2) ? (
            <Pressable
              onPress={onLoadMore}
              disabled={isLoadingMore}
              style={styles.loadMoreBtn}
            >
              {isLoadingMore ? (
                <ActivityIndicator size="small" color="#151629" />
              ) : (
                <Text style={styles.loadMoreText}>Load more helpers</Text>
              )}
            </Pressable>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 16,
    gap: 10,
  },
  heading: {
    fontSize: 16,
    fontWeight: '700',
    color: '#151629',
  },
  noticeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFF8DF',
    borderColor: '#FFC619',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  noticeText: {
    flex: 1,
    fontSize: 13,
    color: '#151629',
  },
  list: {
    gap: 10,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
  },
  cardSelected: {
    backgroundColor: '#FFF2C2',
    borderColor: '#FFC619',
  },
  cardUnselected: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E4EC',
  },
  cardDisabled: {
    backgroundColor: '#F1F2F6',
    borderColor: '#E2E4EC',
    opacity: 0.65,
  },
  autoIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFF8DF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F1F2F6',
  },
  avatarFallback: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F1F2F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontSize: 16,
    fontWeight: '700',
    color: '#151629',
  },
  cardBody: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#151629',
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#5F667A',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statusAvailable: {
    color: '#0C7D68',
  },
  statusUnavailable: {
    color: '#5F667A',
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#E2E4EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: '#FFC619',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FFC619',
  },
  stateBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },
  infoText: {
    fontSize: 13,
    color: '#5F667A',
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: '#C62828',
  },
  retryBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#FFC619',
  },
  retryBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#151629',
  },
  loadMoreBtn: {
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E4EC',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  loadMoreText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#151629',
  },
  toggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E4EC',
    backgroundColor: '#FFF8DF',
  },
  toggleBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#151629',
  },
});
