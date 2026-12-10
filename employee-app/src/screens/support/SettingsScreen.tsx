import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Chip, Dialog, Divider, Portal, Switch, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell, SectionTitle } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { setAppLanguage } from '../../theme/i18n';
import { useLanguage } from '../../context/LanguageContext';
import { API_BASE as BASE_URL, getEmployeeCode } from '../../config/api';

export default function SettingsScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  const empCode = getEmployeeCode();
  const { fontScale, setFontScale, setLanguage: setCtxLanguage } = useLanguage();
  const [push, setPush] = useState(false);
  const [emailAlerts, setEmailAlerts] = useState(false);
  const [twoFa, setTwoFa] = useState(false);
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
  const isHindi = language.includes('Hindi') || language.includes('हिन्दी');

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
      <View style={styles.iconBox}>
        <Ionicons name={icon} size={18} color={colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="titleSmall" style={styles.title}>
          {title}
        </Text>
        <Text variant="bodySmall" style={styles.meta}>
          {subtitle}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </TouchableOpacity>
  );

  return (
    <ScreenShell
      title={isHindi ? 'सेटिंग्स' : 'Settings'}
      subtitle={
        isHindi
          ? 'खाता, सुरक्षा, प्राथमिकताएं और शॉर्टकट'
          : 'Account, security, preferences & app shortcuts'
      }
      onBack={onBack}
    >
      <SectionTitle title="Account & Profile" />
      <Card style={styles.card}>
        {navRow('person-outline', 'My Profile', 'View personal & employment details', 'My Profile')}
        <Divider />
        {navRow('create-outline', 'Edit Profile', 'Update phone, address & emergency contact', 'Edit Profile')}
        <Divider />
        {navRow('key-outline', 'Change Password', 'Update your login password', 'Change Password')}
      </Card>

      <SectionTitle title="Security & Privacy" />
      <Card style={styles.card}>
        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text variant="titleSmall" style={styles.title}>
              Two-Factor Authentication (2FA)
            </Text>
            <Text variant="bodySmall" style={styles.meta}>
              Extra security for employee login
            </Text>
          </View>
          <Switch value={twoFa} onValueChange={handleTwoFaToggle} color={colors.primary} />
        </View>
        {showTwoFaOtp ? (
          <View style={{ paddingHorizontal: 14, paddingBottom: 14, gap: 8 }}>
            <Text variant="bodySmall" style={{ color: colors.textMuted }}>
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
              dense
            />
            {twoFaError ? (
              <Text variant="bodySmall" style={{ color: colors.danger }}>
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
            <Text variant="titleSmall" style={styles.title}>
              Biometric / App Lock
            </Text>
            <Text variant="bodySmall" style={styles.meta}>
              Require fingerprint or Face ID
            </Text>
          </View>
          <Switch value={biometric} onValueChange={handleBiometricToggle} color={colors.primary} />
        </View>
        <Divider />
        <TouchableOpacity
          style={styles.infoRow}
          onPress={() => setShowSessions((v) => !v)}
          activeOpacity={0.75}
        >
          <View style={{ flex: 1 }}>
            <Text variant="titleSmall" style={styles.title}>
              Active Sessions &amp; Login History
            </Text>
            <Text variant="bodySmall" style={styles.meta}>
              {loginHistory[0]?.createdAt
                ? `Last login: ${new Date(loginHistory[0].createdAt).toLocaleString()}`
                : 'Tap to view active devices & login history'}
            </Text>
          </View>
          <Chip compact style={styles.chip} textStyle={styles.chipText}>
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
              <Text variant="bodySmall" style={styles.meta}>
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
                    backgroundColor: '#F8FAFC',
                    padding: 10,
                    borderRadius: radius.sm,
                    gap: 8,
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text variant="labelMedium" style={{ color: colors.text, fontWeight: '700' }}>
                      {s.deviceName}
                    </Text>
                    <Text variant="bodySmall" style={styles.meta}>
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
                <Text variant="labelMedium" style={{ color: colors.text, fontWeight: '700' }}>
                  Recent Login History
                </Text>
                {loginHistory.slice(0, 5).map((h) => (
                  <View key={h.id} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                    <Text variant="bodySmall" style={{ flex: 1, color: colors.textMuted }}>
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
            <Text variant="titleSmall" style={styles.title}>
              Push Notifications
            </Text>
            <Text variant="bodySmall" style={styles.meta}>
              Attendance, leave, task & meeting alerts
            </Text>
          </View>
          <Switch value={push} onValueChange={(v) => updateSetting('push', v)} color={colors.primary} />
        </View>
        <Divider />
        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text variant="titleSmall" style={styles.title}>
              Email Digests
            </Text>
            <Text variant="bodySmall" style={styles.meta}>
              Payslips, approvals & HR announcements
            </Text>
          </View>
          <Switch value={emailAlerts} onValueChange={(v) => updateSetting('emailAlerts', v)} color={colors.primary} />
        </View>
        <Divider />
        <TouchableOpacity
          style={styles.infoRow}
          onPress={() => setShowLangModal(true)}
          activeOpacity={0.75}
        >
          <View style={{ flex: 1 }}>
            <Text variant="titleSmall" style={styles.title}>
              {isHindi ? 'भाषा (Language)' : 'Language'}
            </Text>
            <Text variant="bodySmall" style={styles.meta}>
              {isHindi ? 'ऐप की भाषा चुनें' : 'App display language'}
            </Text>
          </View>
          <Chip compact style={styles.chip} textStyle={styles.chipText}>
            {language}
          </Chip>
        </TouchableOpacity>
        <Divider />
        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text variant="titleSmall" style={styles.title}>
              {isHindi ? 'फ़ॉन्ट आकार (Font Size)' : 'Font Size (Accessibility)'}
            </Text>
            <Text variant="bodySmall" style={styles.meta}>
              {isHindi ? 'टेक्स्ट का आकार चुनें' : 'Adjust app text readability'}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {(['small', 'normal', 'large'] as const).map((sz) => (
              <Chip
                key={sz}
                compact
                selected={fontScale === sz}
                onPress={() => setFontScale(sz)}
                style={fontScale === sz ? { backgroundColor: colors.primaryLight } : styles.chip}
                textStyle={styles.chipText}
              >
                {sz === 'small' ? 'A-' : sz === 'large' ? 'A+' : 'A'}
              </Chip>
            ))}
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
          style={{ borderRadius: radius.lg, backgroundColor: '#FFFFFF' }}
        >
          <Dialog.Title style={{ fontWeight: '700', color: colors.text }}>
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
                    backgroundColor: selected ? '#EFF6FF' : '#F8FAFC',
                    borderWidth: 1,
                    borderColor: selected ? colors.primary : '#E2E8F0',
                  }}
                >
                  <Text
                    variant="titleSmall"
                    style={{ color: selected ? colors.primary : colors.text, fontWeight: '600' }}
                  >
                    {lang}
                  </Text>
                  {selected ? (
                    <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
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
  card: { gap: 4, paddingVertical: 8 },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  title: { fontWeight: '800', color: colors.navy },
  meta: { color: colors.textSecondary },
  chip: { backgroundColor: colors.primaryLight },
  chipText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  logoutBtn: { borderRadius: radius.md, marginTop: 6 },
  logoutContent: { height: 48 },
});
