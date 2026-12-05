import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Chip, SegmentedButtons, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';

const API_BASE =
  Platform.OS === 'web' ? 'http://localhost:5000/api/v1' : 'http://192.168.1.4:5000/api/v1';

export default function CheckInOutScreen({ onBack }: { onBack?: () => void }) {
  const empCode = (globalThis as any).__emsEmployeeCode || 'EMP001';
  const today = new Date().toISOString().slice(0, 10);

  const [todayRecord, setTodayRecord] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [workMode, setWorkMode] = useState('Office');
  const [onBreak, setOnBreak] = useState(false);

  const loadToday = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/attendance?employeeCode=${encodeURIComponent(empCode)}`);
      const data = await res.json();
      const rows: any[] = Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data?.attendance)
        ? data.attendance
        : [];
      const found = rows.find((r) => String(r.date || '').slice(0, 10) === today);
      setTodayRecord(found || null);
      if (found?.workMode || found?.work_mode) {
        setWorkMode(found.workMode || found.work_mode);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadToday();
  }, [empCode]);

  const checkedIn = Boolean(todayRecord && (todayRecord.checkIn || todayRecord.check_in) && !(todayRecord.checkOut || todayRecord.check_out));
  const checkedOut = Boolean(todayRecord && (todayRecord.checkOut || todayRecord.check_out));

  const handleCheckIn = async () => {
    setSubmitting(true);
    try {
      const nowTime = new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
      await fetch(`${API_BASE}/attendance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeCode: empCode,
          date: today,
          checkIn: nowTime,
          workMode,
          status: 'Present',
        }),
      });
      await loadToday();
    } catch {
      // ignore
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckOut = async () => {
    if (!todayRecord?.id) return;
    setSubmitting(true);
    try {
      const nowTime = new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
      await fetch(`${API_BASE}/attendance/${todayRecord.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          checkOut: nowTime,
          workHours: '8h 30m',
        }),
      });
      setOnBreak(false);
      await loadToday();
    } catch {
      // ignore
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenShell title="Check In / Check Out" subtitle="Live shift & break tracker" onBack={onBack}>
      <SegmentedButtons
        value={workMode}
        onValueChange={setWorkMode}
        buttons={[
          { value: 'Office', label: 'Office' },
          { value: 'WFH', label: 'WFH' },
          { value: 'Hybrid', label: 'Hybrid' },
        ]}
      />

      <Card style={styles.heroCard}>
        {loading ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : (
          <>
            <View style={styles.iconRing}>
              <Ionicons
                name={checkedIn ? 'radio-button-on' : 'time-outline'}
                size={36}
                color={checkedIn ? colors.success : colors.primary}
              />
            </View>
            <Chip
              compact
              style={{
                backgroundColor: checkedIn
                  ? colors.successLight
                  : checkedOut
                  ? colors.primaryLight
                  : colors.surfaceAlt,
              }}
              textStyle={{
                fontSize: 12,
                fontWeight: '800',
                color: checkedIn
                  ? colors.success
                  : checkedOut
                  ? colors.primary
                  : colors.textSecondary,
              }}
            >
              {checkedIn
                ? onBreak
                  ? 'On Break'
                  : `Checked In • ${workMode}`
                : checkedOut
                ? 'Shift Completed'
                : 'Not Checked In'}
            </Chip>

            <Text variant="headlineMedium" style={styles.timer}>
              {todayRecord?.checkIn || todayRecord?.check_in || '--:--'}
              {checkedOut
                ? ` → ${todayRecord?.checkOut || todayRecord?.check_out}`
                : ''}
            </Text>
            <Text variant="bodySmall" style={styles.meta}>
              {today} • Shift: 09:30 AM - 06:30 PM
            </Text>

            <View style={styles.btnRow}>
              {!checkedOut && (
                <Button
                  mode="contained"
                  loading={submitting}
                  disabled={submitting}
                  buttonColor={checkedIn ? colors.danger : colors.primary}
                  onPress={checkedIn ? handleCheckOut : handleCheckIn}
                  style={styles.mainBtn}
                  contentStyle={styles.btnContent}
                >
                  {checkedIn ? 'Check Out' : 'Check In'}
                </Button>
              )}
              {checkedIn ? (
                <Button
                  mode="outlined"
                  onPress={() => setOnBreak((b) => !b)}
                  style={styles.breakBtn}
                  contentStyle={styles.btnContent}
                >
                  {onBreak ? 'Resume Work' : 'Take Break'}
                </Button>
              ) : null}
            </View>
          </>
        )}
      </Card>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  heroCard: { alignItems: 'center', paddingVertical: 26, gap: 12 },
  iconRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timer: { fontWeight: '900', color: colors.navy, letterSpacing: -0.5 },
  meta: { color: colors.textSecondary, fontWeight: '600' },
  btnRow: { width: '100%', gap: 10, marginTop: 8 },
  mainBtn: { borderRadius: radius.md },
  breakBtn: { borderRadius: radius.md },
  btnContent: { height: 48 },
});
