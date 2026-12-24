import React from 'react';
import { Image, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

const LOGO_SOURCE = require('../../../assets/Logo/dosth-logo-square.png');

interface MyDosthBrandProps {
  variant?: 'light' | 'dark';
  logoSize?: number;
  fontSize?: number;
  style?: StyleProp<ViewStyle>;
}

export default function MyDosthBrand({
  variant = 'dark',
  logoSize = 38,
  fontSize = 24,
  style,
}: MyDosthBrandProps) {
  return (
    <View style={[styles.container, style]}>
      <View
        style={[
          styles.logoBox,
          {
            width: logoSize,
            height: logoSize,
            borderRadius: Math.round(logoSize * 0.22),
          },
        ]}
      >
        <Image
          source={LOGO_SOURCE}
          style={{ width: logoSize - 4, height: logoSize - 4 }}
          resizeMode="contain"
          accessibilityLabel="MyDosth logo"
        />
      </View>
      <Text
        style={[
          styles.brandText,
          { fontSize, color: variant === 'light' ? '#FFFFFF' : '#151629' },
        ]}
      >
        MyDosth
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoBox: {
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  brandText: {
    fontWeight: '800',
    letterSpacing: -0.3,
  },
});
