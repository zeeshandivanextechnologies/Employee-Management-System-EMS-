import { configureFonts, MD3LightTheme, type MD3Theme } from 'react-native-paper';
import { colors, fonts } from './tokens';

export const paperTheme: MD3Theme = {
  ...MD3LightTheme,
  roundness: 14,
  fonts: configureFonts({
    config: {
      fontFamily: fonts.sans,
    },
  }),
  colors: {
    ...MD3LightTheme.colors,
    primary: colors.primary,
    onPrimary: colors.white,
    primaryContainer: colors.primaryLight,
    onPrimaryContainer: colors.primaryDark,
    secondary: colors.accent,
    onSecondary: colors.white,
    secondaryContainer: '#E0F2FE',
    onSecondaryContainer: '#0369A1',
    tertiary: colors.purple,
    onTertiary: colors.white,
    tertiaryContainer: colors.purpleLight,
    onTertiaryContainer: colors.purple,
    background: colors.bg,
    onBackground: colors.text,
    surface: colors.surface,
    onSurface: colors.text,
    surfaceVariant: colors.surfaceAlt,
    onSurfaceVariant: colors.textSecondary,
    outline: colors.border,
    outlineVariant: '#CBD5E1',
    error: colors.danger,
    onError: colors.white,
    errorContainer: colors.dangerLight,
    onErrorContainer: colors.danger,
  },
};
