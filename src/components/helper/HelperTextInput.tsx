import { ComponentProps } from 'react';

import AppTextInput from '../common/AppTextInput';
import { HELPER_COLORS } from '../../constants/helperTheme';

/** AppTextInput with the helper palette; error and caller styles still win. */
export default function HelperTextInput({ style, ...props }: ComponentProps<typeof AppTextInput>) {
  return (
    <AppTextInput
      {...props}
      style={[!props.error && { borderColor: HELPER_COLORS.border }, style]}
    />
  );
}
