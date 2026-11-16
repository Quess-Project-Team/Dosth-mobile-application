
import React, { useState } from 'react';
import { releaseNavigationFocus } from '../../utils/navigationFocus';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@expo/vector-icons/Ionicons';

import AppButton from '../../components/common/AppButton';
import { platformAlert } from '../../utils/platformAlert';

import {
    COLORS,
    SPACING,
    BORDER_RADIUS,
    FONT_SIZE,
    FONT_WEIGHT,
} from '../../constants/theme';

type BookingType = 'NOW' | 'SCHEDULE';

const CLEANING_TASKS = [
    'Kitchen',
    'Bathroom',
    'Living room',
    'Windows',
    'Utensils',
] as const;

// Example pricing from the Customer UI reference.
// This is not a live backend quotation.
const DEMO_RATE = 300;
const MIN_HOURS = 1;
const MAX_HOURS = 12;

export default function CustomerBookingScreen() {
    const [selectedTasks, setSelectedTasks] =
        useState<string[]>([]);

    const [bookingType, setBookingType] =
        useState<BookingType>('NOW');

    const [serviceAddress, setServiceAddress] =
        useState('');

    const [estimatedHours, setEstimatedHours] =
        useState(2);

    const [scheduledDate, setScheduledDate] =
        useState('');

    const [scheduledTime, setScheduledTime] =
        useState('');

    const estimatedTotal = estimatedHours * DEMO_RATE;

    const toggleTask = (task: string) => {
        setSelectedTasks((current) =>
            current.includes(task)
                ? current.filter((item) => item !== task)
                : [...current, task]
        );
    };

    const changeHours = (amount: number) => {
        setEstimatedHours((current) =>
            Math.min(
                MAX_HOURS,
                Math.max(MIN_HOURS, current + amount)
            )
        );
    };

    const isValidScheduledTime = () => {
        const dateMatch =
            /^(\d{4})-(\d{2})-(\d{2})$/.exec(
                scheduledDate.trim()
            );

        const timeMatch =
            /^([01]\d|2[0-3]):([0-5]\d)$/.exec(
                scheduledTime.trim()
            );

        if (!dateMatch || !timeMatch) {
            return false;
        }

        const year = Number(dateMatch[1]);
        const month = Number(dateMatch[2]);
        const day = Number(dateMatch[3]);
        const hours = Number(timeMatch[1]);
        const minutes = Number(timeMatch[2]);

        const requested = new Date(
            year,
            month - 1,
            day,
            hours,
            minutes
        );

        return (
            requested.getFullYear() === year &&
            requested.getMonth() === month - 1 &&
            requested.getDate() === day &&
            requested.getHours() === hours &&
            requested.getMinutes() === minutes &&
            requested.getTime() > Date.now()
        );
    };


    const handleConfirmBooking = () => {
        if (selectedTasks.length === 0) {
            platformAlert.show(
                'Select cleaning tasks',
                'Please select at least one cleaning task.'
            );
            return;
        }

        if (!serviceAddress.trim()) {
            platformAlert.show(
                'Address required',
                'Please enter your service address.'
            );
            return;
        }

        if (
            bookingType === 'SCHEDULE' &&
            !isValidScheduledTime()
        ) {
            platformAlert.show(
                'Invalid schedule',
                'Enter a valid future date (YYYY-MM-DD) and time (HH:mm).'
            );
            return;
        }

        // Fix: Release focused button before changing routes.
        releaseNavigationFocus();

        router.push({
            pathname: '/customer/cleaning-helpers',
            params: {
                service: 'Cleaning',
                tasks: selectedTasks.join(', '),
                bookingType,
                address: serviceAddress.trim(),
                estimatedHours: String(estimatedHours),
                estimatedTotal: String(estimatedTotal),
                ...(bookingType === 'SCHEDULE'
                    ? {
                        scheduledDate: scheduledDate.trim(),
                        scheduledTime: scheduledTime.trim(),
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

            {/* Compact Header */}
            <View style={styles.header}>
                <Pressable
                    style={styles.backButton}
                    onPress={() => router.back()}
                    accessibilityRole="button"
                    accessibilityLabel="Go back"
                >
                    <Ionicons
                        name="chevron-back"
                        size={24}
                        color={COLORS.text}
                    />
                </Pressable>

                <Text style={styles.headerTitle}>
                    Cleaning
                </Text>
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                {/* Cleaning Task Selection */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        What needs doing
                    </Text>

                    <View style={styles.taskGrid}>
                        {CLEANING_TASKS.map((task) => {
                            const selected =
                                selectedTasks.includes(task);

                            return (
                                <Pressable
                                    key={task}
                                    onPress={() => toggleTask(task)}
                                    style={[
                                        styles.taskChip,
                                        selected && styles.selectedTaskChip,
                                    ]}
                                    accessibilityRole="checkbox"
                                    accessibilityState={{
                                        checked: selected,
                                    }}
                                    accessibilityLabel={task}
                                >
                                    <Text
                                        style={[
                                            styles.taskChipText,
                                            selected &&
                                            styles.selectedTaskChipText,
                                        ]}
                                    >
                                        {task}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>
                </View>

                {/* Booking Time */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        When
                    </Text>

                    <View style={styles.bookingTypeRow}>
                        <Pressable
                            style={[
                                styles.bookingTypeButton,
                                bookingType === 'NOW' &&
                                styles.bookingTypeSelected,
                            ]}
                            onPress={() => setBookingType('NOW')}
                            accessibilityRole="radio"
                            accessibilityState={{
                                checked: bookingType === 'NOW',
                            }}
                        >
                            <Text
                                style={[
                                    styles.bookingTypeText,
                                    bookingType === 'NOW' &&
                                    styles.bookingTypeTextSelected,
                                ]}
                            >
                                Now
                            </Text>
                        </Pressable>

                        <Pressable
                            style={[
                                styles.bookingTypeButton,
                                bookingType === 'SCHEDULE' &&
                                styles.bookingTypeSelected,
                            ]}
                            onPress={() =>
                                setBookingType('SCHEDULE')
                            }
                            accessibilityRole="radio"
                            accessibilityState={{
                                checked: bookingType === 'SCHEDULE',
                            }}
                        >
                            <Text
                                style={[
                                    styles.bookingTypeText,
                                    bookingType === 'SCHEDULE' &&
                                    styles.bookingTypeTextSelected,
                                ]}
                            >
                                Schedule
                            </Text>
                        </Pressable>
                    </View>

                    {bookingType === 'SCHEDULE' && (
                        <View style={styles.scheduleFields}>
                            <TextInput
                                style={styles.scheduleInput}
                                placeholder="Date: YYYY-MM-DD"
                                placeholderTextColor={COLORS.textSecondary}
                                value={scheduledDate}
                                onChangeText={setScheduledDate}
                                accessibilityLabel="Scheduled date"
                            />

                            <TextInput
                                style={styles.scheduleInput}
                                placeholder="Time: HH:mm"
                                placeholderTextColor={COLORS.textSecondary}
                                value={scheduledTime}
                                onChangeText={setScheduledTime}
                                accessibilityLabel="Scheduled time"
                            />
                        </View>
                    )}
                </View>

                {/* Location Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        Where
                    </Text>

                    {/* Illustration only - not a live map */}
                    <View style={styles.mapPreview}>
                        <View style={styles.mapVerticalOne} />
                        <View style={styles.mapVerticalTwo} />
                        <View style={styles.mapVerticalThree} />
                        <View style={styles.mapHorizontal} />

                        <View style={styles.mapPinShadow}>
                            <View style={styles.mapPin} />
                        </View>
                    </View>

                    <TextInput
                        style={styles.addressInput}
                        value={serviceAddress}
                        onChangeText={setServiceAddress}
                        placeholder="House, street, floor and landmark"
                        placeholderTextColor={COLORS.textSecondary}
                        multiline
                        accessibilityLabel="Service address"
                    />

                    <Text style={styles.addressDescription}>
                        Map preview is illustrative. Enter your
                        service address; map-pin confirmation will
                        be added during location integration.
                    </Text>
                </View>

                {/* Hours - Reference-aligned Row */}
                <View style={styles.hoursSection}>
                    <View style={styles.hoursDescription}>
                        <Text style={styles.sectionTitle}>
                            Estimated hours
                        </Text>

                        <Text style={styles.hoursSubtitle}>
                            You pay for time worked.
                        </Text>
                    </View>

                    <View style={styles.hoursControl}>
                        <Pressable
                            style={styles.hoursButton}
                            onPress={() => changeHours(-1)}
                            disabled={estimatedHours <= MIN_HOURS}
                            accessibilityRole="button"
                            accessibilityLabel="Decrease hours"
                            accessibilityState={{
                                disabled: estimatedHours <= MIN_HOURS,
                            }}
                        >
                            <Ionicons
                                name="remove"
                                size={20}
                                color={COLORS.text}
                            />
                        </Pressable>

                        <Text style={styles.hoursValue}>
                            {estimatedHours}
                        </Text>

                        <Pressable
                            style={styles.hoursButton}
                            onPress={() => changeHours(1)}
                            disabled={estimatedHours >= MAX_HOURS}
                            accessibilityRole="button"
                            accessibilityLabel="Increase hours"
                            accessibilityState={{
                                disabled: estimatedHours >= MAX_HOURS,
                            }}
                        >
                            <Ionicons
                                name="add"
                                size={20}
                                color={COLORS.text}
                            />
                        </Pressable>
                    </View>
                </View>

                {/* Compact Estimate Card */}
                <View style={styles.estimateCard}>
                    <View style={styles.estimateRow}>
                        <Text style={styles.estimateLabel}>
                            Rate
                        </Text>

                        <Text style={styles.estimateValue}>
                            ₹{DEMO_RATE} / hour
                        </Text>
                    </View>

                    <View style={styles.estimateRow}>
                        <Text style={styles.estimateLabel}>
                            Minimum charge
                        </Text>

                        <Text style={styles.estimateValue}>
                            60 minutes
                        </Text>
                    </View>

                    <View style={styles.estimateDivider} />

                    <View style={styles.estimateRow}>
                        <Text style={styles.totalLabel}>
                            Estimated total
                        </Text>

                        <Text style={styles.totalAmount}>
                            ₹{estimatedTotal}
                        </Text>
                    </View>

                    <Text style={styles.estimateNote}>
                        Demo estimate only. Actual pricing and
                        billing will be provided by the backend.
                    </Text>
                </View>
            </ScrollView>

            {/* Fixed Bottom Confirmation */}
            <View style={styles.footer}>
                <AppButton
                    title="Confirm and find helper"
                    onPress={handleConfirmBooking}
                    variant="primary"
                    size="medium"
                    fullWidth
                    style={styles.confirmButton}
                />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.background,
    },

    header: {
        height: 52,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: SPACING.sm,
        backgroundColor: COLORS.background,
    },

    backButton: {
        width: 40,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
    },

    headerTitle: {
        fontSize: 20,
        fontWeight: FONT_WEIGHT.bold,
        color: COLORS.text,
        marginLeft: SPACING.xs,
    },

    scrollView: {
        flex: 1,
    },

    content: {
        width: '100%',
        maxWidth: 600,
        alignSelf: 'center',
        paddingHorizontal: SPACING.md,
        paddingTop: SPACING.xs,
        paddingBottom: SPACING.lg,
    },

    section: {
        marginBottom: SPACING.md,
    },

    sectionTitle: {
        fontSize: 13,
        fontWeight: FONT_WEIGHT.bold,
        color: COLORS.text,
        marginBottom: SPACING.sm,
    },

    taskGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },

    taskChip: {
        minHeight: 34,
        paddingHorizontal: 15,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: BORDER_RADIUS.full,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surface,
    },

    selectedTaskChip: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },

    taskChipText: {
        fontSize: 13,
        fontWeight: FONT_WEIGHT.medium,
        color: COLORS.text,
    },

    selectedTaskChipText: {
        color: COLORS.surface,
        fontWeight: FONT_WEIGHT.semibold,
    },

    bookingTypeRow: {
        flexDirection: 'row',
        gap: SPACING.sm,
    },

    bookingTypeButton: {
        flex: 1,
        height: 36,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surface,
        borderRadius: BORDER_RADIUS.full,
    },

    bookingTypeSelected: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },

    bookingTypeText: {
        fontSize: 13,
        fontWeight: FONT_WEIGHT.semibold,
        color: COLORS.text,
    },

    bookingTypeTextSelected: {
        color: COLORS.surface,
    },

    scheduleFields: {
        marginTop: SPACING.sm,
        gap: SPACING.sm,
    },

    scheduleInput: {
        minHeight: 43,
        paddingHorizontal: SPACING.md,
        borderRadius: BORDER_RADIUS.md,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surface,
        fontSize: FONT_SIZE.sm,
        color: COLORS.text,
    },

    mapPreview: {
        height: 86,
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: '#E5EBE4',
        overflow: 'hidden',
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SPACING.sm,
    },

    mapVerticalOne: {
        position: 'absolute',
        left: '23%',
        top: 0,
        bottom: 0,
        width: 2,
        backgroundColor: '#D5DDD4',
    },

    mapVerticalTwo: {
        position: 'absolute',
        left: '48%',
        top: 0,
        bottom: 0,
        width: 2,
        backgroundColor: '#D5DDD4',
    },

    mapVerticalThree: {
        position: 'absolute',
        left: '74%',
        top: 0,
        bottom: 0,
        width: 2,
        backgroundColor: '#D5DDD4',
    },

    mapHorizontal: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: '55%',
        height: 2,
        backgroundColor: '#D5DDD4',
    },

    mapPinShadow: {
        width: 25,
        height: 25,
        borderRadius: 13,
        backgroundColor: COLORS.surface,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 2,
    },

    mapPin: {
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: COLORS.primary,
    },

    addressInput: {
        minHeight: 39,
        paddingVertical: SPACING.xs,
        fontSize: 14,
        fontWeight: FONT_WEIGHT.semibold,
        color: COLORS.text,
        textAlignVertical: 'top',
    },

    addressDescription: {
        fontSize: 12,
        lineHeight: 17,
        color: COLORS.textSecondary,
    },

    hoursSection: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: SPACING.md,
        gap: SPACING.sm,
    },

    hoursDescription: {
        flex: 1,
    },

    hoursSubtitle: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },

    hoursControl: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
    },

    hoursButton: {
        width: 38,
        height: 40,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: COLORS.surface,
        justifyContent: 'center',
        alignItems: 'center',
    },

    hoursValue: {
        fontSize: 16,
        fontWeight: FONT_WEIGHT.bold,
        color: COLORS.text,
        minWidth: 20,
        textAlign: 'center',
    },

    estimateCard: {
        backgroundColor: COLORS.surface,
        borderRadius: BORDER_RADIUS.lg,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: SPACING.md,
    },

    estimateRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: SPACING.sm,
        gap: SPACING.sm,
    },

    estimateLabel: {
        fontSize: 13,
        color: COLORS.textSecondary,
    },

    estimateValue: {
        fontSize: 13,
        fontWeight: FONT_WEIGHT.medium,
        color: COLORS.text,
    },

    estimateDivider: {
        height: 1,
        backgroundColor: COLORS.divider,
        marginBottom: SPACING.sm,
    },

    totalLabel: {
        fontSize: 14,
        fontWeight: FONT_WEIGHT.bold,
        color: COLORS.text,
    },

    totalAmount: {
        fontSize: 17,
        fontWeight: FONT_WEIGHT.extrabold,
        color: COLORS.text,
    },

    estimateNote: {
        fontSize: 12,
        lineHeight: 17,
        color: COLORS.textSecondary,
    },

    footer: {
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        backgroundColor: COLORS.background,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },

    confirmButton: {
        minHeight: 49,
        borderRadius: BORDER_RADIUS.md,
    },
});
