import { Platform } from 'react-native';

export const colors = {
  bg: '#F3F6FA',
  surface: '#FFFFFF',
  surfaceAlt: '#F8FAFC',
  navy: '#0F172A',
  navyLight: '#1E293B',
  primary: '#4F46E5',
  primaryDark: '#4338CA',
  primaryLight: '#EEF2FF',
  accent: '#06B6D4',
  success: '#059669',
  successLight: '#ECFDF5',
  warning: '#D97706',
  warningLight: '#FFFBEB',
  danger: '#DC2626',
  dangerLight: '#FEF2F2',
  purple: '#7C3AED',
  purpleLight: '#F5F3FF',
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  border: '#E2E8F0',
  white: '#FFFFFF',
};

export const fonts = {
  sans: Platform.select({
    web: '"Poppins", "Inter", Roboto, sans-serif',
    default: 'Poppins',
  }),
};

export const radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
};

export const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 20,
  xl: 24,
};
