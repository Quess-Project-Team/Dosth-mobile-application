
import React from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import Ionicons from '@expo/vector-icons/Ionicons';

import {
  COLORS,
  SPACING,
} from '../../../constants/theme';

interface CustomerHeaderProps {
  serviceAddress?: string;
  onNotificationPress?: () => void;
  onLocationPress?: () => void;
}

export default function CustomerHeader({
  serviceAddress = 'Choose your service location',
  onNotificationPress,
  onLocationPress,
}: CustomerHeaderProps) {
  const handleNotificationPress = () => {
    if (onNotificationPress) {
      onNotificationPress();
      return;
    }

    Alert.alert(
      'Notifications',
      'Notifications will be available in a future development step.'
    );
  };

  const handleLocationPress = () => {
    if (onLocationPress) {
      onLocationPress();
      return;
    }

    Alert.alert(
      'Service location',
      'Service location selection will be available in a future development step.'
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Text style={styles.brandName}>
          Dosth
        </Text>

        <Pressable
          style={styles.notificationButton}
          onPress={handleNotificationPress}
          accessibilityRole="button"
          accessibilityLabel="Notifications"
          hitSlop={8}
        >
          <Ionicons
            name="notifications-outline"
            size={22}
            color={COLORS.text}
          />
        </Pressable>
      </View>

      <Pressable
        style={styles.locationContainer}
        onPress={handleLocationPress}
        accessibilityRole="button"
        accessibilityLabel="Choose service location"
      >
        <Text style={styles.locationLabel}>
          Service address
        </Text>

        <View style={styles.locationRow}>
          <Ionicons
            name="location-outline"
            size={17}
            color={COLORS.primary}
          />

          <Text
            style={styles.locationText}
            numberOfLines={2}
          >
            {serviceAddress}
          </Text>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  brandName: {
    fontSize: 25,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: -0.5,
  },

  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  locationContainer: {
    marginTop: SPACING.sm,
    alignSelf: 'stretch',
  },

  locationLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },

  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },

  locationText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
    flexShrink: 1,
  },
});
