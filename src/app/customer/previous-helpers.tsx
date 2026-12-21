
import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { styles } from '../../styles/customer/previousHelpers.styles';
import { releaseNavigationFocus } from '../../utils/navigationFocus';

type FilterOption = 'Recent' | 'Top Rated' | 'Available Now';

const FILTERS: FilterOption[] = [
  'Recent',
  'Top Rated',
  'Available Now',
];

export default function PreviousHelpersScreen() {
  const [selectedFilter, setSelectedFilter] =
    useState<FilterOption>('Recent');

  const handleBack = () => {
    releaseNavigationFocus();

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/customer/(tabs)');
    }
  };

  const handleExploreServices = () => {
    releaseNavigationFocus();
    router.replace('/customer/(tabs)');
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
          {/* Header */}
          <View style={styles.headingRow}>
            <Pressable
              onPress={handleBack}
              style={styles.backButton}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Ionicons
                name="chevron-back"
                size={23}
                color="#392276"
              />
            </Pressable>

            <View style={styles.headingText}>
              <Text style={styles.title}>
                Previous Helpers
              </Text>

              <Text style={styles.subtitle}>
                Helpers you have booked before
              </Text>
            </View>
          </View>

          {/* Filter buttons */}
          <View style={styles.filters}>
            {FILTERS.map((filter) => {
              const selected = selectedFilter === filter;

              return (
                <Pressable
                  key={filter}
                  onPress={() => setSelectedFilter(filter)}
                  style={[
                    styles.filterButton,
                    selected && styles.filterSelected,
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`Filter by ${filter}`}
                >
                  <Text
                    style={[
                      styles.filterText,
                      selected && styles.filterSelectedText,
                    ]}
                  >
                    {filter}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Previous helpers section */}
          <Text style={styles.sectionTitle}>
            Your Previously Booked Helpers
          </Text>

          {/* Empty state until backend integration */}
          <View style={styles.stateBox}>
            <Ionicons
              name="people-outline"
              size={48}
              color="#A78BCE"
            />

            <Text style={styles.emptyTitle}>
              No previous helpers yet
            </Text>

            <Text style={styles.emptyDescription}>
              Your previously booked helpers will appear here.
              Book a service to get started.
            </Text>

            {/* Explore services */}
            <Pressable
              onPress={handleExploreServices}
              style={styles.exploreButton}
              accessibilityRole="button"
              accessibilityLabel="Explore Services"
            >
              <Text style={styles.exploreButtonText}>
                Explore Services
              </Text>

              <Ionicons
                name="arrow-forward"
                size={17}
                color="#FFFFFF"
              />
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
