import React, { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Button, HelperText, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';

const API_BASE =
  Platform.OS === 'web' ? 'http://localhost:5000/api/v1' : 'http://192.168.1.4:5000/api/v1';

export default function ChangePasswordScreen({ onBack }: { onBack?: () => void }) {
  const empCode = (globalThis as any).__emsEmployeeCode || 'EMP001';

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
      const res = await fetch(`${API_BASE}/account/employee-password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeCode: empCode,
          currentPassword: current,
          newPassword: nextPass,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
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
