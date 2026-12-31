import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { customerCatalogService } from '../services/customerCatalogService';
import { getErrorMessage } from '../utils/apiError';
import {
  buildHelperDiscoveryContextKey,
  buildHelperDiscoveryParams,
  type HelperDiscoveryBookingType,
} from '../utils/bookingHelperDiscovery';
import type { EligibleHelper } from '../types/customer';

export interface UseBookingHelperDiscoveryOptions {
  categoryId: number;
  taskId: number | null;
  latitude: number;
  longitude: number;
  bookingType: HelperDiscoveryBookingType;
  scheduledAt: string | null;
  estimatedHours: number;
  enabled?: boolean;
}

export function useBookingHelperDiscovery(
  options: UseBookingHelperDiscoveryOptions
) {
  const {
    categoryId,
    taskId,
    latitude,
    longitude,
    bookingType,
    scheduledAt,
    estimatedHours,
    enabled = true,
  } = options;

  const [eligibleHelpers, setEligibleHelpers] = useState<EligibleHelper[]>([]);
  const [eligibleHelpersContextKey, setEligibleHelpersContextKey] = useState<
    string | null
  >(null);
  const [helpersPage, setHelpersPage] = useState(0);
  const [hasMoreHelpers, setHasMoreHelpers] = useState(false);
  const [isLoadingHelpers, setIsLoadingHelpers] = useState(false);
  const [isLoadingMoreHelpers, setIsLoadingMoreHelpers] = useState(false);
  const [helpersError, setHelpersError] = useState('');
  const [loadMoreHelpersError, setLoadMoreHelpersError] = useState('');

  const requestIdRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  const currentContextKey = useMemo(
    () =>
      buildHelperDiscoveryContextKey({
        categoryId,
        taskId,
        latitude,
        longitude,
        bookingType,
        scheduledAt,
        estimatedHours,
      }),
    [
      categoryId,
      taskId,
      latitude,
      longitude,
      bookingType,
      scheduledAt,
      estimatedHours,
    ]
  );

  const fetchHelpers = useCallback(
    async (targetPage: number) => {
      if (!enabled) return;
      const params = buildHelperDiscoveryParams(
        {
          categoryId,
          taskId,
          latitude,
          longitude,
          bookingType,
          scheduledAt,
          estimatedHours,
        },
        targetPage,
        20
      );

      if (!params || !currentContextKey) {
        abortControllerRef.current?.abort();
        setEligibleHelpers([]);
        setEligibleHelpersContextKey(null);
        setHelpersPage(0);
        setHasMoreHelpers(false);
        setHelpersError('');
        setLoadMoreHelpersError('');
        setIsLoadingHelpers(false);
        setIsLoadingMoreHelpers(false);
        return;
      }

      if (targetPage === 0) {
        abortControllerRef.current?.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;
      const reqId = ++requestIdRef.current;

      if (targetPage > 0) {
        setIsLoadingMoreHelpers(true);
        setLoadMoreHelpersError('');
      } else {
        setIsLoadingHelpers(true);
        setHelpersError('');
        setLoadMoreHelpersError('');
      }

      try {
        const res = await customerCatalogService.discoverEligibleHelpers(
          params,
          { signal: controller.signal }
        );
        if (reqId !== requestIdRef.current) return;

        setHelpersPage(res.page);
        setHasMoreHelpers(!res.last);
        setEligibleHelpersContextKey(currentContextKey);

        if (targetPage === 0) {
          setEligibleHelpers(res.content);
        } else {
          setEligibleHelpers((prev) => [...prev, ...res.content]);
        }
      } catch (err) {
        if (controller.signal.aborted || reqId !== requestIdRef.current) return;
        const msg = getErrorMessage(err);
        if (targetPage > 0) {
          setLoadMoreHelpersError(msg);
        } else {
          setHelpersError(msg);
        }
      } finally {
        if (reqId === requestIdRef.current) {
          setIsLoadingHelpers(false);
          setIsLoadingMoreHelpers(false);
        }
      }
    },
    [
      enabled,
      categoryId,
      taskId,
      latitude,
      longitude,
      bookingType,
      scheduledAt,
      estimatedHours,
      currentContextKey,
    ]
  );

  useEffect(() => {
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (!cancelled) {
        void fetchHelpers(0);
      }
    });
    return () => {
      cancelled = true;
      abortControllerRef.current?.abort();
    };
  }, [fetchHelpers]);

  const loadMoreHelpers = useCallback(() => {
    if (isLoadingHelpers || isLoadingMoreHelpers || !hasMoreHelpers) return;
    void fetchHelpers(helpersPage + 1);
  }, [
    isLoadingHelpers,
    isLoadingMoreHelpers,
    hasMoreHelpers,
    helpersPage,
    fetchHelpers,
  ]);

  const retryHelpers = useCallback(() => {
    void fetchHelpers(0);
  }, [fetchHelpers]);

  return {
    currentContextKey,
    eligibleHelpers,
    eligibleHelpersContextKey,
    hasMoreHelpers,
    isLoadingHelpers,
    isLoadingMoreHelpers,
    helpersError,
    loadMoreHelpersError,
    loadMoreHelpers,
    retryHelpers,
  };
}
