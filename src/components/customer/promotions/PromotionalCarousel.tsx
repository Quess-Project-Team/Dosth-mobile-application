import React, {
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';

import {
    AccessibilityInfo,
    ActivityIndicator,
    AppState,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import type {
    LayoutChangeEvent,
    NativeScrollEvent,
    NativeSyntheticEvent,
} from 'react-native';

import { PromotionalBanner } from './PromotionalBanner';

import type {
    PromotionalBannerState,
    PromotionAction,
    PromotionPlacement,
} from '../../../types/dynamicPromotions';

import {
    getActivePromotionalBanners,
} from '../../../utils/dynamicPromotionValidation';

interface PromotionalCarouselProps {
    state: PromotionalBannerState;
    placement?: PromotionPlacement;
    onAction: (action: PromotionAction) => void;
    onRetry?: () => void;
    autoPlay?: boolean;
    disabled?: boolean;
}

const ROTATION_INTERVAL = 5000;
const AVAILABILITY_INTERVAL = 1000;

export function PromotionalCarousel({
    state,
    placement = 'CUSTOMER_HOME',
    onAction,
    onRetry,
    autoPlay = true,
    disabled = false,
}: PromotionalCarouselProps) {
    const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

    const [containerWidth, setContainerWidth] =
        useState(0);

    const [activeIndex, setActiveIndex] =
        useState(0);

    const [now, setNow] =
        useState(() => Date.now());

    const [isInteracting, setIsInteracting] =
        useState(false);

    const [isPaused, setIsPaused] =
        useState(false);

    const [reduceMotion, setReduceMotion] =
        useState(true);

    const [screenReaderEnabled, setScreenReaderEnabled] =
        useState(true);

    const [isForeground, setIsForeground] =
        useState(
            () => AppState.currentState === 'active'
        );

    const interactionTimer = useRef<
        ReturnType<typeof setTimeout> | null
    >(null);

    const banners = useMemo(
        () =>
            state.status === 'READY'
                ? getActivePromotionalBanners(
                    state.items,
                    placement,
                    now
                )
                : [],
        [state, placement, now]
    );

    const bannerCount = banners.length;

    const bannerKey = JSON.stringify(
        banners.map(banner => banner.id)
    );

    const currentIndex = Math.min(
        activeIndex,
        Math.max(0, bannerCount - 1)
    );

    // Track promotion availability.
    useEffect(() => {
        if (
            state.status !== 'READY' ||
            !isForeground
        ) {
            return;
        }

        const initialTimer = setTimeout(
            () => setNow(Date.now()),
            0
        );

        const timer = setInterval(
            () => setNow(Date.now()),
            AVAILABILITY_INTERVAL
        );

        return () => {
            clearTimeout(initialTimer);
            clearInterval(timer);
        };
    }, [state.status, isForeground]);

    // Respect accessibility preferences.
    useEffect(() => {
        let mounted = true;

        AccessibilityInfo.isReduceMotionEnabled()
            .then(value => {
                if (mounted) {
                    setReduceMotion(value);
                }
            })
            .catch(() => { });

        AccessibilityInfo.isScreenReaderEnabled()
            .then(value => {
                if (mounted) {
                    setScreenReaderEnabled(value);
                }
            })
            .catch(() => { });

        const motionSubscription =
            AccessibilityInfo.addEventListener(
                'reduceMotionChanged',
                setReduceMotion
            );

        const readerSubscription =
            AccessibilityInfo.addEventListener(
                'screenReaderChanged',
                setScreenReaderEnabled
            );

        return () => {
            mounted = false;
            motionSubscription.remove();
            readerSubscription.remove();
        };
    }, []);

    // Stop rotation while the application
    // is running in the background.
    useEffect(() => {
        const subscription =
            AppState.addEventListener(
                'change',
                nextState => {
                    setIsForeground(
                        nextState === 'active'
                    );

                    if (nextState === 'active') {
                        setNow(Date.now());
                    }
                }
            );

        return () => subscription.remove();
    }, []);

    // Reset when the available banners
    // or measured container width change.
    useEffect(() => {
        const timer = setTimeout(() => {
            setActiveIndex(0);

            scrollRef.current?.scrollTo({
                x: 0,
                y: 0,
                animated: false,
            });
        }, 0);

        return () => clearTimeout(timer);
    }, [bannerKey, containerWidth]);

    // Automatic banner rotation.
    useEffect(() => {
        if (
            !autoPlay ||
            disabled ||
            isPaused ||
            reduceMotion ||
            screenReaderEnabled ||
            !isForeground ||
            isInteracting ||
            bannerCount <= 1 ||
            containerWidth <= 0
        ) {
            return;
        }

        const timer = setTimeout(() => {
            const nextIndex =
                (currentIndex + 1) % bannerCount;

            scrollRef.current?.scrollTo({
                x: nextIndex * containerWidth,
                y: 0,
                animated: nextIndex !== 0,
            });

            setActiveIndex(nextIndex);
        }, ROTATION_INTERVAL);

        return () => clearTimeout(timer);
    }, [
        autoPlay,
        disabled,
        isPaused,
        reduceMotion,
        screenReaderEnabled,
        isForeground,
        isInteracting,
        bannerCount,
        containerWidth,
        currentIndex,
        bannerKey,
    ]);

    // Clean up interaction timers.
    useEffect(() => {
        return () => {
            if (interactionTimer.current) {
                clearTimeout(
                    interactionTimer.current
                );
            }
        };
    }, []);

    const handleLayout = (
        event: LayoutChangeEvent
    ) => {
        const width =
            event.nativeEvent.layout.width;

        if (
            Number.isFinite(width) &&
            width > 0
        ) {
            setContainerWidth(width);
        }
    };

    const beginInteraction = () => {
        if (interactionTimer.current) {
            clearTimeout(
                interactionTimer.current
            );

            interactionTimer.current = null;
        }

        setIsInteracting(true);
    };

    const finishInteraction = () => {
        if (interactionTimer.current) {
            clearTimeout(
                interactionTimer.current
            );
        }

        interactionTimer.current =
            setTimeout(() => {
                setIsInteracting(false);
                interactionTimer.current = null;
            }, ROTATION_INTERVAL);
    };

    const updateScrollIndex = (
        event: NativeSyntheticEvent<
            NativeScrollEvent
        >
    ) => {
        if (
            containerWidth <= 0 ||
            bannerCount === 0
        ) {
            return;
        }

        const offset =
            event.nativeEvent.contentOffset.x;

        const nextIndex = Math.max(
            0,
            Math.min(
                bannerCount - 1,
                Math.round(
                    offset / containerWidth
                )
            )
        );

        setActiveIndex(nextIndex);
    };

    const handleScrollEnd = (
        event: NativeSyntheticEvent<
            NativeScrollEvent
        >
    ) => {
        updateScrollIndex(event);
        finishInteraction();
    };

    const navigateToBanner = (
        index: number
    ) => {
        if (
            disabled ||
            containerWidth <= 0 ||
            index < 0 ||
            index >= bannerCount
        ) {
            return;
        }

        beginInteraction();

        scrollRef.current?.scrollTo({
            x: index * containerWidth,
            y: 0,
            animated: !reduceMotion,
        });

        setActiveIndex(index);
        finishInteraction();
    };

    if (state.status === 'IDLE') {
        return null;
    }

    if (state.status === 'LOADING') {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator
                    size="small"
                    color="#392276"
                />

                <Text
                    style={styles.statusText}
                    accessibilityLiveRegion="polite"
                >
                    Loading promotions...
                </Text>
            </View>
        );
    }

    if (state.status === 'ERROR') {
        return (
            <View style={styles.errorContainer}>
                <Text style={styles.statusText}>
                    Promotions are currently unavailable.
                </Text>

                {!!onRetry && (
                    <Pressable
                        onPress={onRetry}
                        disabled={disabled}
                        accessibilityRole="button"
                        accessibilityState={{ disabled }}
                        style={styles.retryButton}
                    >
                        <Text style={styles.retryText}>
                            Try again
                        </Text>
                    </Pressable>
                )}
            </View>
        );
    }

    if (bannerCount === 0) {
        return null;
    }

    const showPlaybackControl =
        autoPlay &&
        !reduceMotion &&
        !screenReaderEnabled &&
        bannerCount > 1;

    return (
        <View
            style={styles.container}
            onLayout={handleLayout}
        >
            {containerWidth > 0 && (
                <ScrollView
                    ref={scrollRef}
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    scrollEnabled={
                        bannerCount > 1 && !disabled
                    }
                    bounces={false}
                    decelerationRate="fast"
                    snapToInterval={containerWidth}
                    snapToAlignment="start"
                    onScrollBeginDrag={beginInteraction}
                    onScrollEndDrag={handleScrollEnd}
                    onMomentumScrollEnd={handleScrollEnd}
                    onScroll={updateScrollIndex}
                    scrollEventThrottle={32}
                    keyboardShouldPersistTaps="handled"
                >
                    {banners.map((banner, index) => (
                        <View
                            key={banner.id}
                            style={{
                                width: containerWidth,
                            }}
                            accessibilityElementsHidden={
                                index !== currentIndex
                            }
                            importantForAccessibility={
                                index === currentIndex
                                    ? 'auto'
                                    : 'no-hide-descendants'
                            }
                        >
                            <PromotionalBanner
                                banner={banner}
                                onAction={onAction}
                                disabled={disabled}
                            />
                        </View>
                    ))}
                </ScrollView>
            )}

            {bannerCount > 1 && (
                <View style={styles.controls}>
                    <View style={styles.pagination}>
                        {banners.map((banner, index) => (
                            <Pressable
                                key={banner.id}
                                onPress={() =>
                                    navigateToBanner(index)
                                }
                                disabled={disabled}
                                accessibilityRole="button"
                                accessibilityLabel={
                                    `Promotion ${index + 1} ` +
                                    `of ${bannerCount}`
                                }
                                accessibilityState={{
                                    selected:
                                        index === currentIndex,
                                    disabled,
                                }}
                                style={styles.paginationButton}
                            >
                                <View
                                    style={[
                                        styles.dot,
                                        index === currentIndex &&
                                        styles.activeDot,
                                    ]}
                                />
                            </Pressable>
                        ))}
                    </View>

                    {showPlaybackControl && (
                        <Pressable
                            onPress={() =>
                                setIsPaused(previous => !previous)
                            }
                            disabled={disabled}
                            accessibilityRole="button"
                            accessibilityLabel={
                                isPaused
                                    ? 'Resume automatic promotions'
                                    : 'Pause automatic promotions'
                            }
                            accessibilityState={{ disabled }}
                            style={styles.playbackButton}
                        >
                            <Text style={styles.playbackText}>
                                {isPaused ? 'Play' : 'Pause'}
                            </Text>
                        </Pressable>
                    )}
                </View>
            )}
        </View>
    );
}

export default PromotionalCarousel;

const styles = StyleSheet.create({
    container: {
        width: '100%',
        minWidth: 0,
    },

    controls: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: 4,
    },

    pagination: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        flexWrap: 'wrap',
    },

    paginationButton: {
        minWidth: 44,
        minHeight: 48,
        alignItems: 'center',
        justifyContent: 'center',
    },

    dot: {
        width: 7,
        height: 7,
        borderRadius: 4,
        backgroundColor: '#CFC5E0',
    },

    activeDot: {
        width: 22,
        height: 7,
        backgroundColor: '#392276',
    },

    playbackButton: {
        minHeight: 48,
        minWidth: 48,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 8,
    },

    playbackText: {
        color: '#392276',
        fontSize: 12,
        fontWeight: '600',
    },

    loadingContainer: {
        minHeight: 100,
        backgroundColor: '#F5F2FA',
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        gap: 8,
    },

    errorContainer: {
        backgroundColor: '#F5F2FA',
        borderRadius: 16,
        padding: 16,
        alignItems: 'center',
        gap: 8,
    },

    statusText: {
        color: '#625B71',
        fontSize: 13,
        textAlign: 'center',
    },

    retryButton: {
        minHeight: 48,
        justifyContent: 'center',
        paddingHorizontal: 16,
    },

    retryText: {
        color: '#392276',
        fontSize: 14,
        fontWeight: '700',
    },
});