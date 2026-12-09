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
      const res = await fetch(`${API_BASE}/account/employee-forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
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
      <View style={styles.ringLarge} />
      <View style={styles.ringSmall} />

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {onBack ? (
            <TouchableOpacity onPress={onBack} style={styles.backBtn} activeOpacity={0.75}>
              <Ionicons name="arrow-back" size={18} color={colors.navy} />
              <Text style={styles.backText}>Back to Login</Text>
            </TouchableOpacity>
          ) : null}

          <View style={styles.hero}>
            <View style={styles.logoShadow}>
              <View style={styles.logoBox}>
                <Ionicons name="key-outline" size={26} color={colors.white} />
              </View>
            </View>
            <Text variant="headlineMedium" style={styles.title}>
              Forgot Password?
            </Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              We&apos;ll send a 6-digit verification code to your work email
            </Text>
          </View>

          <Surface elevation={2} style={styles.formCard}>
            <TextInput
              mode="outlined"
              label="Registered Work Email"
              value={email}
              onChangeText={setEmail}
              placeholder="name@company.com"
              keyboardType="email-address"
              autoCapitalize="none"
              outlineStyle={styles.inputOutline}
              left={<TextInput.Icon icon="email-outline" color={colors.textSecondary} />}
              style={styles.input}
            />

            {error ? (
              <HelperText type="error" visible={Boolean(error)} style={{ paddingHorizontal: 0 }}>
                {error}
              </HelperText>
            ) : null}

            {sentOtp ? (
              <View style={styles.infoBox}>
                <Ionicons name="checkmark-circle" size={20} color={colors.success} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.infoTitle}>Reset code sent!</Text>
                  <Text style={styles.infoText}>
                    Check your email ({email}) for the 6-digit verification code.
                  </Text>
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
              style={styles.submitBtn}
              contentStyle={styles.submitContent}
              labelStyle={styles.submitLabel}
            >
              {sentOtp ? 'Continue to OTP Verification' : 'Send Verification Code'}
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
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.successLight,
    padding: 12,
    borderRadius: radius.md,
  },
  infoTitle: { color: colors.success, fontSize: 13, fontWeight: '800' },
  infoText: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  submitBtn: { borderRadius: radius.md, marginTop: 4 },
  submitContent: { height: 50 },
  submitLabel: { fontSize: 15, fontWeight: '800' },
});
