import React from 'react';
import { styles } from '../../../styles/customer/customerHome.styles';
import {
  ScrollView,
  Text,
  View,
} from 'react-native';

import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import CustomerHeader from '../../../components/customer/home/CustomerHeader';
import QuickBookingCard from '../../../components/customer/home/QuickBookingCard';
import ServiceCard from '../../../components/customer/home/ServiceCard';
import BrowseHelpersCard from '../../../components/customer/home/BrowseHelpersCard';

import { platformAlert } from '../../../utils/platformAlert';
import { releaseNavigationFocus } from '../../../utils/navigationFocus';
// Temporary service information from the approved UI reference.
// Actual pricing will be supplied by the backend later.
const SERVICES = [
  {
    id: 'cleaning',
    title: 'Cleaning',
    rate: '₹300',
    icon: 'sparkles',
  },
  {
    id: 'handyman',
    title: 'Handyman',
    rate: '₹350',
    icon: 'construct-outline',
  },
  {
    id: 'errands',
    title: 'Errands',
    rate: '₹250',
    icon: 'bag-handle-outline',
  },
  {
    id: 'emergency',
    title: 'Emergency help',
    rate: '₹400',
    icon: 'medkit-outline',
  },
] as const;

export default function CustomerHomeScreen() {
  // Show placeholder feedback on web and mobile
  // for features not implemented yet.
  const showUpcomingScreen = (screenName: string) => {
    platformAlert.show(
      screenName,
      'This feature will be connected in a future development step.'
    );
  };

  // Navigate to Cleaning Booking.
  // Release browser focus to prevent aria-hidden warnings.
  const handleServicePress = (
    serviceId: string,
    serviceTitle: string
  ) => {
    if (serviceId === 'cleaning') {
      releaseNavigationFocus();

      router.push('/customer/booking');
      return;
    }

    showUpcomingScreen(serviceTitle);
  };

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top']}
    >
      <StatusBar style="light" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Customer Header */}
        <CustomerHeader
          onNotificationPress={() =>
            showUpcomingScreen('Notifications')
          }
          onLocationPress={() =>
            showUpcomingScreen('Service location')
          }
        />

        <View style={styles.mainContent}>
          {/* Main Heading */}
          <Text style={styles.pageTitle}>
            What do you need{'\n'}help with?
          </Text>

          {/* Quick Booking */}
          <QuickBookingCard
            onBookNowPress={() =>
              showUpcomingScreen('Book now')
            }
          />

          {/* Services Heading */}
          <View style={styles.servicesHeader}>
            <Text style={styles.sectionTitle}>
              Services
            </Text>

            <Text style={styles.hourlyRateLabel}>
              Hourly rate
            </Text>
          </View>

          {/* Service Categories */}
          <View style={styles.servicesGrid}>
            {SERVICES.map((service) => (
              <ServiceCard
                key={service.id}
                title={service.title}
                rate={service.rate}
                icon={service.icon}
                onPress={() =>
                  handleServicePress(
                    service.id,
                    service.title
                  )
                }
              />
            ))}
          </View>

          {/* Browse Helpers */}
          <BrowseHelpersCard
            onPress={() =>
              showUpcomingScreen('Browse helpers')
            }
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}