import { styles } from '../../../styles/customer/customerHeader.styles';
import React, { useEffect, useState } from 'react';
import MyDosthBrand from '../../common/MyDosthBrand';
import {
  Animated,
  Easing,
  Pressable,
  Text,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { platformAlert } from '../../../utils/platformAlert';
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
  const [movement] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(movement, {
          toValue: 1,
          duration: 4500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(movement, {
          toValue: 0,
          duration: 4500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [movement]);

  const translateY = movement.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 20],
  });

  const translateX = movement.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -15],
  });
  const handleNotificationPress = () => {
    if (onNotificationPress) {
      onNotificationPress();
      return;
    }

    platformAlert.show(
      'Notifications',
      'Notifications will be available in a future development step.'
    );
  };

  const handleLocationPress = () => {
    if (onLocationPress) {
      onLocationPress();
      return;
    }

    platformAlert.show(
      'Service location',
      'Service location selection will be available in a future development step.'
    );
  };

  return (
  <View style={[styles.container, { paddingBottom: 0 }]}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.animatedCircle,
          {
            transform: [{ translateX }, { translateY }],
          },
        ]}
      />

      <View style={styles.topRow}>
        <MyDosthBrand variant="light" />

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
            color="#FFFFFF"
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
            color="#FFD43B"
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