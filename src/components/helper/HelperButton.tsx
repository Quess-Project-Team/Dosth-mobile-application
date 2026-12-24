import { ComponentProps } from 'react';
import { StyleSheet, ViewStyle } from 'react-native';

import AppButton from '../common/AppButton';
import { HELPER_COLORS } from '../../constants/helperTheme';

/** AppButton in the helper palette. */
export default function HelperButton(props: ComponentProps<typeof AppButton>) {
  const variant = props.variant ?? 'primary';
  return (
    <AppButton
      {...props}
      textColor={props.textColor ?? HELPER_COLORS.primary}
      style={StyleSheet.flatten([
        variant === 'primary' && { backgroundColor: HELPER_COLORS.accent },
        variant === 'outline' && { borderColor: HELPER_COLORS.border },
        props.style,
      ]) as ViewStyle}
    />
  );
}
