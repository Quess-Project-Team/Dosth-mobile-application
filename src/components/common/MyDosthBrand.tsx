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
      <Image
        source={LOGO_SOURCE}
        style={{ width: logoSize, height: logoSize }}
        resizeMode="contain"
        accessibilityLabel="MyDosth logo"
      />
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
  brandText: {
    fontWeight: '800',
    letterSpacing: -0.3,
  },
});
