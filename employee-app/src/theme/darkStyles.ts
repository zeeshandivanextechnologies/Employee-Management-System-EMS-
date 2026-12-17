import { useAppTheme } from '../context/ThemeContext';

/**
 * Small helper for screens that still use hardcoded light colors inside
 * StyleSheet.create(). Returns style overrides that are empty in light mode
 * and dark-friendly in dim / dark mode.
 */
export function useDarkOverrides() {
  const { isDark } = useAppTheme();
  if (!isDark) {
    const off = undefined;
    return {
      text: off,
      muted: off,
      primary: off,
      danger: off,
      success: off,
      warning: off,
      card: off,
      surface: off,
      input: off,
      track: off,
      soft: off,
    } as Record<string, any>;
  }

  return {
    text: { color: '#F1F5F9' },
    muted: { color: '#94A3B8' },
    primary: { color: '#93C5FD' },
    danger: { color: '#FCA5A5' },
    success: { color: '#6EE7B7' },
    warning: { color: '#FCD34D' },
    card: { backgroundColor: '#0F172A', borderColor: '#1E293B' },
    surface: { backgroundColor: '#0F172A' },
    input: { backgroundColor: '#0F172A' },
    track: { backgroundColor: '#1E293B' },
    soft: { backgroundColor: '#1E293B' },
  } as Record<string, any>;
}
