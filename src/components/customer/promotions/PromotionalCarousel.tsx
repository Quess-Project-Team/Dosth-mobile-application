import { Ionicons } from '@expo/vector-icons';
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
    Platform,
    Animated,
} from 'react-native';

import type {
    LayoutChangeEvent,
    NativeScrollEvent,
    NativeSyntheticEvent,
    ViewStyle,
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
import {
    getPromotionalCarouselLayout,
} from '../../../utils/promotionalCarouselLayout';

interface PromotionalCarouselProps {
    state: PromotionalBannerState;
    placement?: PromotionPlacement;
    onAction: (action: PromotionAction) => void;
    onRetry?: () => void;
    autoPlay?: boolean;
    disabled?: boolean;
}

const ROTATION_INTERVAL = 2000;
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
    // A copy of the first slide at the end lets the loop keep moving forward.
    const slides = bannerCount > 1 ? [...banners, banners[0]] : banners;
    // True while a pointer hovers over, or a finger rests on, the banner.
    const [isHeld, setIsHeld] = useState(false);
    const [showArrows, setShowArrows] = useState(false);

    // The text stays in place: fade the old one out, then the new one in.
    const [textOpacity] = useState(() => new Animated.Value(1));
    const [textIndex, setTextIndex] = useState(0);
    const nextTextIndex = Math.min(activeIndex, Math.max(0, bannerCount - 1));
    useEffect(() => {
        const timing = (toValue: number) =>
            Animated.timing(textOpacity, { toValue, duration: 220, useNativeDriver: true });
        const out = timing(0);
        out.start(({ finished }) => {
            if (!finished) return;
            setTextIndex(nextTextIndex);
            timing(1).start();
        });
        return () => out.stop();
    }, [nextTextIndex, textOpacity]);

    // Arrows show on hover. On touch screens they linger long enough to tap.
    useEffect(() => {
        const delay = !isHeld && Platform.OS !== 'web' ? 2000 : 0;
        const timer = setTimeout(() => setShowArrows(isHeld), delay);
        return () => clearTimeout(timer);
    }, [isHeld]);
    const carouselLayout = getPromotionalCarouselLayout(containerWidth);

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
                // The web version always answers true, so ignore it there.
                if (mounted && Platform.OS !== 'web') {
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
            isHeld ||
            bannerCount <= 1 ||
            containerWidth <= 0
        ) {
            return;
        }

        const timer = setTimeout(() => {
            const nextIndex = currentIndex + 1;

            scrollRef.current?.scrollTo({
                x: nextIndex * containerWidth,
                y: 0,
                animated: true,
            });

            setActiveIndex(nextIndex % bannerCount);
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
        isHeld,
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

        setIsInteracting(false);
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

        // Arrived on the copy: jump back to the real first slide unseen.
        if (bannerCount > 1 && offset >= bannerCount * containerWidth - 1) {
            scrollRef.current?.scrollTo({ x: 0, y: 0, animated: false });
        }

        setActiveIndex(
            Math.max(0, Math.round(offset / containerWidth)) % bannerCount
        );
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

    const showPrevious = () =>
        navigateToBanner((currentIndex - 1 + bannerCount) % bannerCount);

    // Moves forward, including onto the copy after the last slide.
    const showNext = () => {
        if (disabled || containerWidth <= 0) return;
        scrollRef.current?.scrollTo({
            x: (currentIndex + 1) * containerWidth,
            y: 0,
            animated: !reduceMotion,
        });
        setActiveIndex((currentIndex + 1) % bannerCount);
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
            // The key makes web attach onLayout to a new node after loading.
            key="carousel"
            onLayout={handleLayout}
            onPointerEnter={() => setIsHeld(true)}
            onPointerLeave={() => setIsHeld(false)}
            onTouchStart={() => setIsHeld(true)}
            onTouchEnd={() => setIsHeld(false)}
            onTouchCancel={() => setIsHeld(false)}
        >
            <View style={styles.viewport}>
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
                snapToInterval={carouselLayout.snapInterval}
                snapToAlignment="start"
                onScrollBeginDrag={beginInteraction}
                onScrollEndDrag={handleScrollEnd}
                onMomentumScrollEnd={handleScrollEnd}
                onScroll={updateScrollIndex}
                scrollEventThrottle={32}
                keyboardShouldPersistTaps="handled"
            >
                {slides.map((banner, index) => (
                    <View
                        key={`${banner.id}-${index}`}
                        style={{
                            width: carouselLayout.pageWidth,
                        }}
                        accessibilityElementsHidden={
                            index % bannerCount !== currentIndex
                        }
                        importantForAccessibility={
                            index % bannerCount === currentIndex
                                ? 'auto'
                                : 'no-hide-descendants'
                        }
                    >
                        <PromotionalBanner
                            layer="image"
                            banner={banner}
                            onAction={onAction}
                            disabled={disabled}
                        />
                    </View>
                ))}
            </ScrollView>

            <View style={styles.fade} pointerEvents="none" />
            {!!banners[textIndex] && (
                <Animated.View
                    style={[styles.textOverlay, { opacity: textOpacity }]}
                    pointerEvents="box-none"
                >
                    <PromotionalBanner
                        layer="text"
                        banner={banners[textIndex]}
                        onAction={onAction}
                        disabled={disabled}
                    />
                </Animated.View>
            )}

            {bannerCount > 1 && (
                <>
                    <Pressable
                        onPress={showPrevious}
                        disabled={disabled}
                        accessibilityRole="button"
                        accessibilityLabel="Previous promotion"
                        hitSlop={8}
                        style={[styles.arrow, styles.arrowLeft, !showArrows && styles.arrowHidden]}
                    >
                        <Ionicons name="chevron-back" size={18} color="#FFFFFF" />
                    </Pressable>
                    <Pressable
                        onPress={showNext}
                        disabled={disabled}
                        accessibilityRole="button"
                        accessibilityLabel="Next promotion"
                        hitSlop={8}
                        style={[styles.arrow, styles.arrowRight, !showArrows && styles.arrowHidden]}
                    >
                        <Ionicons name="chevron-forward" size={18} color="#FFFFFF" />
                    </Pressable>
                </>
            )}
            </View>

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

const FADE = 'linear-gradient(90deg, rgba(255,216,90,0.9) 0%, rgba(255,222,110,0.8) 28%, rgba(255,230,140,0.6) 48%, rgba(255,237,170,0.38) 65%, rgba(255,243,200,0.18) 80%, rgba(255,248,220,0.05) 91%, rgba(255,250,230,0) 100%)';

const styles = StyleSheet.create({
    // A fixed cream-yellow fade behind the text.
    fade: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: 0,
        width: '68%',
        ...(Platform.select({
            web: { backgroundImage: FADE },
            default: { experimental_backgroundImage: FADE },
        }) as ViewStyle),
    },
    textOverlay: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 },
    arrow: {
        position: 'absolute',
        top: '50%',
        marginTop: -16,
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(21,22,41,0.45)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    arrowLeft: { left: 4 },
    arrowRight: { right: 4 },
    viewport: { borderRadius: 16, overflow: 'hidden' },
    arrowHidden: { opacity: 0, pointerEvents: 'none' },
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
