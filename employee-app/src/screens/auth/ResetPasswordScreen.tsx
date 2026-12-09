import React, { useState } from 'react';
import {
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, HelperText, Surface, Text, TextInput } from 'react-native-paper';
import { colors, radius } from '../../theme/tokens';

const API_BASE =
  Platform.OS === 'web' ? 'http://localhost:5000/api/v1' : 'http://192.168.1.8:5000/api/v1';

export default function ResetPasswordScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  const email = (globalThis as any).__emsResetEmail || '';
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const handleReset = async () => {
    setError('');
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/account/employee-reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, newPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || 'Failed to reset password');
      }
      setDone(true);
      onNavigate?.('Login');
    } catch (err: any) {
      setError(err.message || 'Unable to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.ringLarge} />
      <View style={styles.ringSmall} />

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {onBack ? (
            <TouchableOpacity onPress={onBack} style={styles.backBtn} activeOpacity={0.75}>
              <Ionicons name="arrow-back" size={18} color={colors.navy} />
              <Text style={styles.backText}>Back</Text>
            </TouchableOpacity>
          ) : null}

          <View style={styles.hero}>
            <View style={styles.logoShadow}>
              <View style={styles.logoBox}>
                <Ionicons name="lock-open-outline" size={26} color={colors.white} />
              </View>
            </View>
            <Text variant="headlineMedium" style={styles.title}>
              Reset Password
            </Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              Create a strong new password for your account
            </Text>
          </View>

          <Surface elevation={2} style={styles.formCard}>
            <TextInput
              mode="outlined"
              label="New Password"
              value={newPassword}
              onChangeText={setNewPassword}
              placeholder="Minimum 6 characters"
              secureTextEntry={!showNew}
              outlineStyle={styles.inputOutline}
              left={<TextInput.Icon icon="lock-outline" color={colors.textSecondary} />}
              right={
                <TextInput.Icon
                  icon={showNew ? 'eye-off-outline' : 'eye-outline'}
                  color={colors.textSecondary}
                  onPress={() => setShowNew((p) => !p)}
                />
              }
              style={styles.input}
            />

            <TextInput
              mode="outlined"
              label="Confirm New Password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Re-enter new password"
              secureTextEntry={!showConfirm}
              outlineStyle={styles.inputOutline}
              left={<TextInput.Icon icon="lock-check-outline" color={colors.textSecondary} />}
              right={
                <TextInput.Icon
                  icon={showConfirm ? 'eye-off-outline' : 'eye-outline'}
                  color={colors.textSecondary}
                  onPress={() => setShowConfirm((p) => !p)}
                />
              }
              style={styles.input}
            />

            {error ? (
              <HelperText type="error" visible={Boolean(error)} style={styles.errorText}>
                {error}
              </HelperText>
            ) : null}

            {done ? (
              <View style={styles.successBox}>
                <Ionicons name="checkmark-circle" size={20} color={colors.success} />
                <Text style={styles.successText}>Password updated! You can sign in now.</Text>
              </View>
            ) : null}

            <Button
              mode="contained"
              loading={loading}
              disabled={loading}
              onPress={() => {
                if (done) {
                  onNavigate?.('Login');
                } else {
                  handleReset();
                }
              }}
              style={styles.submitBtn}
              contentStyle={styles.submitContent}
              labelStyle={styles.submitLabel}
            >
              {done ? 'Back to Login' : 'Update Password'}
            </Button>
          </Surface>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  ringLarge: {
    position: 'absolute',
    top: -120,
    right: -100,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: colors.primaryLight,
    opacity: 0.75,
  },
  ringSmall: {
    position: 'absolute',
    bottom: -90,
    left: -90,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: '#E0F2FE',
    opacity: 0.65,
  },
  container: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  content: { gap: 20 },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  backText: { color: colors.navy, fontSize: 13, fontWeight: '700' },
  hero: { alignItems: 'center', gap: 6 },
  logoShadow: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
    padding: 5,
    marginBottom: 8,
    shadowColor: colors.primary,
    shadowOpacity: 0.2,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  logoBox: {
    flex: 1,
    borderRadius: 15,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontWeight: '900', color: colors.navy, letterSpacing: -0.5 },
  subtitle: { color: colors.textSecondary, textAlign: 'center', paddingHorizontal: 12 },
  formCard: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: 22, gap: 14 },
  input: { backgroundColor: colors.surface },
  inputOutline: { borderRadius: radius.md },
  errorText: { paddingHorizontal: 0 },
  successBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.successLight,
    padding: 12,
    borderRadius: radius.md,
  },
  successText: { color: colors.success, fontSize: 13, fontWeight: '800', flex: 1 },
  submitBtn: { borderRadius: radius.md, marginTop: 4 },
  submitContent: { height: 50 },
  submitLabel: { fontSize: 15, fontWeight: '800' },
});
