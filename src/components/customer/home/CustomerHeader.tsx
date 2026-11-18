import { styles } from '../../../styles/customer/customerHeader.styles';
import React from 'react';
import {
  Alert,
  Pressable,
  Text,
  View,
} from 'react-native';

import Ionicons from '@expo/vector-icons/Ionicons';
import { COLORS } from '../../../constants/theme';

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