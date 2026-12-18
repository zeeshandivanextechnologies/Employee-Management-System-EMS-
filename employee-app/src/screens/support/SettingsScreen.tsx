import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Chip, Dialog, Divider, Portal, Switch, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell, SectionTitle } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { setAppLanguage, translateTitle, useAppLang } from '../../theme/i18n';
import { useLanguage } from '../../context/LanguageContext';
import { useAppTheme } from '../../context/ThemeContext';
import { API_BASE as BASE_URL, getEmployeeCode } from '../../config/api';

export default function SettingsScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  const empCode = getEmployeeCode();
  const lang = useAppLang();
  const { fontScale, setFontScale, setLanguage: setCtxLanguage, language: ctxLang } = useLanguage();
  const isHi = String(ctxLang || '').toLowerCase().includes('hi') || String(ctxLang || '').includes('हिन्दी');
  const { themeMode, setThemeMode, isDark } = useAppTheme();
  const [push, setPush] = useState(false);
  const [emailAlerts, setEmailAlerts] = useState(false);
  const [twoFa, setTwoFa] = useState(false);
  const [biometricLock, setBiometricLock] = useState<boolean>(() => {
    try {
      return typeof localStorage !== 'undefined' && localStorage.getItem('ems_biometric_lock_enabled') === 'true';
    } catch {
      return false;
    }
  });
  const [biometric, setBiometric] = useState(false);
  const [language, setLanguage] = useState('—');
  const [loading, setLoading] = useState(true);
  const [showTwoFaOtp, setShowTwoFaOtp] = useState(false);
  const [twoFaOtpInput, setTwoFaOtpInput] = useState('');
  const [twoFaChallengeId, setTwoFaChallengeId] = useState('');
  const [twoFaEmail, setTwoFaEmail] = useState('');
  const [twoFaSending, setTwoFaSending] = useState(false);
  const [twoFaError, setTwoFaError] = useState('');
  const [sessions, setSessions] = useState<any[]>([]);
  const [loginHistory, setLoginHistory] = useState<any[]>([]);
  const [showSessions, setShowSessions] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [showLangModal, setShowLangModal] = useState(false);

  const LANGUAGES = ['English (IN)', 'हिन्दी (Hindi)', 'मराठी (Marathi)', 'தமிழ் (Tamil)'];

  const handleSelectLanguage = async (lang: string) => {
    setLanguage(lang);
    setShowLangModal(false);
    setAppLanguage(lang);
    setCtxLanguage(lang.includes('Hindi') || lang.includes('हिन्दी') ? 'hi' : 'en');
    try {
      await fetch(`${BASE_URL}/account/employee-settings`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeCode: empCode,
          settings: { push, emailAlerts, twoFa, biometric, language: lang },
        }),
      });
    } catch {
      // keep local selection
    }
  };

  const handleConfirmSignOut = async () => {
    setLoggingOut(true);
    try {
      const sessionId = (globalThis as any).__emsSessionId;
      if (sessionId) {
        await fetch(`${BASE_URL}/account/sessions/${encodeURIComponent(sessionId)}`, {
          method: 'DELETE',
        }).catch(() => { });
      }
      (globalThis as any).__emsSessionId = null;
      (globalThis as any).__emsEmployeeCode = null;
      try {
        if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
          localStorage.removeItem('ems_employee_code');
        }
      } catch { }
      setShowLogoutModal(false);
      onNavigate?.('Login');
    } finally {
      setLoggingOut(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch(`${BASE_URL}/account/employee-profile?employeeCode=${encodeURIComponent(empCode)}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        const s = data?.user?.profileData?.settings;
        if (s) {
          setPush(Boolean(s.push));
          setEmailAlerts(Boolean(s.emailAlerts));
          setTwoFa(Boolean(s.twoFa));
          setBiometric(Boolean(s.biometric));
          (globalThis as any).__emsBiometricLock = Boolean(s.biometric);
          if (s.language) {
            setLanguage(s.language);
            setAppLanguage(s.language);
          }
        }
      })
      .catch(() => { })
      .finally(() => {
        if (active) setLoading(false);
      });
    fetch(`${BASE_URL}/account/sessions?employeeCode=${encodeURIComponent(empCode)}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data?.sessions)) setSessions(data.sessions);
        if (Array.isArray(data?.history)) setLoginHistory(data.history);
      })
      .catch(() => { });

    return () => {
      active = false;
    };
  }, [empCode]);

  const updateSetting = async (
    key: 'push' | 'emailAlerts' | 'twoFa' | 'biometric',
    val: boolean
  ) => {
    const prev = { push, emailAlerts, twoFa, biometric };
    const next = { ...prev, [key]: val };

    if (key === 'push') setPush(val);
    if (key === 'emailAlerts') setEmailAlerts(val);
    if (key === 'twoFa') setTwoFa(val);
    if (key === 'biometric') setBiometric(val);

    try {
      const res = await fetch(`${BASE_URL}/account/employee-settings`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeCode: empCode, settings: next }),
      });
      if (!res.ok) throw new Error('Failed to save setting');
    } catch {
      setPush(prev.push);
      setEmailAlerts(prev.emailAlerts);
      setTwoFa(prev.twoFa);
      setBiometric(prev.biometric);
    }
  };

  const handleRevokeSession = async (id: string) => {
    await fetch(`${BASE_URL}/account/sessions/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }).catch(() => { });
    setSessions((prev) => prev.filter((s) => s.id !== id));
  };

  const handleLogoutOthers = async () => {
    const currentSessionId = (globalThis as any).__emsSessionId || '';
    await fetch(`${BASE_URL}/account/sessions/logout-others`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ employeeCode: empCode, currentSessionId }),
    }).catch(() => { });
    setSessions((prev) => prev.filter((s) => s.id === currentSessionId));
  };

  const handleBiometricToggle = async (v: boolean) => {
    if (!v) {
      (globalThis as any).__emsBiometricLock = false;
      updateSetting('biometric', false);
      return;
    }
    if (Platform.OS === 'web') {
      (globalThis as any).__emsBiometricLock = true;
      updateSetting('biometric', true);
      return;
    }
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!hasHardware || !isEnrolled) {
        setTwoFaError('Biometric / Device PIN not set up on this device');
        return;
      }
      const res = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Verify Fingerprint or Face Unlock to enable App Lock',
        fallbackLabel: 'Use Device PIN',
        cancelLabel: 'Cancel',
        disableDeviceFallback: false,
      });
      if (res.success) {
        (globalThis as any).__emsBiometricLock = true;
        (globalThis as any).__emsBiometricEmpCode = empCode;
        updateSetting('biometric', true);
      }
    } catch {
      // keep disabled on failure
    }
  };

  const handleTwoFaToggle = async (v: boolean) => {
    if (v) {
      setTwoFaOtpInput('');
      setTwoFaError('');
      setShowTwoFaOtp(true);
      setTwoFaSending(true);
      try {
        const res = await fetch(`${BASE_URL}/account/send-2fa-otp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ employeeCode: empCode }),
        });
        const data = await res.json();
        if (!res.ok || !data?.success) {
          throw new Error(data?.message || 'Failed to send OTP');
        }
        setTwoFaChallengeId(data.challengeId);
        setTwoFaEmail(data.email || '');
      } catch (err: any) {
        setTwoFaError(err.message || 'Failed to send OTP to email');
      } finally {
        setTwoFaSending(false);
      }
    } else {
      setShowTwoFaOtp(false);
      updateSetting('twoFa', false);
    }
  };

  const handleVerifyTwoFaOtp = async () => {
    if (!twoFaChallengeId || twoFaOtpInput.trim().length !== 6) {
      setTwoFaError('Enter the 6-digit OTP sent to your email');
      return;
    }
    setTwoFaError('');
    setTwoFaSending(true);
    try {
      const res = await fetch(`${BASE_URL}/account/verify-2fa`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId: twoFaChallengeId, otp: twoFaOtpInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || 'Invalid or expired OTP');
      }
      setShowTwoFaOtp(false);
      updateSetting('twoFa', true);
    } catch (err: any) {
      setTwoFaError(err.message || 'Verification failed');
    } finally {
      setTwoFaSending(false);
    }
  };

  const handleAppLockToggle = async (next: boolean) => {
    if (next && Platform.OS !== 'web') {
      try {
        const hasHw = await LocalAuthentication.hasHardwareAsync();
        const enrolled = await LocalAuthentication.isEnrolledAsync();
        if (!hasHw || !enrolled) {
          return;
        }
        const res = await LocalAuthentication.authenticateAsync({
          promptMessage: 'Verify Biometric to enable App Lock',
          fallbackLabel: 'Use Passcode',
          biometricsSecurityLevel: 'weak',
        } as any);
        if (!res.success) return;
      } catch {
        return;
      }
    }
    setBiometricLock(next);
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('ems_biometric_lock_enabled', next ? 'true' : 'false');
      }
    } catch { }
  };

  const navRow = (
    icon: keyof typeof Ionicons.glyphMap,
    title: string,
    subtitle: string,
    target: string
  ) => (
    <TouchableOpacity
      key={title}
      style={styles.navRow}
      onPress={() => onNavigate?.(target)}
      activeOpacity={0.75}
    >
      <View style={[styles.iconBox, isDark && { backgroundColor: '#1E3A8A' }]}>
        <Ionicons name={icon} size={18} color={isDark ? '#93C5FD' : colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="titleSmall" style={[styles.title, isDark && { color: '#F8FAFC' }]}>
          {title}
        </Text>
        <Text variant="bodySmall" style={[styles.meta, isDark && { color: '#94A3B8' }]}>
          {subtitle}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={isDark ? '#64748B' : colors.textMuted} />
    </TouchableOpacity>
  );

  return (
    <ScreenShell
      scrollKey="Settings"
      title={translateTitle('Settings', lang)}
      subtitle={translateTitle('Account, security, preferences & app shortcuts', lang)}
      onBack={onBack}
    >
      <Card style={{ ...styles.heroCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
        <View style={styles.heroTop}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroEyebrow, isDark && { color: '#93C5FD' }]}>PREFERENCES</Text>
            <Text style={[styles.heroTitle, isDark && { color: '#F8FAFC' }]}>
              {translateTitle('Settings', lang)}
            </Text>
            <Text style={[styles.heroSub, isDark && { color: '#94A3B8' }]}>
              {translateTitle('Account, security, preferences & app shortcuts', lang)}
            </Text>
          </View>
          <View style={[styles.heroIcon, isDark && { backgroundColor: '#172554' }]}>
            <Ionicons name="settings-outline" size={24} color={isDark ? '#93C5FD' : colors.primary} />
          </View>
        </View>
        <View style={styles.heroBadgeRow}>
          <View style={[styles.heroBadge, isDark && { backgroundColor: '#172554', borderColor: '#1D4ED8' }]}>
            <Ionicons
              name={themeMode === 'dark' ? 'moon' : 'sunny-outline'}
              size={13}
              color={isDark ? '#93C5FD' : colors.primary}
            />
            <Text style={[styles.heroBadgeText, isDark && { color: '#93C5FD' }]}>
              {translateTitle(themeMode === 'dark' ? 'Dark' : 'Light', lang)} mode
            </Text>
          </View>
          {language !== '—' ? (
            <View style={[styles.heroBadge, isDark && { backgroundColor: '#172554', borderColor: '#1D4ED8' }]}>
              <Ionicons name="language-outline" size={13} color={isDark ? '#93C5FD' : colors.primary} />
              <Text style={[styles.heroBadgeText, isDark && { color: '#93C5FD' }]} numberOfLines={1}>
                {language}
              </Text>
            </View>
          ) : null}
        </View>
      </Card>

      <SectionTitle title="Account & Profile" />
      <Card style={styles.card}>
        {navRow('person-outline', 'My Profile', 'View personal & employment details', 'My Profile')}
        <Divider />
        {navRow('create-outline', 'Edit Profile', 'Update phone, address & emergency contact', 'Edit Profile')}
        <Divider />
        {navRow('key-outline', 'Change Password', 'Update your login password', 'Change Password')}
      </Card>

      <SectionTitle title={translateTitle('Appearance', lang)} />
      <Card style={styles.card}>
        <View style={styles.appearanceBlock}>
          <View style={styles.appearanceHeader}>
            <View style={[styles.appearanceIconWrap, isDark && { backgroundColor: '#1E3A8A' }]}>
              <Ionicons name="color-palette-outline" size={20} color={isDark ? '#93C5FD' : colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="titleSmall" style={[styles.title, isDark && { color: '#F8FAFC' }]}>
                {translateTitle('App Theme', lang)}
              </Text>
              <Text variant="bodySmall" style={[styles.meta, isDark && { color: '#94A3B8' }]}>
                {translateTitle('Pick your preferred mode: Light, Dim or Dark', lang)}
              </Text>
            </View>
          </View>
          <View style={styles.themeRow}>
            {([
              { key: 'light' as const, icon: 'sunny-outline' as const, labelEn: 'Light' },
              { key: 'dark' as const, icon: 'moon' as const, labelEn: 'Dark' },
            ]).map((t) => {
              const selected = themeMode === t.key;
              return (
                <TouchableOpacity
                  key={t.key}
                  style={[
                    styles.themeOption,
                    selected && styles.themeOptionActive,
                    isDark && { backgroundColor: selected ? '#1E3A8A' : '#1E293B', borderColor: selected ? '#60A5FA' : '#334155' },
                  ]}
                  onPress={() => setThemeMode(t.key)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={t.icon}
                    size={20}
                    color={selected ? (isDark ? '#93C5FD' : colors.primary) : '#64748B'}
                  />
                  <Text style={[
                    styles.themeOptionText,
                    selected && styles.themeOptionTextActive,
                    isDark && { color: selected ? '#93C5FD' : '#94A3B8' },
                  ]}>
                    {translateTitle(t.labelEn, lang)}
                  </Text>
                  {selected ? (
                    <Ionicons name="checkmark-circle" size={16} color={colors.primary} style={styles.themeCheck} />
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </Card>

      <SectionTitle title={translateTitle('Security & Privacy', lang)} />
      <Card style={styles.card}>
        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text variant="titleSmall" style={[styles.title, isDark && { color: '#F8FAFC' }]}>
              {translateTitle('Two-Factor Authentication (2FA)', lang)}
            </Text>
            <Text variant="bodySmall" style={[styles.meta, isDark && { color: '#94A3B8' }]}>
              {translateTitle('Extra security for employee login', lang)}
            </Text>
          </View>
          <Switch value={twoFa} onValueChange={handleTwoFaToggle} color={isDark ? '#93C5FD' : colors.primary} />
        </View>
        {showTwoFaOtp ? (
          <View style={{ paddingHorizontal: 14, paddingBottom: 14, gap: 8 }}>
            <Text variant="bodySmall" style={{ color: isDark ? '#94A3B8' : colors.textMuted }}>
              {twoFaEmail
                ? `Enter 6-digit OTP sent to ${twoFaEmail}`
                : 'Sending 6-digit OTP to your verified email...'}
            </Text>
            <TextInput
              mode="outlined"
              label="6-Digit OTP"
              keyboardType="number-pad"
              maxLength={6}
              value={twoFaOtpInput}
              onChangeText={setTwoFaOtpInput}
              outlineStyle={{ borderColor: isDark ? '#334155' : undefined }}
              style={{ backgroundColor: isDark ? '#0F172A' : undefined }}
              dense
            />
            {twoFaError ? (
              <Text variant="bodySmall" style={{ color: isDark ? '#FCA5A5' : colors.danger }}>
                {twoFaError}
              </Text>
            ) : null}
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Button
                mode="contained"
                compact
                loading={twoFaSending}
                disabled={twoFaSending}
                onPress={handleVerifyTwoFaOtp}
                style={{ flex: 1 }}
              >
                Verify &amp; Enable
              </Button>
              <Button mode="outlined" compact onPress={() => setShowTwoFaOtp(false)}>
                Cancel
              </Button>
            </View>
          </View>
        ) : null}
        <Divider />
        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text variant="titleSmall" style={[styles.title, isDark && { color: '#F8FAFC' }]}>
              Biometric / App Lock
            </Text>
            <Text variant="bodySmall" style={[styles.meta, isDark && { color: '#94A3B8' }]}>
              Require fingerprint or Face ID
            </Text>
          </View>
          <Switch value={biometric} onValueChange={handleBiometricToggle} color={isDark ? '#93C5FD' : colors.primary} />
        </View>
        <Divider />
        <TouchableOpacity
          style={styles.infoRow}
          onPress={() => setShowSessions((v) => !v)}
          activeOpacity={0.75}
        >
          <View style={{ flex: 1 }}>
            <Text variant="titleSmall" style={[styles.title, isDark && { color: '#F8FAFC' }]}>
              Active Sessions &amp; Login History
            </Text>
            <Text variant="bodySmall" style={[styles.meta, isDark && { color: '#94A3B8' }]}>
              {loginHistory[0]?.createdAt
                ? `Last login: ${new Date(loginHistory[0].createdAt).toLocaleString()}`
                : 'Tap to view active devices & login history'}
            </Text>
          </View>
          <Chip compact style={[styles.chip, isDark && { backgroundColor: '#1E3A8A' }]} textStyle={[styles.chipText, isDark && { color: '#93C5FD' }]}>
            {sessions.length} {sessions.length === 1 ? 'Device' : 'Devices'}
          </Chip>
        </TouchableOpacity>
        {showSessions ? (
          <View style={{ paddingHorizontal: 14, paddingBottom: 14, gap: 10 }}>
            {sessions.length > 1 ? (
              <Button mode="outlined" compact onPress={handleLogoutOthers}>
                Logout Other Sessions
              </Button>
            ) : null}
            {sessions.length === 0 ? (
              <Text variant="bodySmall" style={[styles.meta, isDark && { color: '#94A3B8' }]}>
                No active sessions recorded yet.
              </Text>
            ) : (
              sessions.map((s) => (
                <View
                  key={s.id}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
                    padding: 10,
                    borderRadius: radius.sm,
                    gap: 8,
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text variant="labelMedium" style={{ color: isDark ? '#E2E8F0' : colors.text, fontWeight: '700' }}>
                      {s.deviceName}
                    </Text>
                    <Text variant="bodySmall" style={[styles.meta, isDark && { color: '#94A3B8' }]}>
                      {s.ipAddress} • {new Date(s.createdAt).toLocaleTimeString()}
                    </Text>
                  </View>
                  <Button compact mode="text" textColor={colors.danger} onPress={() => handleRevokeSession(s.id)}>
                    Revoke
                  </Button>
                </View>
              ))
            )}
            {loginHistory.length > 0 ? (
              <View style={{ gap: 6, marginTop: 4 }}>
                <Text variant="labelMedium" style={{ color: isDark ? '#E2E8F0' : colors.text, fontWeight: '700' }}>
                  Recent Login History
                </Text>
                {loginHistory.slice(0, 5).map((h) => (
                  <View key={h.id} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                    <Text variant="bodySmall" style={{ flex: 1, color: isDark ? '#94A3B8' : colors.textMuted }}>
                      {h.eventType} • {h.deviceInfo}
                    </Text>
                    <Text
                      variant="labelSmall"
                      style={{ color: h.status === 'Success' ? '#059669' : colors.danger }}
                    >
                      {h.status}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}
          </View>
        ) : null}
      </Card>

      <SectionTitle title="Notifications & Preferences" />
      <Card style={styles.card}>
        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text variant="titleSmall" style={[styles.title, isDark && { color: '#F8FAFC' }]}>
              Push Notifications
            </Text>
            <Text variant="bodySmall" style={[styles.meta, isDark && { color: '#94A3B8' }]}>
              Attendance, leave, task & meeting alerts
            </Text>
          </View>
          <Switch value={push} onValueChange={(v) => updateSetting('push', v)} color={isDark ? '#93C5FD' : colors.primary} />
        </View>
        <Divider />
        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text variant="titleSmall" style={[styles.title, isDark && { color: '#F8FAFC' }]}>
              Email Digests
            </Text>
            <Text variant="bodySmall" style={[styles.meta, isDark && { color: '#94A3B8' }]}>
              Payslips, approvals & HR announcements
            </Text>
          </View>
          <Switch value={emailAlerts} onValueChange={(v) => updateSetting('emailAlerts', v)} color={isDark ? '#93C5FD' : colors.primary} />
        </View>
        <Divider />
        <TouchableOpacity
          style={styles.infoRow}
          onPress={() => setShowLangModal(true)}
          activeOpacity={0.75}
        >
          <View style={{ flex: 1 }}>
            <Text variant="titleSmall" style={[styles.title, isDark && { color: '#F8FAFC' }]}>
              {translateTitle('Language', lang)}
            </Text>
            <Text variant="bodySmall" style={[styles.meta, isDark && { color: '#94A3B8' }]}>
              {translateTitle('App display language', lang)}
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              paddingVertical: 6,
              paddingHorizontal: 12,
              borderRadius: 10,
              backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
              borderWidth: 1,
              borderColor: isDark ? '#334155' : '#E2E8F0',
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: '700', color: isDark ? '#F8FAFC' : colors.text }}>
              {language}
            </Text>
            <Ionicons name="chevron-forward" size={14} color={isDark ? '#94A3B8' : colors.textSecondary} />
          </View>
        </TouchableOpacity>
        <Divider />
        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text variant="titleSmall" style={[styles.title, isDark && { color: '#F8FAFC' }]}>
              {translateTitle('Font Size (Accessibility)', lang)}
            </Text>
            <Text variant="bodySmall" style={[styles.meta, isDark && { color: '#94A3B8' }]}>
              {translateTitle('Adjust app text readability', lang)}
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
              borderRadius: 12,
              padding: 3,
              gap: 4,
              borderWidth: 1,
              borderColor: isDark ? '#334155' : '#E2E8F0',
            }}
          >
            {(['small', 'normal', 'large'] as const).map((sz) => {
              const active = fontScale === sz;
              return (
                <TouchableOpacity
                  key={sz}
                  onPress={() => setFontScale(sz)}
                  activeOpacity={0.8}
                  style={{
                    minWidth: 38,
                    paddingVertical: 6,
                    paddingHorizontal: 10,
                    borderRadius: 9,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: active ? colors.primary : 'transparent',
                  }}
                >
                  <Text
                    style={{
                      fontSize: sz === 'small' ? 11 : sz === 'large' ? 15 : 13,
                      fontWeight: '700',
                      color: active ? '#FFFFFF' : isDark ? '#CBD5E1' : colors.textSecondary,
                    }}
                  >
                    {sz === 'small' ? 'A-' : sz === 'large' ? 'A+' : 'A'}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </Card>

      <SectionTitle title="Quick Access" />
      <Card style={styles.card}>
        {navRow('calendar-outline', 'Leave Balance', 'Check CL, SL, EL & WFH quota', 'Leave Balance')}
        <Divider />
        {navRow('receipt-outline', 'Salary Slips', 'Download monthly payslips', 'Salary Slips')}
        <Divider />
        {navRow('folder-outline', 'My Documents', 'Offer letter, NDA & tax docs', 'My Documents')}
        <Divider />
        {navRow('laptop-outline', 'My Assets', 'Assigned laptop & software licenses', 'My Assets')}
        <Divider />
        {navRow('book-outline', 'Company Policies', 'Handbook, WFH & IT policies', 'Company Policies')}
        <Divider />
        {navRow('headset-outline', 'Helpdesk & Support', 'Raise IT or HR tickets', 'Helpdesk')}
        <Divider />
        {navRow('shield-outline', 'Terms & Privacy', 'Usage terms & data protection', 'Terms & Privacy')}
      </Card>

      <Button
        mode="contained"
        buttonColor={colors.danger}
        icon="logout"
        onPress={() => setShowLogoutModal(true)}
        style={styles.logoutBtn}
        contentStyle={styles.logoutContent}
      >
        Sign Out
      </Button>

      <Portal>
        <Dialog
          visible={showLogoutModal}
          onDismiss={() => setShowLogoutModal(false)}
          style={{ borderRadius: radius.lg, backgroundColor: '#FFFFFF' }}
        >
          <Dialog.Content style={{ alignItems: 'center', paddingTop: 20, gap: 10 }}>
            <View
              style={{
                width: 52,
                height: 52,
                borderRadius: 26,
                backgroundColor: '#FEF2F2',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="log-out-outline" size={26} color={colors.danger} />
            </View>
            <Text variant="titleLarge" style={{ fontWeight: '700', color: colors.text }}>
              Sign Out?
            </Text>
            <Text variant="bodyMedium" style={{ color: colors.textMuted, textAlign: 'center' }}>
              Are you sure you want to sign out from this device? Your active session will be ended.
            </Text>
          </Dialog.Content>
          <Dialog.Actions style={{ paddingHorizontal: 18, paddingBottom: 18, gap: 10 }}>
            <Button
              mode="outlined"
              onPress={() => setShowLogoutModal(false)}
              disabled={loggingOut}
              style={{ flex: 1, borderRadius: radius.md }}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              buttonColor={colors.danger}
              loading={loggingOut}
              disabled={loggingOut}
              onPress={handleConfirmSignOut}
              style={{ flex: 1, borderRadius: radius.md }}
            >
              Sign Out
            </Button>
          </Dialog.Actions>
        </Dialog>

        <Dialog
          visible={showLangModal}
          onDismiss={() => setShowLangModal(false)}
          style={{ borderRadius: radius.lg, backgroundColor: isDark ? '#0F172A' : '#FFFFFF' }}
        >
          <Dialog.Title style={{ fontWeight: '700', color: isDark ? '#F8FAFC' : colors.text }}>
            Select Display Language
          </Dialog.Title>
          <Dialog.Content style={{ gap: 8 }}>
            {LANGUAGES.map((lang) => {
              const selected = language === lang;
              return (
                <TouchableOpacity
                  key={lang}
                  onPress={() => handleSelectLanguage(lang)}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: 12,
                    borderRadius: radius.md,
                    backgroundColor: selected
                      ? isDark
                        ? '#1E3A8A'
                        : '#EFF6FF'
                      : isDark
                        ? '#1E293B'
                        : '#F8FAFC',
                    borderWidth: 1,
                    borderColor: selected ? colors.primary : isDark ? '#334155' : '#E2E8F0',
                  }}
                >
                  <Text
                    variant="titleSmall"
                    style={{
                      color: selected ? (isDark ? '#FFFFFF' : colors.primary) : isDark ? '#F8FAFC' : colors.text,
                      fontWeight: '600',
                    }}
                  >
                    {lang}
                  </Text>
                  {selected ? (
                    <Ionicons name="checkmark-circle" size={20} color={isDark ? '#93C5FD' : colors.primary} />
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowLangModal(false)}>Close</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    padding: 18,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 14,
    marginBottom: 14,
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  heroEyebrow: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  heroTitle: { color: colors.navy, fontSize: 22, fontWeight: '900', marginTop: 6, letterSpacing: -0.4 },
  heroSub: { color: colors.textSecondary, fontSize: 12, marginTop: 6, lineHeight: 18, fontWeight: '500' },
  heroIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBadgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    maxWidth: '60%',
  },
  heroBadgeText: { color: colors.primary, fontSize: 11, fontWeight: '800' },

  card: { gap: 4, paddingVertical: 8, borderRadius: 20, marginBottom: 14 },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 12,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 6,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 12,
  },
  title: { fontWeight: '800', color: colors.navy },
  meta: { color: colors.textSecondary },
  chip: { backgroundColor: colors.primaryLight, borderRadius: 999 },
  chipText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  appearanceBlock: { padding: 14, gap: 14 },
  appearanceHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  appearanceIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  themeOption: {
    flex: 1,
    minWidth: 96,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  themeOptionActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  themeOptionText: { fontSize: 13, fontWeight: '700', color: '#475569' },
  themeOptionTextActive: { color: colors.primary },
  themeCheck: { marginLeft: 2 },
  logoutBtn: { borderRadius: 16, marginTop: 10, overflow: 'hidden' },
  logoutContent: { height: 50 },
});