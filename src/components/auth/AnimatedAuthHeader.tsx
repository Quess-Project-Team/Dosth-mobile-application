
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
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
