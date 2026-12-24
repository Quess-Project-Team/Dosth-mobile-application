
import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { styles } from '../../styles/auth/dosthLogo.styles';

export default function DosthLogo({
  dark = false,
}: {
  dark?: boolean;
}) {
  return (
    <View style={styles.container}>
      <Text style={[styles.logoText, dark && styles.darkLogoText]}>
        MyDosth
      </Text>
    </View>
  );
}
