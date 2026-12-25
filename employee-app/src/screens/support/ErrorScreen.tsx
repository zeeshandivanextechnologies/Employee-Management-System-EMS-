import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../../theme/tokens';

interface ErrorScreenProps {
  code?: string | number;
  title?: string;
  message?: string;
  onGoBack?: () => void;
  onGoHome?: () => void;
  onRetry?: () => void;
  navigation?: any;
}

export default function ErrorScreen({
  code = '404',
  title = 'Something Went Wrong',
  message = "We couldn't load this page right now. Please try again or return to the dashboard.",
  onGoBack,
  onGoHome,
  onRetry,
  navigation,
}: ErrorScreenProps) {
  const handleBack = () => {
    if (onGoBack) return onGoBack();
    if (navigation?.canGoBack?.()) navigation.goBack();
  };

  const handleHome = () => {
    if (onGoHome) return onGoHome();
    if (navigation?.navigate) navigation.navigate('Home');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.glowTop} />
        <View style={styles.glowBottom} />

        <View style={styles.card}>
          <View style={styles.iconBadge}>
            <Ionicons name="warning-outline" size={34} color={colors.primary} />
          </View>

          <Text style={styles.code}>{code}</Text>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>

          <View style={styles.actions}>
            {onRetry && (
              <TouchableOpacity style={styles.primaryBtn} onPress={onRetry} activeOpacity={0.85}>
                <Ionicons name="refresh" size={18} color={colors.white} />
                <Text style={styles.primaryBtnText}>Try Again</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={onRetry ? styles.secondaryBtn : styles.primaryBtn}
              onPress={handleHome}
              activeOpacity={0.85}
            >
              <Ionicons
                name="home-outline"
                size={18}
                color={onRetry ? colors.primary : colors.white}
              />
              <Text style={onRetry ? styles.secondaryBtnText : styles.primaryBtnText}>
                Go to Home
              </Text>
            </TouchableOpacity>

            {(onGoBack || navigation?.canGoBack?.()) && (
              <TouchableOpacity style={styles.ghostBtn} onPress={handleBack} activeOpacity={0.8}>
                <Ionicons name="arrow-back" size={16} color={colors.textSecondary} />
                <Text style={styles.ghostBtnText}>Go Back</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
    overflow: 'hidden',
  },
  glowTop: {
    position: 'absolute',
    top: -90,
    right: -70,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(79, 70, 229, 0.10)',
  },
  glowBottom: {
    position: 'absolute',
    bottom: -90,
    left: -70,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(6, 182, 212, 0.10)',
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
    shadowColor: colors.navy,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 18,
    elevation: 4,
  },
  iconBadge: {
    width: 72,
    height: 72,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: '#E0E7FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  code: {
    fontSize: 52,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: -1,
    lineHeight: 58,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.navy,
    marginTop: 6,
    textAlign: 'center',
  },
  message: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
    marginTop: 8,
    marginBottom: spacing.lg,
  },
  actions: {
    width: '100%',
    gap: 10,
  },
  primaryBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    paddingVertical: 13,
    borderRadius: radius.md,
  },
  primaryBtnText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: '#E0E7FF',
    paddingVertical: 13,
    borderRadius: radius.md,
  },
  secondaryBtnText: {
    color: colors.primaryDark,
    fontSize: 14,
    fontWeight: '700',
  },
  ghostBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: radius.md,
  },
  ghostBtnText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
});
