import React, { useMemo, useState } from 'react';
import { COLORS, FONT_WEIGHT } from '../../constants/theme';
import {
    Pressable,
    ScrollView,
    Text,
    View,
} from 'react-native';
import { styles } from '../../styles/customer/customerCleaningHelpers.styles';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { platformAlert } from '../../utils/platformAlert';
import { releaseNavigationFocus } from '../../utils/navigationFocus';

type SortOption =
    | 'top-rated'
    | 'nearest'
    | 'available';

type Helper = {
    id: string;
    name: string;
    initials: string;
    rating: number;
    reviews: number;
    experience: number;
    distanceKm: number;
    services: string[];
    status: 'online' | 'busy';
    busyUntil?: string;
    introduction?: string;
    avatarBackground: string;
    avatarTextColor: string;
};

const HELPERS: Helper[] = [
    {
        id: 'ravi',
        name: 'Ravi K.',
        initials: 'RK',
        rating: 4.8,
        reviews: 126,
        experience: 3,
        distanceKm: 1.4,
        services: ['Cleaning', 'Errands'],
        status: 'online',
        introduction:
            '"Kitchens and bathrooms are my specialty. I bring my own supplies on request."',
        avatarBackground: '#D2E6E3',
        avatarTextColor: '#115E59',
    },
    {
        id: 'meena',
        name: 'Meena S.',
        initials: 'MS',
        rating: 4.9,
        reviews: 88,
        experience: 5,
        distanceKm: 2.2,
        services: ['Cleaning'],
        status: 'online',
        introduction:
            '"Deep cleaning, move-in and move-out. Careful with fragile items."',
        avatarBackground: '#E8DEF4',
        avatarTextColor: '#4C2886',
    },
    {
        id: 'suresh',
        name: 'Suresh N.',
        initials: 'SN',
        rating: 4.7,
        reviews: 64,
        experience: 2,
        distanceKm: 3.1,
        services: ['Cleaning', 'Errands'],
        status: 'busy',
        busyUntil: '6 PM',
        avatarBackground: '#FAE5C9',
        avatarTextColor: '#81500D',
    },
];

const SORT_OPTIONS: {
    value: SortOption;
    label: string;
}[] = [
        { value: 'top-rated', label: 'Top rated' },
        { value: 'nearest', label: 'Nearest' },
        { value: 'available', label: 'Available now' },
    ];

export default function CleaningHelpersScreen() {
    const bookingParams = useLocalSearchParams<{
        service?: string;
        tasks?: string;
        bookingType?: string;
        address?: string;
        estimatedHours?: string;
        estimatedTotal?: string;
        scheduledDate?: string;
        scheduledTime?: string;
    }>();
    const [selectedSort, setSelectedSort] =
        useState<SortOption>('top-rated');


    const visibleHelpers = useMemo(() => {
        const result = [...HELPERS];

        if (selectedSort === 'top-rated') {
            return result.sort((a, b) => b.rating - a.rating);
        }

        if (selectedSort === 'nearest') {
            return result.sort(
                (a, b) => a.distanceKm - b.distanceKm
            );
        }

        if (selectedSort === 'available') {
            return result
                .filter((helper) => helper.status === 'online')
                .sort((a, b) => b.rating - a.rating);
        }

        return result;
    }, [selectedSort]);

    const handleBack = () => {
        releaseNavigationFocus();

        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace('/customer/(tabs)');
        }
    };

    const handleMatchHelper = () => {
        releaseNavigationFocus();

        router.push({
            pathname: '/customer/finding-helper',
            params: {
                service: bookingParams.service ?? 'Cleaning',
                tasks: bookingParams.tasks ?? '',
                bookingType: bookingParams.bookingType ?? 'NOW',
                address: bookingParams.address ?? '',
                estimatedHours: bookingParams.estimatedHours ?? '2',
                estimatedTotal: bookingParams.estimatedTotal ?? '600',
                ...(bookingParams.bookingType === 'SCHEDULE'
                    ? {
                        scheduledDate: bookingParams.scheduledDate ?? '',
                        scheduledTime: bookingParams.scheduledTime ?? '',
                    }
                    : {}),
            },
        });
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
                    {/* Page heading */}
                    <View style={styles.headingRow}>
                        <Pressable
                            onPress={handleBack}
                            accessibilityRole="button"
                            accessibilityLabel="Go back"
                            style={styles.backButton}
                        >
                            <Ionicons
                                name="chevron-back"
                                size={23}
                                color="#392276"
                            />
                        </Pressable>

                        <View style={styles.headingText}>
                            <Text style={styles.title}>
                                Cleaning helpers
                            </Text>

                            <Text style={styles.subtitle}>
                                Near 12 Sample Street · ₹300 / hour
                            </Text>
                        </View>
                    </View>

                    {/* Sorting controls */}
                    <View style={styles.filters}>
                        {SORT_OPTIONS.map((option) => {
                            const isSelected =
                                selectedSort === option.value;

                            return (
                                <Pressable
                                    key={option.value}
                                    style={[
                                        styles.filterButton,
                                        isSelected && styles.filterSelected,
                                    ]}
                                    onPress={() =>
                                        setSelectedSort(option.value)
                                    }
                                    accessibilityRole="button"
                                    accessibilityState={{
                                        selected: isSelected,
                                    }}
                                >
                                    <Text
                                        style={[
                                            styles.filterText,
                                            isSelected &&
                                            styles.filterSelectedText,
                                        ]}
                                    >
                                        {option.label}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>

                    {/* Helper cards */}
                    <View style={styles.helperList}>
                        {visibleHelpers.map((helper) => (

                            <Pressable
                                key={helper.id}
                                style={styles.helperCard}
                                onPress={() => {
                                    releaseNavigationFocus();

                                    router.push({
                                        pathname: '/customer/helper-profile',
                                        params: {
                                            helperId: helper.id,
                                        },
                                    });
                                }}
                                accessibilityRole="button"
                                accessibilityLabel={`View ${helper.name}'s profile`}
                            >

                                <View style={styles.helperTop}>
                                    <View
                                        style={[
                                            styles.avatar,
                                            {
                                                backgroundColor:
                                                    helper.avatarBackground,
                                            },
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.avatarText,
                                                {
                                                    color:
                                                        helper.avatarTextColor,
                                                },
                                            ]}
                                        >
                                            {helper.initials}
                                        </Text>
                                    </View>

                                    <View style={styles.helperInfo}>
                                        <Text style={styles.helperName}>
                                            {helper.name}
                                        </Text>

                                        <Text style={styles.helperMeta}>
                                            ★ {helper.rating.toFixed(1)}
                                            {' '}({helper.reviews} reviews)
                                            {' · '}
                                            {helper.experience} yrs experience
                                        </Text>

                                        <Text style={styles.helperMeta}>
                                            {helper.distanceKm.toFixed(1)}
                                            {' km away · '}
                                            {helper.services.join(', ')}
                                        </Text>
                                    </View>

                                    <View
                                        style={[
                                            styles.statusBadge,
                                            helper.status === 'online'
                                                ? styles.onlineBadge
                                                : styles.busyBadge,
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.statusText,
                                                helper.status === 'online'
                                                    ? styles.onlineText
                                                    : styles.busyText,
                                            ]}
                                        >
                                            {helper.status === 'online'
                                                ? 'Online'
                                                : `Busy until ${helper.busyUntil}`}
                                        </Text>
                                    </View>
                                </View>

                                {helper.introduction ? (
                                    <Text style={styles.introduction}>
                                        {helper.introduction}
                                    </Text>
                                ) : null}
                            </Pressable>
                        ))}
                    </View>
                </ScrollView>

                {/* Fixed bottom matching action */}
                <View style={styles.footer}>
                    <Pressable
                        style={styles.matchButton}
                        onPress={handleMatchHelper}
                        accessibilityRole="button"
                        accessibilityLabel="Match me with the best helper"
                    >
                        <Text style={styles.matchText}>
                            Match me with the best helper
                        </Text>
                    </Pressable>

                    <Text style={styles.footerDescription}>
                        Not sure who to pick? We send your request
                        to nearby helpers and the first to accept
                        gets the job.
                    </Text>
                </View>
            </View>
        </SafeAreaView>
    );
}