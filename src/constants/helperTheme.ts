import { COLORS } from './theme';

/**
 * Helper-app palette (yellow, white and navy). Kept separate from COLORS so that
 * customer, login and registration screens are unaffected.
 *
 * primary is the navy "ink" for text, icons and dark panels. accent is the yellow
 * used for actions; always put onAccent (navy) on top of it, never white.
 */
export const HELPER_COLORS = {
  ...COLORS,
  primary: '#17152B',
  primaryDark: '#0F0E1F',
  primaryLight: '#FFF4D6',
  primaryMuted: '#F7DC85',
  accent: '#FFC61A',
  onAccent: '#17152B',
  progress: '#0F7B5A',
  background: '#FFFFFF',
  surfaceSecondary: '#F2F2F6',
  text: '#17152B',
  textSecondary: '#5C596E',
  textTertiary: '#8E8B9C',
  border: '#E4E3EA',
  divider: '#EDECF1',
  overlay: 'rgba(15, 14, 31, 0.5)',
};
