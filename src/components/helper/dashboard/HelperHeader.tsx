import { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { HELPER_COLORS as COLORS } from '../../../constants/helperTheme';
import {
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
} from '../../../constants/theme';

import AppBadge from '../../common/AppBadge';
import DosthMark from './DosthMark';
import DosthLogo from '../../auth/DosthLogo';

interface HelperHeaderProps {
  name?: string;
}

export default function HelperHeader({ name }: HelperHeaderProps) {
  const displayName = name?.trim() || 'Helper';

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(12)).current;
  const movement = useRef(new Animated.Value(0)).current;

  const getGreeting = () => {
    const hour = new Date().getHours();

    if (hour < 12) return 'GOOD MORNING';
    if (hour < 17) return 'GOOD AFTERNOON';
    return 'GOOD EVENING';
  };

  // Header entrance animation
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 450,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 55,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  // Subtle floating orb animation
  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(movement, {
          toValue: 1,
          duration: 3200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(movement, {
          toValue: 0,
          duration: 3200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    animation.start();

    return () => animation.stop();
  }, [movement]);

  const orbTranslateY = movement.interpolate({
    inputRange: [0, 1],
    outputRange: [-8, 8],
  });

  const orbTranslateX = movement.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -8],
  });

  const orbScale = movement.interpolate({
    inputRange: [0, 1],
    outputRange: [0.96, 1.06],
  });

  const orbOpacity = movement.interpolate({
    inputRange: [0, 1],
    outputRange: [0.18, 0.36],
  });

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <View style={styles.headerBackground}>
        {/* Animated decorative orb */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.orb,
            {
              opacity: orbOpacity,
              transform: [
                { translateX: orbTranslateX },
                { translateY: orbTranslateY },
                { scale: orbScale },
              ],
            },
          ]}
        />

        {/* Brand */}
        <View style={styles.logoContainer}>
          <View style={styles.markTile}>
            <DosthMark size={44} />
          </View>
          <DosthLogo />
        </View>

        {/* Greeting */}
        <View style={styles.greetingRow}>
          <View style={styles.greetingDot} />
          <Text style={styles.greeting}>
            {getGreeting()}
          </Text>
        </View>

        {/* Helper name */}
        <Text style={styles.name} numberOfLines={1}>
          {displayName}
        </Text>

        {/* Subtitle */}
        <Text style={styles.subtitle}>
          Ready to make someone's day?
        </Text>

        {/* Verification badge */}
        <View style={styles.badgeContainer}>
          <AppBadge
            label="Verified"
            variant="success"
            style={styles.badge}
          />
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.xxs,
  },

  // Edge-to-edge purple header
  headerBackground: {
    width: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 0,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xl,
    overflow: 'hidden',
    position: 'relative',
  },

  // Logo
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    alignSelf: 'flex-start',
    marginBottom: SPACING.xl,
    zIndex: 2,
  },

  markTile: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.xs,
  },

  // Floating orb
  orb: {
    position: 'absolute',
    width: 155,
    height: 155,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.accent,
    right: -28,
    top: -25,
    zIndex: 0,
  },

  // Greeting
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    zIndex: 2,
  },

  greetingDot: {
    width: 7,
    height: 7,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.accent,
    marginRight: SPACING.sm,
  },

  greeting: {
    color: COLORS.accent,
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.bold,
    letterSpacing: 1.5,
  },

  // Helper name
  name: {
    color: COLORS.white,
    fontSize: FONT_SIZE.xxl,
    fontWeight: FONT_WEIGHT.extrabold,
    letterSpacing: -0.6,
    zIndex: 2,
  },

  // Subtitle
  subtitle: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: FONT_SIZE.sm,
    marginTop: SPACING.sm,
    lineHeight: 21,
    zIndex: 2,
  },

  // Verified badge
  badgeContainer: {
    alignSelf: 'flex-start',
    marginTop: SPACING.md,
    zIndex: 2,
  },

  badge: {
    marginLeft: 0,
  },
});