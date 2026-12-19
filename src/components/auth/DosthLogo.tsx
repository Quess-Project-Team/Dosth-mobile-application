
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
      <Svg
        width={56}
        height={17}
        viewBox="0 0 56 17"
        style={styles.smile}
      >
        <Path
          d="M 3 3 Q 28 25 53 3"
          stroke="#FFD43B"
          strokeWidth={4}
          strokeLinecap="round"
          fill="none"
        />
      </Svg>
    </View>
  );
}
