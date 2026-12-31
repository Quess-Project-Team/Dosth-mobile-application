import BackButton from '../../components/common/BackButton';
import React from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@expo/vector-icons/Ionicons';

import AppButton from '../../components/common/AppButton';
import { releaseNavigationFocus } from '../../utils/navigationFocus';
import { styles } from '../../styles/customer/customerNoHelper.styles';

type BookingParams = {
  bookingId?: string;
  service?: string;
  address?: string;
  estimatedHours?: string;
  estimatedTotal?: string;
  assignmentMode?: 'DIRECT' | 'AUTOMATIC';
  selectedHelperName?: string;
};

export default function NoHelperScreen() {
  const params = useLocalSearchParams<BookingParams>();
  const isDirectBooking = params.assignmentMode === 'DIRECT';
  const selectedHelperName = params.selectedHelperName?.trim() || undefined;

  const handleChooseAnotherHelper = () => {
    releaseNavigationFocus();
    router.replace('/customer/previous-helpers');
  };

  const handleTryAgain = () => {
    releaseNavigationFocus();
    router.replace('/customer/booking');
  };

  const handleBackHome = () => {
    releaseNavigationFocus();
    router.replace('/customer/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      <BackButton fallback="/customer/(tabs)" />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.mainContent}>
          <View style={styles.illustrationContainer}>
            <View style={styles.outerCircle}>
              <View style={styles.middleCircle}>
                <View style={styles.innerCircle}>
                  <Ionicons name="search-outline" size={38} color="#151629" />
                </View>
              </View>
              <View style={styles.unavailableIcon}>
                <Ionicons name="close" size={18} color="#C62828" />
              </View>
            </View>
          </View>

          <Text style={styles.title}>No helper available right now</Text>

          <Text style={styles.description}>
            No nearby helper accepted {params.service || 'your'} booking
            {params.bookingId ? ` (#${params.bookingId})` : ''}. You were not charged.
          </Text>

          <View style={styles.paymentStatus}>
            <Ionicons name="shield-checkmark-outline" size={16} color="#151629" />
            <Text style={styles.paymentText}>
              {params.service || 'Service'}
              {params.estimatedHours ? ` · ${params.estimatedHours} hrs` : ''}
              {params.estimatedTotal ? ` · Est. ₹${params.estimatedTotal}` : ''}
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          {isDirectBooking ? (
            <>
              <Text style={{ fontSize: 14, color: '#4B5563', textAlign: 'center', marginBottom: 8 }}>
                {selectedHelperName
                  ? `${selectedHelperName} could not accept this direct request. Choose another previous helper or start a new automatic booking.`
                  : 'Your selected helper could not accept this direct request. Choose another previous helper or start a new automatic booking.'}
              </Text>
              <AppButton
                title="Choose Another Helper"
                onPress={handleChooseAnotherHelper}
                variant="primary"
                size="medium"
                fullWidth
                style={styles.primaryButton}
              />
              <AppButton
                title="Book with Any Available Helper"
                onPress={handleTryAgain}
                variant="outline"
                size="medium"
                fullWidth
              />
            </>
          ) : (
            <AppButton
              title="Create new booking"
              onPress={handleTryAgain}
              variant="primary"
              size="medium"
              fullWidth
              style={styles.primaryButton}
            />
          )}

          <Pressable
            style={styles.homeButton}
            onPress={handleBackHome}
            accessibilityRole="button"
          >
            <Text style={styles.homeButtonText}>Back to Home</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
