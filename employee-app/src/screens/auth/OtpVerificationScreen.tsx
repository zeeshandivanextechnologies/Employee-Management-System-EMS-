import React, { useEffect, useRef, useState } from 'react';
import {
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  TextInput as RNTextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, HelperText, Surface, Text } from 'react-native-paper';
import { colors, radius } from '../../theme/tokens';

const API_BASE =
  Platform.OS === 'web' ? 'http://localhost:5000/api/v1' : 'http://192.168.1.4:5000/api/v1';

export default function OtpVerificationScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  const email = (globalThis as any).__emsResetEmail || '';
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendMsg, setResendMsg] = useState('');
  const [cooldown, setCooldown] = useState(30);
  const [error, setError] = useState('');
  const [verified, setVerified] = useState(false);

  const inputRefs = useRef<(React.ComponentRef<typeof RNTextInput> | null)[]>([]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleChangeDigit = (val: string, idx: number) => {
    const clean = val.replace(/[^0-9]/g, '').slice(-1);
    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    if (clean && idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleResend = async () => {
    if (!email || resending) return;
    setError('');
    setResendMsg('');
    setResending(true);
    try {
      const res = await fetch(`${API_BASE}/account/employee-forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || 'Unable to resend OTP');
      }
      setDigits(['', '', '', '', '', '']);
      setCooldown(30);
      setResendMsg('New 6-digit OTP sent to your email');
    } catch (err: any) {
      setError(err.message || 'Failed to resend OTP');
    } finally {
      setResending(false);
    }
  };

  const handleVerify = async () => {
    setError('');
    const otp = digits.join('');
    if (otp.length !== 6) {
      setError('Enter the 6-digit OTP code');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/account/employee-verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || 'Invalid or expired OTP');
      }
      setVerified(true);
      onNavigate?.('Reset Password');
    } catch (err: any) {
      setError(err.message || 'Verification failed');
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
                <Ionicons name="shield-checkmark-outline" size={26} color={colors.white} />
              </View>
            </View>
            <Text variant="headlineMedium" style={styles.title}>
              OTP Verification
            </Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              Enter the 6-digit code sent to {email || 'your work email'}
            </Text>
          </View>

          <Surface elevation={2} style={styles.formCard}>
            <View style={styles.otpRow}>
              {digits.map((d, i) => (
                <RNTextInput
                  key={i}
                  ref={(el) => {
                    inputRefs.current[i] = el;
                  }}
                  value={d}
                  onChangeText={(val) => handleChangeDigit(val, i)}
                  onKeyPress={({ nativeEvent }) => {
                    if (nativeEvent.key === 'Backspace' && !digits[i] && i > 0) {
                      inputRefs.current[i - 1]?.focus();
                    }
                  }}
                  keyboardType="number-pad"
                  maxLength={1}
                  style={[styles.otpBox, d ? styles.otpBoxFilled : null]}
                  textAlign="center"
                />
              ))}
            </View>

            <View style={styles.resendRow}>
              <Text style={styles.timer}>Didn&apos;t receive the code?</Text>
              <TouchableOpacity onPress={handleResend} disabled={resending || cooldown > 0}>
                <Text style={[styles.resend, (resending || cooldown > 0) && { opacity: 0.5 }]}>
                  {resending ? 'Sending...' : cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
                </Text>
              </TouchableOpacity>
            </View>

            {resendMsg ? (
              <Text style={styles.resendOk}>{resendMsg}</Text>
            ) : null}

            {error ? (
              <HelperText type="error" visible={Boolean(error)} style={{ paddingHorizontal: 0 }}>
                {error}
              </HelperText>
            ) : null}

            {verified ? (
              <View style={styles.successBox}>
                <Ionicons name="checkmark-circle" size={20} color={colors.success} />
                <Text style={styles.successText}>OTP Verified Successfully</Text>
              </View>
            ) : null}

            <Button
              mode="contained"
              loading={loading}
              disabled={loading}
              onPress={() => {
                if (verified && onNavigate) {
                  onNavigate('Reset Password');
                } else {
                  handleVerify();
                }
              }}
              style={styles.submitBtn}
              contentStyle={styles.submitContent}
              labelStyle={styles.submitLabel}
            >
              {verified ? 'Continue to Reset Password' : 'Verify & Continue'}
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
  formCard: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: 22, gap: 16 },
  otpRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  otpBox: {
    flex: 1,
    height: 52,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
    fontSize: 20,
    fontWeight: '800',
    color: colors.navy,
  },
  otpBoxFilled: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  resendRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  timer: { color: colors.textSecondary, fontSize: 12, fontWeight: '600' },
  resend: { color: colors.primary, fontSize: 13, fontWeight: '700' },
  resendOk: { color: colors.success, fontSize: 12, fontWeight: '700', textAlign: 'center' },
  successBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.successLight,
    padding: 12,
    borderRadius: radius.md,
  },
  successText: { color: colors.success, fontSize: 13, fontWeight: '800' },
  submitBtn: { borderRadius: radius.md, marginTop: 2 },
  submitContent: { height: 50 },
  submitLabel: { fontSize: 15, fontWeight: '800' },
});
