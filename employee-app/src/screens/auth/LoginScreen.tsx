import React, { useEffect, useState } from 'react';
import {
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { Ionicons } from '@expo/vector-icons';
import { Button, HelperText, Surface, Text, TextInput } from 'react-native-paper';
import { colors, radius } from '../../theme/tokens';

const API_BASE =
  Platform.OS === 'web' ? 'http://localhost:5000/api/v1' : 'http://192.168.1.8:5000/api/v1';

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
    fetch(`${API_BASE}/account/employee-profile?employeeCode=${encodeURIComponent(empCode)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data?.user?.profileData?.settings?.biometric) {
          (globalThis as any).__emsBiometricLock = true;
          (globalThis as any).__emsBiometricEmpCode = empCode;
          setBiometricEnabled(true);
        }
      })
      .catch(() => {});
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
        promptMessage: 'Login with Fingerprint or Face ID',
        fallbackLabel: 'Use Device PIN',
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
      const res = await fetch(`${API_BASE}/account/employee-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
        signal: controller.signal,
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || 'Invalid work email or password');
      }
      (globalThis as any).__emsEmployeeCode = data.user?.employeeCode || 'EMP001';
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
      <View style={styles.ringLarge} />
      <View style={styles.ringSmall} />

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Brand Header */}
          <View style={styles.hero}>
            <View style={styles.logoShadow}>
              <View style={styles.logoBox}>
                <Ionicons name="layers" size={28} color={colors.white} />
              </View>
            </View>
            <Text variant="headlineMedium" style={styles.title}>
              Welcome back
            </Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              Sign in to your EMS Employee Workspace
            </Text>
          </View>

          {/* Login Card */}
          <Surface elevation={2} style={styles.formCard}>
            <TextInput
              mode="outlined"
              label="Work Email"
              value={email}
              onChangeText={setEmail}
              placeholder="name@company.com"
              keyboardType="email-address"
              autoCapitalize="none"
              outlineStyle={styles.inputOutline}
              left={<TextInput.Icon icon="email-outline" color={colors.textSecondary} />}
              style={styles.input}
            />

            <TextInput
              mode="outlined"
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              secureTextEntry={!showPassword}
              outlineStyle={styles.inputOutline}
              left={<TextInput.Icon icon="lock-outline" color={colors.textSecondary} />}
              right={
                <TextInput.Icon
                  icon={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  color={colors.textSecondary}
                  onPress={() => setShowPassword((p) => !p)}
                />
              }
              style={styles.input}
            />

            {error ? (
              <HelperText type="error" visible={Boolean(error)} style={styles.errorText}>
                {error}
              </HelperText>
            ) : null}

            <TouchableOpacity
              onPress={() => onNavigate?.('Forgot Password')}
              style={styles.forgotBtn}
            >
              <Text style={styles.forgotText}>Forgot Password?</Text>
            </TouchableOpacity>

            <Button
              mode="contained"
              onPress={handleLogin}
              loading={loading}
              disabled={loading}
              style={styles.signInBtn}
              contentStyle={styles.signInContent}
              labelStyle={styles.signInLabel}
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </Button>

            {biometricEnabled ? (
              <Button
                mode="outlined"
                icon="fingerprint"
                onPress={handleBiometricLogin}
                style={{ borderRadius: radius.md, marginTop: 4 }}
              >
                Login with Fingerprint / Face ID
              </Button>
            ) : null}
          </Surface>

          {/* Footer */}
          <View style={styles.footer}>
            <Ionicons name="shield-checkmark-outline" size={14} color={colors.textMuted} />
            <Text variant="labelSmall" style={styles.footerText}>
              Protected by Enterprise SSO &amp; Encryption
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
    overflow: 'hidden',
  },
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
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  content: {
    gap: 22,
  },
  hero: {
    alignItems: 'center',
    gap: 6,
  },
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
  title: {
    fontWeight: '900',
    color: colors.navy,
    letterSpacing: -0.5,
  },
  subtitle: {
    color: colors.textSecondary,
    textAlign: 'center',
  },
  formCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: 22,
    gap: 14,
  },
  input: {
    backgroundColor: colors.surface,
  },
  inputOutline: {
    borderRadius: radius.md,
  },
  errorText: {
    paddingHorizontal: 0,
  },
  forgotBtn: {
    alignSelf: 'flex-end',
    paddingVertical: 2,
  },
  forgotText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  signInBtn: {
    borderRadius: radius.md,
    marginTop: 4,
  },
  signInContent: {
    height: 50,
  },
  signInLabel: {
    fontSize: 15,
    fontWeight: '800',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  footerText: {
    color: colors.textMuted,
    fontWeight: '600',
  },
});
