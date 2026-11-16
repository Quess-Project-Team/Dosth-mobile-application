
import React from 'react';

import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import {
    COLORS,
    FONT_WEIGHT,
} from '../../constants/theme';

import { releaseNavigationFocus } from '../../utils/navigationFocus';
// import { platformAlert } from '../../utils/platformAlert';

// Page 13 — Reusable Helper Profile
// Frontend demonstration data.
// Actual details, verification, photos and reviews
// will be supplied through backend APIs.

type HelperId = 'ravi' | 'meena' | 'suresh';

type HelperProfile = {
    id: HelperId;
    name: string;
    initials: string;
    services: string;
    joined?: string;
    rating: string;
    jobs?: string;
    experience: string;
    onTime?: string;
    hourlyRate: number;
    about?: string;
    skills: string[];
    languages: string[];
    serviceArea?: string;
    availability: string;
    idVerified?: boolean;
    addressVerified?: boolean;
    hasWorkSamples: boolean;
    hasSampleReviews: boolean;
    avatarBackground: string;
    avatarTextColor: string;
};

const HELPER_PROFILES: Record<HelperId, HelperProfile> = {
    ravi: {
        id: 'ravi',
        name: 'Ravi K.',
        initials: 'RK',
        services: 'Cleaning, Errands',
        joined: 'Mar 2025',
        rating: '4.8',
        jobs: '126',
        experience: '3 yrs',
        onTime: '98%',
        hourlyRate: 300,
        about:
            'Kitchens and bathrooms are my specialty. ' +
            'I work carefully, bring my own supplies on ' +
            'request and always confirm the task list ' +
            'before I start.',
        skills: [
            'Kitchen cleaning',
            'Bathroom cleaning',
            'Deep cleaning',
            'Move-in cleaning',
            'Grocery runs',
        ],
        languages: ['Telugu', 'Hindi', 'English'],
        serviceArea: 'Within 5 km of Madhapur, Hyderabad',
        availability: 'Online',
        idVerified: true,
        addressVerified: true,
        hasWorkSamples: true,
        hasSampleReviews: true,
        avatarBackground: '#D2E6E3',
        avatarTextColor: '#115E59',
    },

    meena: {
        id: 'meena',
        name: 'Meena S.',
        initials: 'MS',
        services: 'Cleaning',
        rating: '4.9',
        experience: '5 yrs',
        hourlyRate: 300,
        about:
            'Deep cleaning, move-in and move-out. ' +
            'Careful with fragile items.',
        skills: [],
        languages: [],
        availability: 'Online',
        hasWorkSamples: false,
        hasSampleReviews: false,
        avatarBackground: '#E8DEF4',
        avatarTextColor: '#4C2886',
    },

    suresh: {
        id: 'suresh',
        name: 'Suresh N.',
        initials: 'SN',
        services: 'Cleaning, Errands',
        rating: '4.7',
        experience: '2 yrs',
        hourlyRate: 300,
        skills: [],
        languages: [],
        availability: 'Busy until 6 PM',
        hasWorkSamples: false,
        hasSampleReviews: false,
        avatarBackground: '#FAE5C9',
        avatarTextColor: '#81500D',
    },
};

// Sample gallery layout from Ravi's approved profile.
// Actual photos have not been supplied.
const WORK_SAMPLES = [
    {
        id: '1',
        label: 'Before',
        description: 'Kitchen deep clean',
        background: '#DCE9E6',
    },
    {
        id: '2',
        label: 'After',
        description: 'Kitchen deep clean',
        background: '#E4F0EC',
    },
    {
        id: '3',
        label: 'After',
        description: 'Bathroom tiles and fittings',
        background: '#DCEAE7',
    },
    {
        id: '4',
        label: 'After',
        description: 'Move-in cleaning, 2 BHK',
        background: '#E3EEEB',
    },
];

// Sample reviews from the approved Ravi profile.
const SAMPLE_REVIEWS = [
    {
        id: '1',
        name: 'Asha',
        service: 'Cleaning',
        date: '2 days ago',
        comment:
            'Very thorough and on time. The kitchen looked new.',
    },
    {
        id: '2',
        name: 'Karthik',
        service: 'Errands',
        date: '1 week ago',
        comment:
            'Polite and quick. Kept me updated throughout.',
        reply: 'Thank you, happy to help.',
    },
];

function ProfileChip({
    label,
}: {
    label: string;
}) {
    return (
        <View style={styles.chip}>
            <Text style={styles.chipText}>
                {label}
            </Text>
        </View>
    );
}

function ProfileStatistic({
    value,
    label,
}: {
    value?: string;
    label: string;
}) {
    return (
        <View style={styles.statItem}>
            <Text style={styles.statValue}>
                {value || '—'}
            </Text>

            <Text style={styles.statLabel}>
                {label}
            </Text>
        </View>
    );
}

function EmptyInformation({
    message,
}: {
    message: string;
}) {
    return (
        <Text style={styles.emptyInformation}>
            {message}
        </Text>
    );
}

export default function HelperProfileScreen() {
    const { helperId } = useLocalSearchParams<{
        helperId?: string;
    }>();

    // Direct preview defaults to Ravi.
    // Unknown helper IDs show a not-found state.
    const selectedId = helperId ?? 'ravi';

    const helper =
        selectedId === 'ravi' ||
            selectedId === 'meena' ||
            selectedId === 'suresh'
            ? HELPER_PROFILES[selectedId]
            : null;

    const handleBack = () => {
        releaseNavigationFocus();

        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace('/customer/cleaning-helpers');
        }
    };


    const handleAllReviews = () => {
        if (!helper) {
            return;
        }

        releaseNavigationFocus();

        router.push({
            pathname: '/customer/helper-reviews',
            params: {
                helperId: helper.id,
            },
        });
    };


    if (!helper) {
        return (
            <SafeAreaView
                style={styles.safeArea}
                edges={['top', 'bottom']}
            >
                <StatusBar style="dark" />

                <View style={styles.content}>
                    <View style={styles.navigation}>
                        <Pressable
                            style={styles.backButton}
                            onPress={handleBack}
                            accessibilityRole="button"
                            accessibilityLabel="Go back"
                        >
                            <Ionicons
                                name="chevron-back"
                                size={22}
                                color="#172024"
                            />
                        </Pressable>

                        <Text style={styles.pageHeading}>
                            Helper profile
                        </Text>
                    </View>

                    <View style={styles.card}>
                        <Text style={styles.sectionTitle}>
                            Helper not found
                        </Text>

                        <Text style={styles.bodyText}>
                            The selected helper profile is unavailable.
                        </Text>
                    </View>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView
            style={styles.safeArea}
            edges={['top', 'bottom']}
        >
            <StatusBar style="dark" />

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                {/* Page heading */}
                <View style={styles.navigation}>
                    <Pressable
                        style={styles.backButton}
                        onPress={handleBack}
                        accessibilityRole="button"
                        accessibilityLabel="Go back"
                    >
                        <Ionicons
                            name="chevron-back"
                            size={22}
                            color="#172024"
                        />
                    </Pressable>

                    <Text style={styles.pageHeading}>
                        Helper profile
                    </Text>
                </View>

                {/* Helper header */}
                <View style={styles.profileHeader}>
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
                                    color: helper.avatarTextColor,
                                },
                            ]}
                        >
                            {helper.initials}
                        </Text>
                    </View>

                    <View style={styles.profileDetails}>
                        <Text style={styles.helperName}>
                            {helper.name}
                        </Text>

                        <Text style={styles.profileSubtitle}>
                            {helper.services}
                            {helper.joined
                                ? ` · Joined ${helper.joined}`
                                : ''}
                        </Text>

                        <View style={styles.verificationRow}>
                            {helper.idVerified ? (
                                <View style={styles.verifiedBadge}>
                                    <Ionicons
                                        name="checkmark-circle"
                                        size={12}
                                        color="#15803D"
                                    />

                                    <Text style={styles.verifiedText}>
                                        ID verified
                                    </Text>
                                </View>
                            ) : null}

                            {helper.addressVerified ? (
                                <View style={styles.addressVerified}>
                                    <Text
                                        style={styles.addressVerifiedText}
                                    >
                                        Address verified
                                    </Text>
                                </View>
                            ) : null}

                            {!helper.idVerified &&
                                !helper.addressVerified ? (
                                <View style={styles.addressVerified}>
                                    <Text
                                        style={styles.addressVerifiedText}
                                    >
                                        {helper.availability}
                                    </Text>
                                </View>
                            ) : null}
                        </View>
                    </View>
                </View>

                {/* Four-column statistics — same for all helpers */}
                <View style={styles.statsCard}>
                    <ProfileStatistic
                        value={helper.rating}
                        label="Rating"
                    />

                    <ProfileStatistic
                        value={helper.jobs}
                        label="Jobs"
                    />

                    <ProfileStatistic
                        value={helper.experience}
                        label="Experience"
                    />

                    <ProfileStatistic
                        value={helper.onTime}
                        label="On time"
                    />
                </View>

                {/* About */}
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>
                        About
                    </Text>

                    {helper.about ? (
                        <Text style={styles.bodyText}>
                            {helper.about}
                        </Text>
                    ) : (
                        <EmptyInformation
                            message="About information is not available yet."
                        />
                    )}
                </View>

                {/* Skills, languages and service area */}
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>
                        Skills
                    </Text>

                    {helper.skills.length > 0 ? (
                        <View style={styles.chipRow}>
                            {helper.skills.map((skill) => (
                                <ProfileChip
                                    key={skill}
                                    label={skill}
                                />
                            ))}
                        </View>
                    ) : (
                        <EmptyInformation
                            message="Detailed skills are not available yet."
                        />
                    )}

                    <View style={styles.sectionDivider} />

                    <Text style={styles.sectionTitle}>
                        Languages
                    </Text>

                    {helper.languages.length > 0 ? (
                        <View style={styles.chipRow}>
                            {helper.languages.map((language) => (
                                <ProfileChip
                                    key={language}
                                    label={language}
                                />
                            ))}
                        </View>
                    ) : (
                        <EmptyInformation
                            message="Language information is not available yet."
                        />
                    )}

                    <View style={styles.sectionDivider} />

                    <Text style={styles.sectionTitle}>
                        Service area
                    </Text>

                    {helper.serviceArea ? (
                        <Text style={styles.bodyText}>
                            {helper.serviceArea}
                        </Text>
                    ) : (
                        <EmptyInformation
                            message="Service area details are not available yet."
                        />
                    )}
                </View>

                {/* Previous Work — same card for all profiles */}
                <View style={styles.card}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>
                            Previous work
                        </Text>

                        <Text style={styles.secondaryText}>
                            {helper.hasWorkSamples
                                ? '12 photos'
                                : 'No photos available'}
                        </Text>
                    </View>

                    {helper.hasWorkSamples ? (
                        <View style={styles.workGrid}>
                            {WORK_SAMPLES.map((work) => (
                                <View
                                    key={work.id}
                                    style={styles.workItem}
                                >
                                    <View
                                        style={[
                                            styles.workImage,
                                            {
                                                backgroundColor:
                                                    work.background,
                                            },
                                        ]}
                                    >
                                        <View style={styles.workLabel}>
                                            <Text
                                                style={styles.workLabelText}
                                            >
                                                {work.label}
                                            </Text>
                                        </View>
                                    </View>

                                    <Text
                                        style={styles.workDescription}
                                    >
                                        {work.description}
                                    </Text>
                                </View>
                            ))}
                        </View>
                    ) : (
                        <View style={styles.emptyGallery}>
                            <Ionicons
                                name="images-outline"
                                size={31}
                                color="#8BA8A1"
                            />

                            <Text style={styles.emptyGalleryTitle}>
                                Previous work photos unavailable
                            </Text>

                            <Text style={styles.emptyGalleryDescription}>
                                Verified work photographs will appear
                                here when they are available.
                            </Text>
                        </View>
                    )}

                    <Text style={styles.photoDisclaimer}>
                        {helper.hasWorkSamples
                            ? 'Gallery preview only. Actual verified work photographs will be loaded during backend integration.'
                            : 'Work photographs will be displayed after they are provided and verified.'}
                    </Text>
                </View>

                {/* Reviews — same section for every helper */}
                <View style={styles.card}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>
                            Reviews
                        </Text>

                        <Text style={styles.secondaryText}>
                            {helper.hasSampleReviews
                                ? '4.8 from 126 jobs'
                                : 'Reviews unavailable'}
                        </Text>
                    </View>

                    {helper.hasSampleReviews ? (
                        <>
                            {SAMPLE_REVIEWS.map((review) => (
                                <View
                                    key={review.id}
                                    style={styles.reviewItem}
                                >
                                    <Text
                                        style={styles.reviewHeading}
                                    >
                                        {review.name} · {review.service}
                                        {' · '}
                                        {review.date}
                                    </Text>

                                    <Text style={styles.reviewBody}>
                                        {review.comment}
                                    </Text>

                                    {review.reply ? (
                                        <Text style={styles.reviewReply}>
                                            <Text
                                                style={styles.replyAuthor}
                                            >
                                                {helper.name} replied:
                                            </Text>
                                            {' '}
                                            {review.reply}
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
                                    See all 126 reviews
                                </Text>
                            </Pressable>
                        </>
                    ) : (
                        <View style={styles.emptyReviews}>
                            <Ionicons
                                name="chatbubbles-outline"
                                size={26}
                                color="#8BA8A1"
                            />

                            <Text style={styles.emptyReviewTitle}>
                                Customer reviews unavailable
                            </Text>

                            <Text
                                style={styles.emptyReviewDescription}
                            >
                                Reviews will be displayed when
                                verified review data is available.
                            </Text>
                        </View>
                    )}
                </View>

                {/* Hourly rate */}
                <View style={styles.rateCard}>
                    <Text style={styles.rateTitle}>
                        Rate: ₹{helper.hourlyRate} / hour
                    </Text>

                    <Text style={styles.rateDescription}>
                        Billed in 30-minute blocks after the job,
                        minimum 60 minutes. {helper.name} gets
                        30 seconds to accept in the planned
                        matching flow. If the helper cannot accept,
                        we send your request to other nearby
                        helpers.
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#F8F8F6',
    },

    scrollView: {
        flex: 1,
    },

    content: {
        width: '100%',
        maxWidth: 600,
        alignSelf: 'center',
        paddingHorizontal: 18,
        paddingTop: 13,
        paddingBottom: 24,
        gap: 10,
    },

    // Navigation
    navigation: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 9,
        marginBottom: 5,
    },

    backButton: {
        width: 27,
        height: 28,
        alignItems: 'center',
        justifyContent: 'center',
    },

    pageHeading: {
        fontSize: 15,
        fontWeight: FONT_WEIGHT.bold,
        color: '#141B20',
    },

    // Profile header
    profileHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 5,
        paddingHorizontal: 2,
    },

    avatar: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: '#D2E6E3',
        alignItems: 'center',
        justifyContent: 'center',
    },

    avatarText: {
        fontSize: 20,
        fontWeight: FONT_WEIGHT.bold,
    },

    profileDetails: {
        flex: 1,
        minWidth: 0,
    },

    helperName: {
        fontSize: 19,
        fontWeight: FONT_WEIGHT.bold,
        color: '#141B20',
        marginBottom: 3,
    },

    profileSubtitle: {
        fontSize: 11,
        lineHeight: 16,
        color: '#64748B',
        marginBottom: 7,
    },

    verificationRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 7,
    },

    verifiedBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#DCFCE7',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 15,
    },

    verifiedText: {
        color: '#166534',
        fontSize: 10,
        fontWeight: FONT_WEIGHT.semibold,
    },

    addressVerified: {
        backgroundColor: '#E6F0ED',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 15,
    },

    addressVerifiedText: {
        color: '#22675C',
        fontSize: 10,
        fontWeight: FONT_WEIGHT.medium,
    },

    // Statistics
    statsCard: {
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E5E2',
        borderRadius: 15,
        paddingVertical: 15,
        paddingHorizontal: 4,
    },

    statItem: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
    },

    statValue: {
        fontSize: 16,
        fontWeight: FONT_WEIGHT.bold,
        color: '#141B20',
    },

    statLabel: {
        fontSize: 11,
        color: '#64748B',
        textAlign: 'center',
    },

    // Shared cards
    card: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E5E2',
        borderRadius: 15,
        padding: 14,
    },

    sectionTitle: {
        fontSize: 14,
        fontWeight: FONT_WEIGHT.bold,
        color: '#141B20',
        marginBottom: 7,
    },

    bodyText: {
        fontSize: 12,
        lineHeight: 18,
        color: '#374151',
    },

    emptyInformation: {
        fontSize: 12,
        lineHeight: 18,
        color: '#64748B',
    },

    chipRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
    },

    chip: {
        backgroundColor: '#E5F2EE',
        borderRadius: 12,
        paddingHorizontal: 9,
        paddingVertical: 5,
    },

    chipText: {
        fontSize: 11,
        fontWeight: FONT_WEIGHT.medium,
        color: '#176D64',
    },

    sectionDivider: {
        height: 1,
        backgroundColor: '#EEF0EE',
        marginVertical: 12,
    },

    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
        marginBottom: 5,
    },

    secondaryText: {
        fontSize: 10,
        color: '#64748B',
    },

    // Work gallery
    workGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 9,
    },

    workItem: {
        width: '48%',
        flexGrow: 1,
    },

    workImage: {
        height: 115,
        borderRadius: 10,
        justifyContent: 'flex-end',
        padding: 7,
    },

    workLabel: {
        alignSelf: 'flex-start',
        backgroundColor: '#D5EAE4',
        borderRadius: 5,
        paddingHorizontal: 6,
        paddingVertical: 3,
    },

    workLabelText: {
        fontSize: 10,
        fontWeight: FONT_WEIGHT.semibold,
        color: '#115E59',
    },

    workDescription: {
        fontSize: 10,
        lineHeight: 14,
        color: '#64748B',
        marginTop: 5,
    },

    emptyGallery: {
        minHeight: 260,
        backgroundColor: '#E6F0ED',
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 24,
        gap: 8,
    },

    emptyGalleryTitle: {
        fontSize: 13,
        fontWeight: FONT_WEIGHT.semibold,
        color: '#315A53',
        textAlign: 'center',
    },

    emptyGalleryDescription: {
        fontSize: 11,
        lineHeight: 17,
        color: '#64748B',
        textAlign: 'center',
    },

    photoDisclaimer: {
        fontSize: 10,
        lineHeight: 15,
        color: '#64748B',
        marginTop: 10,
    },

    // Reviews
    reviewItem: {
        marginBottom: 11,
    },

    reviewHeading: {
        fontSize: 12,
        fontWeight: FONT_WEIGHT.semibold,
        color: '#141B20',
        marginBottom: 3,
    },

    reviewBody: {
        fontSize: 12,
        lineHeight: 18,
        color: '#374151',
    },

    reviewReply: {
        fontSize: 11,
        lineHeight: 16,
        color: '#64748B',
        marginTop: 5,
    },

    replyAuthor: {
        fontWeight: FONT_WEIGHT.bold,
        color: '#374151',
    },

    seeReviewsButton: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
    },

    seeReviewsText: {
        fontSize: 12,
        fontWeight: FONT_WEIGHT.semibold,
        color: COLORS.primary,
    },

    emptyReviews: {
        minHeight: 105,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 7,
        paddingHorizontal: 16,
    },

    emptyReviewTitle: {
        fontSize: 12,
        fontWeight: FONT_WEIGHT.semibold,
        color: '#315A53',
        textAlign: 'center',
    },

    emptyReviewDescription: {
        fontSize: 11,
        lineHeight: 17,
        color: '#64748B',
        textAlign: 'center',
    },

    // Rate card
    rateCard: {
        backgroundColor: '#F4FAF8',
        borderWidth: 1,
        borderColor: '#DCE8E4',
        borderRadius: 15,
        padding: 14,
    },

    rateTitle: {
        fontSize: 13,
        fontWeight: FONT_WEIGHT.bold,
        color: '#141B20',
        marginBottom: 5,
    },

    rateDescription: {
        fontSize: 11,
        lineHeight: 17,
        color: '#64748B',
    },
});
