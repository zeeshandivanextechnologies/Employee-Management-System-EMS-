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
import { Button, Text } from 'react-native-paper';
import { apiClient } from '../../config/api';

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
    const joined = next.join('');
    if (clean && joined.length === 6) {
      void handleVerify(joined);
    }
  };

  const handleResend = async () => {
    if (!email || resending) return;
    setError('');
    setResendMsg('');
    setResending(true);
    try {
      const res = await apiClient.post('/account/employee-forgot-password', { email });
      const data = res.data;
      if (!data?.success) {
        throw new Error(data?.message || 'Unable to resend OTP');
      }
      setDigits(['', '', '', '', '', '']);
      setCooldown(30);
      setResendMsg('New 6-digit code sent to your email');
    } catch (err: any) {
      setError(err.message || 'Failed to resend OTP');
    } finally {
      setResending(false);
    }
  };

  const handleVerify = async (otpOverride?: string) => {
    setError('');
    const otp = otpOverride ?? digits.join('');
    if (otp.length !== 6) {
      setError('Enter the 6-digit OTP code');
      return;
    }
    setLoading(true);
    try {
      const res = await apiClient.post('/account/employee-verify-otp', { email, otp });
      const data = res.data;
      if (!data?.success) {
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
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Hero */}
        <View style={styles.hero}>
          <TouchableOpacity onPress={onBack} style={styles.backRow} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>
          <View style={styles.heroContent}>
            <View style={styles.heroIconWrap}>
              <Ionicons name="shield-checkmark-outline" size={32} color="#FFFFFF" />
            </View>
            <Text style={styles.heroTitle}>Verify code</Text>
            <Text style={styles.heroSub}>
              Enter the 6-digit code sent to{'\n'}
              <Text style={styles.heroEmail}>{email || 'your work email'}</Text>
            </Text>
          </View>
          <View style={styles.heroArt}>
            <View style={[styles.heroCircle, styles.heroCircleLg]} />
            <View style={[styles.heroCircle, styles.heroCircleSm]} />
          </View>
        </View>

        {/* Card */}
        <View style={styles.formWrap}>
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>Enter OTP</Text>
            <Text style={styles.formHint}>Check your inbox (and spam) for the code.</Text>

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
              <Text style={styles.resendLabel}>Didn’t receive it?</Text>
              <TouchableOpacity onPress={handleResend} disabled={resending || cooldown > 0}>
                <Text style={[styles.resendLink, (resending || cooldown > 0) && { opacity: 0.5 }]}>
                  {resending ? 'Sending…' : cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
                </Text>
              </TouchableOpacity>
            </View>

            {resendMsg ? <Text style={styles.resendOk}>{resendMsg}</Text> : null}

            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={18} color="#DC2626" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {verified ? (
              <View style={styles.successBox}>
                <Ionicons name="checkmark-circle" size={20} color="#15803D" />
                <Text style={styles.successText}>Code verified</Text>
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
              buttonColor="#2563EB"
              style={styles.submitBtn}
              contentStyle={styles.submitBtnContent}
              labelStyle={styles.submitBtnLabel}
            >
              {verified ? 'Continue' : 'Verify & continue'}
            </Button>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F1F5F9' },
  container: { flexGrow: 1 },
  hero: {
    backgroundColor: '#1E3A8A',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 48,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
  },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 24, alignSelf: 'flex-start' },
  backText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  heroContent: { maxWidth: 340 },
  heroIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  heroTitle: { fontSize: 30, lineHeight: 38, fontWeight: '900', color: '#FFFFFF', letterSpacing: -0.6 },
  heroSub: { fontSize: 15, lineHeight: 24, color: 'rgba(255,255,255,0.78)', marginTop: 10 },
  heroEmail: { color: '#FFFFFF', fontWeight: '700' },
  heroArt: { position: 'absolute', right: -20, top: 40 },
  heroCircle: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.08)' },
  heroCircleLg: { width: 200, height: 200, right: 0, top: 0 },
  heroCircleSm: { width: 120, height: 120, right: 80, top: 90 },
  formWrap: { paddingHorizontal: 20, marginTop: -24 },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#0F172A',
    shadowOpacity: 0.1,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 16 },
    elevation: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  formTitle: { fontSize: 22, fontWeight: '800', color: '#0F172A', letterSpacing: -0.4 },
  formHint: { fontSize: 14, color: '#64748B', marginTop: 6, marginBottom: 24, lineHeight: 20 },
  otpRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginBottom: 20 },
  otpBox: {
    flex: 1,
    height: 52,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
  },
  otpBoxFilled: { borderColor: '#2563EB', backgroundColor: '#EFF6FF' },
  resendRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  resendLabel: { color: '#64748B', fontSize: 13, fontWeight: '500' },
  resendLink: { color: '#2563EB', fontSize: 13, fontWeight: '700' },
  resendOk: { color: '#15803D', fontSize: 13, fontWeight: '600', textAlign: 'center', marginBottom: 8 },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  errorText: { flex: 1, color: '#B91C1C', fontSize: 14, lineHeight: 20 },
  successBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#ECFDF5',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  successText: { color: '#15803D', fontSize: 14, fontWeight: '700' },
  submitBtn: { marginTop: 8, borderRadius: 14 },
  submitBtnContent: { height: 52 },
  submitBtnLabel: { fontSize: 16, fontWeight: '800' },
});