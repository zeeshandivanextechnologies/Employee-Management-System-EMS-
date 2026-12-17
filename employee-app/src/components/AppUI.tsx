import React from 'react';
import {
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Surface } from 'react-native-paper';
import { colors, fonts, radius, spacing } from '../theme/tokens';
import { translateTitle, useAppLang } from '../theme/i18n';
import { useAppTheme } from '../context/ThemeContext';

export function ScreenShell({
  title,
  subtitle,
  onBack,
  rightAction,
  children,
  darkHeader = true,
  scrollKey,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightAction?: React.ReactNode;
  children: React.ReactNode;
  darkHeader?: boolean;
  scrollKey?: string;
}) {
  const scrollRef = React.useRef<any>(null);
  const restoredRef = React.useRef(false);
  const lang = useAppLang();
  const { isDark } = useAppTheme();
  return (
    <SafeAreaView style={[styles.safe, isDark && { backgroundColor: '#020617' }]}>
      <Surface elevation={1} style={[styles.header, isDark && { backgroundColor: '#0F172A', borderBottomColor: '#1E293B' }]}>
        <View style={styles.headerRow}>
          {onBack ? (
            <TouchableOpacity
              onPress={onBack}
              style={[styles.backBtn, isDark && { backgroundColor: '#1E293B', borderColor: '#334155' }]}
              activeOpacity={0.75}
            >
              <Ionicons name="arrow-back" size={18} color={isDark ? '#E2E8F0' : colors.navy} />
            </TouchableOpacity>
          ) : null}
          <View style={styles.headerTextWrap}>
            <Text style={[styles.headerTitle, isDark && { color: '#F8FAFC' }]} numberOfLines={1}>
              {translateTitle(title, lang)}
            </Text>
            {subtitle ? (
              <Text style={[styles.headerSub, isDark && { color: '#94A3B8' }]} numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
          </View>
          {rightAction ? <View style={styles.rightWrap}>{rightAction}</View> : null}
        </View>
      </Surface>
      <ScrollView
        ref={scrollRef}
        style={isDark && { backgroundColor: '#020617' }}
        contentContainerStyle={[styles.scrollBody, isDark && { backgroundColor: '#020617' }]}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onContentSizeChange={() => {
          if (!scrollKey || restoredRef.current) return;
          const saved = (globalThis as any).__emsScrollMap?.[scrollKey];
          if (typeof saved === 'number' && saved > 0) {
            restoredRef.current = true;
            scrollRef.current?.scrollTo({ y: saved, animated: false });
          }
        }}
        onScroll={(e) => {
          if (!scrollKey) return;
          (globalThis as any).__emsScrollMap = (globalThis as any).__emsScrollMap || {};
          (globalThis as any).__emsScrollMap[scrollKey] = e.nativeEvent.contentOffset.y;
        }}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  const { isDark } = useAppTheme();
  return (
    <Surface
      elevation={1}
      style={[
        styles.card,
        isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' },
        style,
      ]}
    >
      {children}
    </Surface>
  );
}

export function Badge({
  label,
  tone = 'info',
}: {
  label: string;
  tone?: 'info' | 'success' | 'warning' | 'danger' | 'purple' | 'neutral';
}) {
  const { isDark } = useAppTheme();
  const map = {
    info: { bg: colors.primaryLight, fg: colors.primary },
    success: { bg: colors.successLight, fg: colors.success },
    warning: { bg: colors.warningLight, fg: colors.warning },
    danger: { bg: colors.dangerLight, fg: colors.danger },
    purple: { bg: colors.purpleLight, fg: colors.purple },
    neutral: { bg: '#F1F5F9', fg: colors.textSecondary },
  }[tone];
  const darkFg = {
    info: '#93C5FD',
    success: '#6EE7B7',
    warning: '#FCD34D',
    danger: '#FCA5A5',
    purple: '#C4B5FD',
    neutral: '#E2E8F0',
  }[tone];

  return (
    <View style={[styles.badge, { backgroundColor: isDark ? '#1E293B' : map.bg }]}>
      <Text style={[styles.badgeText, { color: isDark ? darkFg : map.fg }]}>{label}</Text>
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  variant = 'primary',
  style,
}: {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'dark' | 'outline' | 'danger';
  style?: ViewStyle;
}) {
  const { isDark } = useAppTheme();
  const bg =
    variant === 'dark'
      ? colors.navy
      : variant === 'danger'
        ? colors.danger
        : variant === 'outline'
          ? isDark ? '#0F172A' : colors.surface
          : colors.primary;
  const textColor = variant === 'outline' ? (isDark ? '#93C5FD' : colors.primary) : colors.white;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.82}
      style={[
        styles.btn,
        { backgroundColor: bg },
        variant === 'outline' && { borderWidth: 1.5, borderColor: isDark ? '#93C5FD' : colors.primary },
        style,
      ]}
    >
      <Text style={[styles.btnText, { color: textColor }]}>{label}</Text>
    </TouchableOpacity>
  );
}

export function SectionTitle({
  title,
  actionLabel,
  onAction,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { isDark } = useAppTheme();
  return (
    <View style={styles.sectionRow}>
      <Text style={[styles.sectionTitle, isDark && { color: '#E2E8F0' }]}>{title}</Text>
      {actionLabel && onAction ? (
        <TouchableOpacity onPress={onAction}>
          <Text style={[styles.sectionAction, isDark && { color: '#93C5FD' }]}>{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export function InputField({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  keyboardType,
  multiline,
}: {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  multiline?: boolean;
}) {
  const { isDark } = useAppTheme();
  return (
    <View style={styles.inputWrap}>
      <Text style={[styles.inputLabel, isDark && { color: '#94A3B8' }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={isDark ? '#64748B' : colors.textMuted}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        multiline={multiline}
        style={[
          styles.input,
          isDark && { backgroundColor: '#0F172A', borderColor: '#334155', color: '#F1F5F9' },
          multiline && { minHeight: 88, textAlignVertical: 'top', paddingTop: 12 },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    paddingHorizontal: spacing.md,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) + 10 : 12,
    paddingBottom: 14,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTextWrap: {
    flex: 1,
  },
  rightWrap: {
    marginLeft: 8,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  headerTitle: { fontFamily: fonts.sans, color: colors.navy, fontSize: 20, fontWeight: '900', letterSpacing: -0.4 },
  headerSub: { fontFamily: fonts.sans, color: colors.textSecondary, fontSize: 12, marginTop: 2, fontWeight: '500' },
  scrollBody: { padding: spacing.md, gap: 12, paddingBottom: 28 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOpacity: 0.06,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
  },
  badgeText: { fontFamily: fonts.sans, fontSize: 11, fontWeight: '700' },
  btn: {
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: { fontFamily: fonts.sans, fontSize: 15, fontWeight: '700' },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  sectionTitle: { fontFamily: fonts.sans, fontSize: 15, fontWeight: '800', color: colors.text },
  sectionAction: { fontFamily: fonts.sans, fontSize: 13, fontWeight: '700', color: colors.primary },
  inputWrap: { gap: 6 },
  inputLabel: { fontFamily: fonts.sans, fontSize: 12, fontWeight: '700', color: colors.textSecondary },
  input: {
    fontFamily: fonts.sans,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: colors.text,
  },
});
