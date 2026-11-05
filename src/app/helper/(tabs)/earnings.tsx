import { StyleSheet, Text, View } from 'react-native';

import {
  COLORS,
  FONT_SIZE,
  FONT_WEIGHT,
} from '../../../constants/theme';

export default function HelperEarningsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Earnings</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 24,
  },
  title: {
    color: COLORS.text,
    fontSize: FONT_SIZE.xxl,
    fontWeight: FONT_WEIGHT.bold,
  },
});