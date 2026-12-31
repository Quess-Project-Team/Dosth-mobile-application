import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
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
  DISPUTE_CATEGORY_LABELS,
  type DisputeItem,
  type DisputeStatus,
} from '../../types/dispute';

export interface DisputeStatusBannerProps {
  bookingId: number;
  fetchDisputes: (bookingId: number) => Promise<DisputeItem[]>;
  refreshTrigger?: number;
  isActiveJob?: boolean;
  pollIntervalMs?: number;
}

const STATUS_META: Record<
  DisputeStatus,
  {
    label: string;
    bgColor: string;
    borderColor: string;
    textColor: string;
    icon: React.ComponentProps<typeof Ionicons>['name'];
  }
> = {
  OPEN: {
    label: 'Report received',
    bgColor: '#FEF3C7',
    borderColor: '#FDE68A',
    textColor: '#92400E',
    icon: 'time-outline',
  },
  IN_REVIEW: {
    label: 'In review',
    bgColor: '#EFF6FF',
    borderColor: '#BFDBFE',
    textColor: '#1E40AF',
    icon: 'search-outline',
  },
  RESOLVED: {
    label: 'Resolved',
    bgColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    textColor: '#065F46',
    icon: 'checkmark-circle-outline',
  },
  REJECTED: {
    label: 'Rejected',
    bgColor: '#FEF2F2',
    borderColor: '#FECACA',
    textColor: '#991B1B',
    icon: 'close-circle-outline',
  },
};

function getStatusPriority(status: DisputeStatus): number {
  if (status === 'OPEN' || status === 'IN_REVIEW') {
    return 0;
  }
  return 1;
}

export default function DisputeStatusBanner({
  bookingId,
  fetchDisputes,
  refreshTrigger = 0,
  isActiveJob = false,
  pollIntervalMs = 15000,
}: DisputeStatusBannerProps) {
  const { user } = useAuth();
  const contextKey = `${user?.id ?? 'anon'}:${bookingId}`;

  const [disputeState, setDisputeState] = useState<{
    contextKey: string;
    items: DisputeItem[];
  }>({ contextKey, items: [] });

  const mountedRef = useRef(true);
  const requestInFlightRef = useRef(false);
  const pendingRefreshRef = useRef(false);
  const activeContextRef = useRef(contextKey);
  const requestIdRef = useRef(0);
  const loadDisputesRef = useRef<() => Promise<void>>(() => Promise.resolve());

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    activeContextRef.current = contextKey;
    requestIdRef.current += 1;
    requestInFlightRef.current = false;
    pendingRefreshRef.current = false;
  }, [contextKey]);

  const loadDisputes = useCallback(async () => {
    if (!Number.isSafeInteger(bookingId) || bookingId <= 0) {
      return;
    }

    if (requestInFlightRef.current) {
      pendingRefreshRef.current = true;
      return;
    }

    const targetContext = contextKey;
    const currentRequestId = ++requestIdRef.current;
    requestInFlightRef.current = true;

    try {
      const items = await fetchDisputes(bookingId);
      if (
        !mountedRef.current ||
        activeContextRef.current !== targetContext ||
        requestIdRef.current !== currentRequestId
      ) {
        return;
      }
      setDisputeState({ contextKey: targetContext, items });
    } catch {
      // Do not block normal booking functionality if GET disputes fails.
    } finally {
      if (requestIdRef.current === currentRequestId) {
        requestInFlightRef.current = false;
        if (
          pendingRefreshRef.current &&
          mountedRef.current &&
          activeContextRef.current === targetContext
        ) {
          pendingRefreshRef.current = false;
          void loadDisputesRef.current();
        }
      }
    }
  }, [bookingId, contextKey, fetchDisputes]);

  useEffect(() => {
    loadDisputesRef.current = loadDisputes;
  }, [loadDisputes]);

  useEffect(() => {
    const run = async () => {
      await loadDisputes();
    };
    void run();
  }, [loadDisputes, refreshTrigger]);

  useFocusEffect(
    useCallback(() => {
      void loadDisputes();
    }, [loadDisputes])
  );

  useEffect(() => {
    if (!isActiveJob || !Number.isFinite(bookingId) || bookingId <= 0) {
      return;
    }

    const timer = setInterval(() => {
      void loadDisputes();
    }, pollIntervalMs);

    return () => clearInterval(timer);
  }, [bookingId, isActiveJob, loadDisputes, pollIntervalMs]);

  const sortedDisputes = useMemo(() => {
    const disputes =
      disputeState.contextKey === contextKey ? disputeState.items : [];
    if (disputes.length === 0) {
      return [];
    }
    return [...disputes].sort((a, b) => {
      const priorityDiff =
        getStatusPriority(a.status) - getStatusPriority(b.status);
      if (priorityDiff !== 0) {
        return priorityDiff;
      }
      return (
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    });
  }, [contextKey, disputeState]);

  if (sortedDisputes.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      {sortedDisputes.map((item) => {
        const meta = STATUS_META[item.status] ?? STATUS_META.OPEN;
        const categoryLabel =
          DISPUTE_CATEGORY_LABELS[item.category] ?? item.category;
        const hasResolution =
          (item.status === 'RESOLVED' || item.status === 'REJECTED') &&
          Boolean(item.resolution?.trim());

        return (
          <View
            key={item.id}
            style={[
              styles.card,
              {
                backgroundColor: meta.bgColor,
                borderColor: meta.borderColor,
              },
            ]}
          >
            <View style={styles.headerRow}>
              <View style={styles.statusRow}>
                <Ionicons name={meta.icon} size={16} color={meta.textColor} />
                <Text style={[styles.statusText, { color: meta.textColor }]}>
                  {meta.label}
                </Text>
              </View>
              <Text style={[styles.categoryText, { color: meta.textColor }]}>
                {categoryLabel}
              </Text>
            </View>

            <Text style={styles.descriptionText} numberOfLines={3}>
              {item.description}
            </Text>

            {hasResolution ? (
              <View style={styles.resolutionBox}>
                <Text style={styles.resolutionLabel}>Admin resolution:</Text>
                <Text style={styles.resolutionText}>{item.resolution}</Text>
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.xs,
    marginBottom: SPACING.md,
  },
  card: {
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.sm,
    gap: SPACING.xs,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.xs,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.bold,
  },
  categoryText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.medium,
  },
  descriptionText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.text,
    lineHeight: 18,
  },
  resolutionBox: {
    marginTop: 2,
    paddingTop: SPACING.xs,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.08)',
  },
  resolutionLabel: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },
  resolutionText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    lineHeight: 17,
    marginTop: 2,
  },
});
