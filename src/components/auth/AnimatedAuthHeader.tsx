
import React, { useRef } from 'react';
import { Animated, Text, View } from 'react-native';
import DosthLogo from './DosthLogo';
import { styles } from '../../styles/auth/animatedAuthHeader.styles';

interface AnimatedAuthHeaderProps {
  title: string;
  subtitle?: string;
  showHelperBadge?: boolean;
  showCustomerBadge?: boolean;
}

export default function AnimatedAuthHeader({
  title,
  subtitle,
  showHelperBadge = false,
  showCustomerBadge = false,
}: AnimatedAuthHeaderProps) {
  const movement = useRef(new Animated.Value(0)).current;

  const translateY = movement.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 20],
  });

  const translateX = movement.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -15],
  });

  return (
    <View style={styles.header}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.circle,
          {
            transform: [{ translateX }, { translateY }],
          },
        ]}
      />

      <View style={styles.content}>
        <DosthLogo />

        {showHelperBadge && (
          <View style={styles.helperBadge}>
            <Text style={styles.helperBadgeText}>HELPER</Text>
          </View>
        )}

        {showCustomerBadge && (
          <View style={styles.helperBadge}>
            <Text style={styles.helperBadgeText}>CUSTOMER</Text>
          </View>
        )}

        <Text style={styles.title}>{title}</Text>

        {subtitle ? (
          <Text style={styles.subtitle}>{subtitle}</Text>
        ) : null}
      </View>
    </View>
  );
}
