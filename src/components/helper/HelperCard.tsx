import { ComponentProps } from 'react';
import { StyleSheet, ViewStyle } from 'react-native';

import AppCard from '../common/AppCard';
import { HELPER_COLORS } from '../../constants/helperTheme';

/** AppCard with the helper palette's neutral border. */
export default function HelperCard({ style, ...props }: ComponentProps<typeof AppCard>) {
  return (
    <AppCard
      {...props}
      style={StyleSheet.flatten([{ borderColor: HELPER_COLORS.border }, style]) as ViewStyle}
    />
  );
}
