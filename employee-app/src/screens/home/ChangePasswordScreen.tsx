import React, { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Button, HelperText, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { apiClient, getEmployeeCode } from '../../config/api';

export default function ChangePasswordScreen({ onBack }: { onBack?: () => void }) {
  const empCode = getEmployeeCode();

  const [current, setCurrent] = useState('');
  const [nextPass, setNextPass] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNext, setShowNext] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setError('');
    setSaved(false);
    if (!current || nextPass.length < 6) {
      setError('Enter current password and a new password (min 6 chars)');
      return;
    }
    if (nextPass !== confirm) {
      setError('New passwords do not match');
      return;
    }
    setLoading(true);
    try {
      const res = await apiClient.put('/account/employee-password', {
        employeeCode: empCode,
        currentPassword: current,
        newPassword: nextPass,
      });
      const data = res.data;
      if (!data?.success) {
        throw new Error(data?.message || 'Failed to update password');
      }
      setSaved(true);
      setCurrent('');
      setNextPass('');
      setConfirm('');
    } catch (err: any) {
      setError(err.message || 'Unable to update password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenShell title="Change Password" subtitle="Keep your account secure" onBack={onBack}>
      <Card style={styles.card}>
        <TextInput
          mode="outlined"
          label="Current Password"
          value={current}
          onChangeText={setCurrent}
          secureTextEntry={!showCurrent}
          outlineStyle={styles.outline}
          right={
            <TextInput.Icon
              icon={showCurrent ? 'eye-off-outline' : 'eye-outline'}
              onPress={() => setShowCurrent((p) => !p)}
            />
          }
          style={styles.input}
        />
        <TextInput
          mode="outlined"
          label="New Password"
          value={nextPass}
          onChangeText={setNextPass}
          secureTextEntry={!showNext}
          outlineStyle={styles.outline}
          right={
            <TextInput.Icon
              icon={showNext ? 'eye-off-outline' : 'eye-outline'}
              onPress={() => setShowNext((p) => !p)}
            />
          }
          style={styles.input}
        />
        {nextPass.length > 0 ? (() => {
          const rLen = nextPass.length >= 8;
          const rUpper = /[A-Z]/.test(nextPass);
          const rNum = /[0-9]/.test(nextPass);
          const rSpec = /[^A-Za-z0-9]/.test(nextPass);
          const score = [rLen, rUpper, rNum, rSpec].filter(Boolean).length;
          const label = score <= 1 ? 'Weak' : score <= 3 ? 'Medium' : 'Strong';
          const barColor = score <= 1 ? colors.danger : score <= 3 ? colors.warning : colors.success;
          return (
            <View style={{ gap: 6, marginBottom: 4 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text variant="labelSmall" style={{ color: colors.textMuted, fontWeight: '600' }}>
                  Password Strength
                </Text>
                <Text variant="labelSmall" style={{ color: barColor, fontWeight: '800' }}>
                  {label}
                </Text>
              </View>
              <View style={{ height: 5, borderRadius: 3, backgroundColor: '#E2E8F0', overflow: 'hidden' }}>
                <View style={{ width: `${(score / 4) * 100}%`, height: '100%', backgroundColor: barColor }} />
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {[
                  { ok: rLen, text: '8+ chars' },
                  { ok: rUpper, text: 'Uppercase' },
                  { ok: rNum, text: 'Number' },
                  { ok: rSpec, text: 'Symbol' },
                ].map((r) => (
                  <Text key={r.text} style={{ fontSize: 11, fontWeight: '600', color: r.ok ? colors.success : colors.textMuted }}>
                    {r.ok ? '✓' : '•'} {r.text}
                  </Text>
                ))}
              </View>
            </View>
          );
        })() : null}
        <TextInput
          mode="outlined"
          label="Confirm New Password"
          value={confirm}
          onChangeText={setConfirm}
          secureTextEntry={!showConfirm}
          outlineStyle={styles.outline}
          right={
            <TextInput.Icon
              icon={showConfirm ? 'eye-off-outline' : 'eye-outline'}
              onPress={() => setShowConfirm((p) => !p)}
            />
          }
          style={styles.input}
        />

        {error ? (
          <HelperText type="error" visible={Boolean(error)} style={{ paddingHorizontal: 0 }}>
            {error}
          </HelperText>
        ) : null}

        {saved ? (
          <View style={styles.successBox}>
            <Text style={styles.successText}>✓ Password updated in database</Text>
          </View>
        ) : null}

        <Button
          mode="contained"
          onPress={handleSave}
          loading={loading}
          disabled={loading}
          style={styles.btn}
          contentStyle={styles.btnContent}
        >
          {loading ? 'Updating...' : 'Update Password'}
        </Button>
      </Card>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  card: { gap: 14 },
  input: { backgroundColor: colors.surface },
  outline: { borderRadius: radius.md },
  successBox: { backgroundColor: colors.successLight, padding: 12, borderRadius: radius.md },
  successText: { color: colors.success, fontWeight: '800', fontSize: 13 },
  btn: { borderRadius: radius.md, marginTop: 4 },
  btnContent: { height: 48 },
});
