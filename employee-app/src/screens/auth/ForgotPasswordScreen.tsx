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
import { Button, Text, TextInput } from 'react-native-paper';
import { apiClient } from '../../config/api';

export default function ForgotPasswordScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sentOtp, setSentOtp] = useState('');

  const handleSend = async () => {
    setError('');
    if (!email.trim()) {
      setError('Registered Work Email is required');
      return;
    }
    setLoading(true);
    try {
      const res = await apiClient.post('/account/employee-forgot-password', {
        email: email.trim(),
      });
      const data = res.data;
      if (!data?.success) {
        throw new Error(data?.message || 'Unable to send verification code');
      }
      (globalThis as any).__emsResetEmail = email.trim();
      setSentOtp(data.devOtp || 'sent');
      onNavigate?.('OTP Verification');
    } catch (err: any) {
      setError(err.message || 'Failed to connect to server');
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
        {/* Hero header */}
        <View style={styles.hero}>
          <TouchableOpacity onPress={onBack} style={styles.backRow} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
            <Text style={styles.backText}>Back to sign in</Text>
          </TouchableOpacity>
          <View style={styles.heroContent}>
            <View style={styles.heroIconWrap}>
              <Ionicons name="key-outline" size={32} color="#FFFFFF" />
            </View>
            <Text style={styles.heroTitle}>Reset password</Text>
            <Text style={styles.heroSub}>
              Enter your work email and we’ll send you a 6-digit verification code.
            </Text>
          </View>
          <View style={styles.heroArt}>
            <View style={[styles.heroCircle, styles.heroCircleLg]} />
            <View style={[styles.heroCircle, styles.heroCircleSm]} />
          </View>
        </View>

        {/* Form card */}
        <View style={styles.formWrap}>
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>Forgot password?</Text>
            <Text style={styles.formHint}>We’ll email you a code to verify your identity.</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Work email</Text>
              <TextInput
                mode="outlined"
                value={email}
                onChangeText={setEmail}
                placeholder="name@company.com"
                placeholderTextColor="#94A3B8"
                keyboardType="email-address"
                autoCapitalize="none"
                outlineColor="#E2E8F0"
                activeOutlineColor="#2563EB"
                style={styles.input}
                contentStyle={styles.inputContent}
                left={<TextInput.Icon icon="email-outline" color="#64748B" />}
              />
            </View>

            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={18} color="#DC2626" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {sentOtp ? (
              <View style={styles.successBox}>
                <Ionicons name="checkmark-circle" size={20} color="#15803D" />
                <View style={{ flex: 1 }}>
                  <Text style={styles.successTitle}>Code sent</Text>
                  <Text style={styles.successDesc}>Check {email || 'your email'} for the 6-digit code.</Text>
                </View>
              </View>
            ) : null}

            <Button
              mode="contained"
              loading={loading}
              disabled={loading}
              onPress={() => {
                if (sentOtp && onNavigate) {
                  onNavigate('OTP Verification');
                } else {
                  handleSend();
                }
              }}
              buttonColor="#2563EB"
              style={styles.submitBtn}
              contentStyle={styles.submitBtnContent}
              labelStyle={styles.submitBtnLabel}
            >
              {sentOtp ? 'Continue to verification' : 'Send verification code'}
            </Button>
          </View>

          <Text style={styles.trustNote}>
            <Ionicons name="shield-checkmark" size={14} color="#64748B" />  Your information is kept secure
          </Text>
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
  heroContent: { maxWidth: 320 },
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
  inputGroup: { marginBottom: 8 },
  inputLabel: { fontSize: 13, fontWeight: '700', color: '#334155', marginBottom: 8 },
  input: { backgroundColor: '#FFFFFF' },
  inputContent: { minHeight: 52 },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    padding: 12,
    borderRadius: 12,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  errorText: { flex: 1, color: '#B91C1C', fontSize: 14, lineHeight: 20 },
  successBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: '#ECFDF5',
    padding: 14,
    borderRadius: 12,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  successTitle: { color: '#15803D', fontSize: 14, fontWeight: '800' },
  successDesc: { color: '#166534', fontSize: 13, marginTop: 2, lineHeight: 18 },
  submitBtn: { marginTop: 24, borderRadius: 14 },
  submitBtnContent: { height: 52 },
  submitBtnLabel: { fontSize: 16, fontWeight: '800' },
  trustNote: {
    textAlign: 'center',
    marginTop: 24,
    marginBottom: 32,
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
});