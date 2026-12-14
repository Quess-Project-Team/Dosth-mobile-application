import { styles } from '../../../styles/customer/customerHeader.styles';
import React, { useEffect, useRef } from 'react';
import DosthLogo from '../../auth/DosthLogo';
import {
  Alert,
  Animated,
  Easing,
  Pressable,
  Text,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import ServiceSearchBar from './ServiceSearchBar';
interface CustomerHeaderProps {
  serviceAddress?: string;
  onNotificationPress?: () => void;
  onLocationPress?: () => void;
  searchQuery: string;
  onSearchChange: (text: string) => void;
}

export default function CustomerHeader({
  serviceAddress = 'Choose your service location',
  onNotificationPress,
  onLocationPress,
  searchQuery,
  onSearchChange,
}: CustomerHeaderProps) {
  const movement = useRef(new Animated.Value(0)).current;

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
        <DosthLogo />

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

      {/* Service Search Bar */}
      <View style={{ marginTop: 16 }}>
        <ServiceSearchBar
          value={searchQuery}
          onChangeText={onSearchChange}
        />
      </View>
    </View>
  );
}