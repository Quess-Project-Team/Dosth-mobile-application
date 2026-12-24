export const CUSTOMER_AUTH_COLORS = {
  primaryYellow: '#FFC619',
  primaryYellowLight: '#FFF8DF',
  navy: '#151629',
  white: '#FFFFFF',
  paleGray: '#F1F2F6',
  progressGreen: '#0C7D68',
} as const;

export const COLORS = {
  // Brand — MyDosth Purple
  primary: '#392276',
  primaryDark: '#2D195F',
  primaryLight: '#EEE9F8',
  primaryMuted: '#D2C5EA',

  // Secondary
  secondary: '#1C1C1C',

  // Backgrounds
  background: '#F8F6FC',
  surface: '#FFFFFF',
  surfaceSecondary: '#F2EFF8',

  // Text
  text: '#241B35',
  textSecondary: '#777185',
  textTertiary: '#A39BB2',
  textInverse: '#FFFFFF',

  // Status
  success: '#16A34A',
  successLight: '#E4F7EC',

  warning: '#D97706',
  warningLight: '#FFF4D9',

  error: '#DC2626',
  errorLight: '#FEECEC',

  info: '#2563EB',
  infoLight: '#EAF1FF',

  // UI
  border: '#DDD6FE',
  divider: '#EAE5F2',
  overlay: 'rgba(25, 12, 50, 0.48)',

  // Base
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
};

export const SPACING = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
};

export const FONT_SIZE = {
  xxs: 10,
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
};

export const FONT_WEIGHT = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  extrabold: '800',
} as const;

export const TYPOGRAPHY = {
  heading1: {
    fontSize: FONT_SIZE.xxxl,
    fontWeight: FONT_WEIGHT.extrabold,
  },
  heading2: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: FONT_WEIGHT.bold,
  },
  heading3: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.bold,
  },
  title: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.semibold,
  },
  body: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.regular,
  },
  bodySmall: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.regular,
  },
  caption: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.regular,
  },
};

export const BORDER_RADIUS = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 18,
  xl: 24,
  full: 999,
};

export const BORDER_WIDTH = {
  thin: 1,
  medium: 1.5,
  thick: 2,
};

export const COMPONENT_SIZES = {
  buttonHeight: 48,
  inputHeight: 48,
  iconButtonSize: 44,
  avatarSmall: 36,
  avatarMedium: 48,
  avatarLarge: 64,
  bottomNavigationHeight: 64,
};

export const SHADOWS = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  small: {
    shadowColor: '#392276',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  medium: {
    shadowColor: '#392276',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.09,
    shadowRadius: 8,
    elevation: 4,
  },
};