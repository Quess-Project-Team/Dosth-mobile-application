import React, { useEffect, useState } from 'react';
import { Animated, Easing, type StyleProp, type ViewStyle } from 'react-native';

// Settles from another size into place, so one state flows into the next.
export default function ShrinkIn({ from, style, children }: { from: number; style?: StyleProp<ViewStyle>; children: React.ReactNode }) {
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(progress, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [progress]);

  const scale = progress.interpolate({ inputRange: [0, 1], outputRange: [from, 1] });

  return (
    <Animated.View needsOffscreenAlphaCompositing style={[style, { opacity: progress, transform: [{ scale }] }]}>
      {children}
    </Animated.View>
  );
}
