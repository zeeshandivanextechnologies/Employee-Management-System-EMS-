import React, { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { Ionicons } from '@expo/vector-icons';
import { Button, Text, TextInput } from 'react-native-paper';
import { apiClient } from '../../config/api';

export default function LoginScreen({ onNavigate }: { onNavigate?: (s: string) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [biometricEnabled, setBiometricEnabled] = useState(
    Boolean((globalThis as any).__emsBiometricLock)
  );

  useEffect(() => {
    const empCode =
      (globalThis as any).__emsEmployeeCode || (globalThis as any).__emsBiometricEmpCode;
    if (!empCode) return;
    apiClient
      .get(`/account/employee-profile?employeeCode=${encodeURIComponent(empCode)}`)
      .then((res) => {
        const data = res.data;
        if (data?.user?.profileData?.settings?.biometric) {
          (globalThis as any).__emsBiometricLock = true;
          (globalThis as any).__emsBiometricEmpCode = empCode;
          setBiometricEnabled(true);
        }
      })
      .catch(() => { });
  }, []);

  const handleBiometricLogin = async () => {
    setError('');
    const bioEmpCode = (globalThis as any).__emsBiometricEmpCode;
    if (!bioEmpCode) {
      setError('Please sign in once with email & password first');
      return;
    }
    if (Platform.OS === 'web') {
      (globalThis as any).__emsEmployeeCode = bioEmpCode;
      onNavigate?.('Home Dashboard');
      return;
    }
    try {
      const res = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Login with Fingerprint or Face Unlock',
        fallbackLabel: 'Use Device PIN',
        cancelLabel: 'Cancel',
        disableDeviceFallback: false,
      });
      if (res.success) {
        (globalThis as any).__emsEmployeeCode = bioEmpCode;
        onNavigate?.('Home Dashboard');
      } else {
        setError('Biometric authentication cancelled');
      }
    } catch {
      setError('Biometric login failed — use email & password');
    }
  };

  const handleLogin = async () => {
    setError('');
    if (!email.trim() || !password) {
      setError('Work Email and Password are required');
      return;
    }
    setLoading(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    try {
      const res = await apiClient.post(
        '/account/employee-login',
        { email: email.trim(), password },
        { signal: controller.signal }
      );
      const data = res.data;
      if (!data?.success) {
        throw new Error(data?.message || 'Invalid work email or password');
      }
      const code = data.user?.employeeCode || 'EMP001';
      (globalThis as any).__emsEmployeeCode = code;
      try {
        if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
          localStorage.setItem('ems_employee_code', code);
        } else {
          AsyncStorage.setItem('ems_employee_code', code).catch(() => {});
        }
      } catch {
        // ignore
      }
      onNavigate?.('Home Dashboard');
    } catch (err: any) {
      setError(
        err?.name === 'AbortError'
          ? 'Server timeout (6s) — check backend/Wi-Fi IP'
          : err.message || 'Unable to connect to server'
      );
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
        >
          {/* Hero header */}
          <View style={styles.hero}>
            <View style={styles.heroTopRow}>
              <View style={styles.logoPill}>
                <Ionicons name="layers" size={20} color="#FFFFFF" />
                <Text style={styles.logoPillText}>EMS</Text>
              </View>
            </View>
            <View style={styles.heroContent}>
              <Text style={styles.heroTitle}>Sign in to{'\n'}your workspace</Text>
              <Text style={styles.heroSub}>Attendance, payslips, tasks & approvals — all in one place.</Text>
            </View>
            <View style={styles.heroArt}>
              <View style={[styles.heroCircle, styles.heroCircleLg]} />
              <View style={[styles.heroCircle, styles.heroCircleSm]} />
            </View>
          </View>

          {/* Form card */}
          <View style={styles.formWrap}>
            <View style={styles.formCard}>
              <Text style={styles.formTitle}>Welcome back</Text>
              <Text style={styles.formHint}>Enter your work credentials to continue</Text>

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
                  returnKeyType="next"
                  outlineColor="#E2E8F0"
                  activeOutlineColor="#2563EB"
                  style={styles.input}
                  contentStyle={styles.inputContent}
                  left={<TextInput.Icon icon="email-outline" color="#64748B" />}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Password</Text>
                <TextInput
                  mode="outlined"
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Enter your password"
                  placeholderTextColor="#94A3B8"
                  secureTextEntry={!showPassword}
                  returnKeyType="go"
                  onSubmitEditing={handleLogin}
                  outlineColor="#E2E8F0"
                  activeOutlineColor="#2563EB"
                  style={styles.input}
                  contentStyle={styles.inputContent}
                  left={<TextInput.Icon icon="lock-outline" color="#64748B" />}
                  right={
                    <TextInput.Icon
                      icon={showPassword ? 'eye-off-outline' : 'eye-outline'}
                      color="#64748B"
                      onPress={() => setShowPassword((p) => !p)}
                    />
                  }
                />
              </View>

              <TouchableOpacity
                onPress={() => onNavigate?.('Forgot Password')}
                style={styles.forgotRow}
                activeOpacity={0.7}
              >
                <Text style={styles.forgotText}>Forgot password?</Text>
              </TouchableOpacity>

              {error ? (
                <View style={styles.errorBox}>
                  <Ionicons name="alert-circle" size={18} color="#DC2626" />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              <Button
                mode="contained"
                onPress={handleLogin}
                loading={loading}
                disabled={loading}
                buttonColor="#2563EB"
                style={styles.signInBtn}
                contentStyle={styles.signInBtnContent}
                labelStyle={styles.signInBtnLabel}
              >
                {loading ? 'Signing in…' : 'Sign in'}
              </Button>

              {biometricEnabled ? (
                <TouchableOpacity
                  onPress={handleBiometricLogin}
                  style={styles.biometricBtn}
                  activeOpacity={0.7}
                >
                  <Ionicons name="finger-print-outline" size={22} color="#2563EB" />
                  <Text style={styles.biometricText}>Use fingerprint or face ID</Text>
                </TouchableOpacity>
              ) : null}
            </View>

            <Text style={styles.trustNote}>
              <Ionicons name="shield-checkmark" size={14} color="#64748B" />  Secured by your organization
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 0) : 0,
  },
  keyboardAvoid: { flex: 1 },
  container: { flexGrow: 1, paddingBottom: 24 },
  hero: {
    backgroundColor: '#1E3A8A',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 56,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
  },
  heroTopRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 28 },
  logoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  logoPillText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800', letterSpacing: 0.5 },
  heroContent: { maxWidth: 320 },
  heroTitle: { fontSize: 32, lineHeight: 40, fontWeight: '900', color: '#FFFFFF', letterSpacing: -0.8 },
  heroSub: { fontSize: 15, lineHeight: 24, color: 'rgba(255,255,255,0.75)', marginTop: 12 },
  heroArt: { position: 'absolute', right: -20, top: 20 },
  heroCircle: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.08)' },
  heroCircleLg: { width: 200, height: 200, right: 0, top: 10 },
  heroCircleSm: { width: 120, height: 120, right: 80, top: 100 },
  formWrap: { paddingHorizontal: 20, marginTop: -28 },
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
  inputGroup: { marginBottom: 18 },
  inputLabel: { fontSize: 13, fontWeight: '700', color: '#334155', marginBottom: 8 },
  input: { backgroundColor: '#FFFFFF' },
  inputContent: { minHeight: 52 },
  forgotRow: { alignSelf: 'flex-end', marginBottom: 20 },
  forgotText: { fontSize: 14, fontWeight: '700', color: '#2563EB' },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    padding: 12,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  errorText: { flex: 1, color: '#B91C1C', fontSize: 14, lineHeight: 20 },
  signInBtn: { borderRadius: 14 },
  signInBtnContent: { height: 52 },
  signInBtnLabel: { fontSize: 16, fontWeight: '800' },
  biometricBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 20,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  biometricText: { fontSize: 15, fontWeight: '600', color: '#334155' },
  trustNote: {
    textAlign: 'center',
    marginTop: 24,
    marginBottom: 32,
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
});