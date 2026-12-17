import React, { useState } from 'react';
import {
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Text, TextInput } from 'react-native-paper';
import { colors } from '../../theme/tokens';
import { apiClient } from '../../config/api';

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
      const res = await apiClient.post('/account/employee-reset-password', { email, newPassword });
      const data = res.data;
      if (!data?.success) {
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
      {/* <StatusBar barStyle="light-content" backgroundColor="#1E3A8A" translucent={false} /> */}
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Hero */}
        <View style={styles.hero}>
          {onBack ? (
            <TouchableOpacity onPress={onBack} style={styles.backRow} activeOpacity={0.7}>
              <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
              <Text style={styles.backText}>Back</Text>
            </TouchableOpacity>
          ) : null}
          <View style={styles.heroContent}>
            <View style={styles.heroIconWrap}>
              <Ionicons name="lock-open-outline" size={32} color="#FFFFFF" />
            </View>
            <Text style={styles.heroTitle}>Set new password</Text>
            <Text style={styles.heroSub}>Choose a strong password to secure your account.</Text>
          </View>
          <View style={styles.heroArt}>
            <View style={[styles.heroCircle, styles.heroCircleLg]} />
            <View style={[styles.heroCircle, styles.heroCircleSm]} />
          </View>
        </View>

        {/* Card */}
        <View style={styles.formWrap}>
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>Create password</Text>
            <Text style={styles.formHint}>Use at least 6 characters. Mix letters, numbers, and symbols for better strength.</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>New password</Text>
              <TextInput
                mode="outlined"
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="Minimum 6 characters"
                placeholderTextColor="#94A3B8"
                secureTextEntry={!showNew}
                outlineColor="#E2E8F0"
                activeOutlineColor="#2563EB"
                style={styles.input}
                contentStyle={styles.inputContent}
                left={<TextInput.Icon icon="lock-outline" color="#64748B" />}
                right={
                  <TextInput.Icon
                    icon={showNew ? 'eye-off-outline' : 'eye-outline'}
                    color="#64748B"
                    onPress={() => setShowNew((p) => !p)}
                  />
                }
              />
            </View>

            {newPassword.length > 0 ? (() => {
              const rLen = newPassword.length >= 8;
              const rUpper = /[A-Z]/.test(newPassword);
              const rNum = /[0-9]/.test(newPassword);
              const rSpec = /[^A-Za-z0-9]/.test(newPassword);
              const score = [rLen, rUpper, rNum, rSpec].filter(Boolean).length;
              const label = score <= 1 ? 'Weak' : score <= 3 ? 'Medium' : 'Strong';
              const barColor = score <= 1 ? colors.danger : score <= 3 ? colors.warning : colors.success;
              return (
                <View style={styles.strengthBlock}>
                  <View style={styles.strengthHeader}>
                    <Text style={styles.strengthLabel}>Password strength</Text>
                    <Text style={[styles.strengthValue, { color: barColor }]}>{label}</Text>
                  </View>
                  <View style={styles.strengthTrack}>
                    <View style={[styles.strengthFill, { width: `${(score / 4) * 100}%`, backgroundColor: barColor }]} />
                  </View>
                  <View style={styles.strengthRules}>
                    {[
                      { ok: rLen, text: '8+ characters' },
                      { ok: rUpper, text: 'Uppercase' },
                      { ok: rNum, text: 'Number' },
                      { ok: rSpec, text: 'Symbol' },
                    ].map((r) => (
                      <Text key={r.text} style={[styles.ruleText, { color: r.ok ? colors.success : '#94A3B8' }]}>
                        {r.ok ? '✓' : '•'} {r.text}
                      </Text>
                    ))}
                  </View>
                </View>
              );
            })() : null}

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Confirm password</Text>
              <TextInput
                mode="outlined"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Re-enter new password"
                placeholderTextColor="#94A3B8"
                secureTextEntry={!showConfirm}
                outlineColor="#E2E8F0"
                activeOutlineColor="#2563EB"
                style={styles.input}
                contentStyle={styles.inputContent}
                left={<TextInput.Icon icon="lock-check-outline" color="#64748B" />}
                right={
                  <TextInput.Icon
                    icon={showConfirm ? 'eye-off-outline' : 'eye-outline'}
                    color="#64748B"
                    onPress={() => setShowConfirm((p) => !p)}
                  />
                }
              />
            </View>

            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={18} color="#DC2626" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {done ? (
              <View style={styles.successBox}>
                <Ionicons name="checkmark-circle" size={20} color="#15803D" />
                <Text style={styles.successText}>Password updated. You can sign in now.</Text>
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
              buttonColor="#2563EB"
              style={styles.submitBtn}
              contentStyle={styles.submitBtnContent}
              labelStyle={styles.submitBtnLabel}
            >
              {done ? 'Back to sign in' : 'Update password'}
            </Button>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 0) : 0,
  },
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
  inputGroup: { marginBottom: 16 },
  inputLabel: { fontSize: 13, fontWeight: '700', color: '#334155', marginBottom: 8 },
  input: { backgroundColor: '#FFFFFF' },
  inputContent: { minHeight: 52 },
  strengthBlock: { marginBottom: 20 },
  strengthHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  strengthLabel: { fontSize: 12, fontWeight: '600', color: '#64748B' },
  strengthValue: { fontSize: 12, fontWeight: '800' },
  strengthTrack: { height: 6, borderRadius: 3, backgroundColor: '#E2E8F0', overflow: 'hidden' },
  strengthFill: { height: '100%', borderRadius: 3 },
  strengthRules: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 },
  ruleText: { fontSize: 12, fontWeight: '600' },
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
    gap: 8,
    backgroundColor: '#ECFDF5',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  successText: { flex: 1, color: '#15803D', fontSize: 14, fontWeight: '700', lineHeight: 20 },
  submitBtn: { marginTop: 8, borderRadius: 14 },
  submitBtnContent: { height: 52 },
  submitBtnLabel: { fontSize: 16, fontWeight: '800' },
});