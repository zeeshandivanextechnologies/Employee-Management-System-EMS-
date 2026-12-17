import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Chip, SegmentedButtons, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useDarkOverrides } from '../../theme/darkStyles';
import { useAppTheme } from '../../context/ThemeContext';
import { apiClient, getEmployeeCode } from '../../config/api';

export default function CheckInOutScreen({ onBack }: { onBack?: () => void }) {
  const empCode = getEmployeeCode();
  const { isDark } = useAppTheme();
  const dk = useDarkOverrides();
  const d = new Date();
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  const [todayRecord, setTodayRecord] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [wifiRequired, setWifiRequired] = useState(false);
  const [autoCheckout, setAutoCheckout] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [geoConfig, setGeoConfig] = useState<any>(null);
  const [qrToken, setQrToken] = useState('');
  const [geoError, setGeoError] = useState('');
  const [offlineQueue, setOfflineQueue] = useState<any[]>([]);
  const [syncMsg, setSyncMsg] = useState('');
  const [selfieUri, setSelfieUri] = useState('');
  const [activeBreak, setActiveBreak] = useState<any>(null);
  const [totalBreakMins, setTotalBreakMins] = useState(0);

  const queueKey = `@ems_offline_punches_${empCode}`;

  const readQueue = (): any[] => {
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(queueKey);
        return raw ? JSON.parse(raw) : [];
      }
    } catch { }
    return [];
  };

  const writeQueue = (list: any[]) => {
    setOfflineQueue(list);
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(queueKey, JSON.stringify(list));
      }
    } catch { }
  };

  const syncOfflinePunches = async () => {
    const q = readQueue();
    if (!q.length) return;
    const remaining: any[] = [];
    let synced = 0;
    for (const item of q) {
      try {
        await apiClient.post(
          item.type === 'check-in' ? '/attendance/my-check-in' : '/attendance/my-check-out',
          item.payload
        );
        synced += 1;
      } catch (err: any) {
        if (!err?.response) remaining.push(item);
      }
    }
    writeQueue(remaining);
    if (synced > 0) {
      setSyncMsg(`Synced ${synced} offline punch(es)`);
      await loadToday();
    }
  };
  const [workMode, setWorkMode] = useState('Office');
  const [onBreak, setOnBreak] = useState(false);

  const loadToday = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get(`/attendance/my-records?employeeId=${encodeURIComponent(empCode)}`);
      const data = res.data;
      const rows: any[] = Array.isArray(data?.records)
        ? data.records
        : Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data?.attendance)
            ? data.attendance
            : [];
      const found = rows.find((r) => String(r.attendance_date || r.date || '').slice(0, 10) === today);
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

  const loadBreakStatus = async () => {
    try {
      const r = await apiClient.get(`/attendance/break-status?employeeId=${encodeURIComponent(empCode)}`);
      if (r.data?.success && r.data?.data) {
        setActiveBreak(r.data.data.activeBreak || null);
        setTotalBreakMins(r.data.data.totalBreakMinutes || 0);
      }
    } catch { }
  };

  const handleCaptureSelfie = async () => {
    try {
      const picker = await import('expo-image-picker');
      const perm = await picker.requestCameraPermissionsAsync();
      if (perm.status !== 'granted') return;
      const res = await picker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.4,
        base64: true,
      });
      if (!res.canceled && res.assets?.[0]) {
        const a = res.assets[0];
        setSelfieUri(a.base64 ? `data:image/jpeg;base64,${a.base64}` : a.uri);
      }
    } catch { }
  };

  const handleBreakToggle = async () => {
    try {
      if (activeBreak) {
        const r = await apiClient.post('/attendance/break-end', { employeeId: empCode });
        setActiveBreak(null);
        if (r.data?.totalBreakMinutes !== undefined) setTotalBreakMins(r.data.totalBreakMinutes);
      } else {
        const r = await apiClient.post('/attendance/break-start', { employeeId: empCode });
        setActiveBreak(r.data?.data || { id: Date.now() });
      }
    } catch { }
  };

  useEffect(() => {
    setOfflineQueue(readQueue());
    syncOfflinePunches();
    loadToday();
    loadBreakStatus();
    apiClient.get('/attendance/geofence-config').then((r) => {
      if (r.data?.success) setGeoConfig(r.data.data);
    }).catch(() => { });
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      const onOnline = () => { void syncOfflinePunches(); };
      window.addEventListener('online', onOnline);
      return () => window.removeEventListener('online', onOnline);
    }
  }, [empCode]);

  const checkedIn = Boolean(todayRecord && (todayRecord.checkIn || todayRecord.check_in) && !(todayRecord.checkOut || todayRecord.check_out));
  const checkedOut = Boolean(todayRecord && (todayRecord.checkOut || todayRecord.check_out));

  const handleCheckIn = async () => {
    setSubmitting(true);
    setGeoError('');
    if (wifiRequired && workMode === 'Office' && typeof navigator !== 'undefined') {
      const conn = (navigator as any).connection;
      if (conn?.type && conn.type !== 'wifi') {
        setGeoError('Office Check-In requires Office Wi-Fi connection.');
        setSubmitting(false);
        return;
      }
    }
    try {
      let latitude: number | undefined;
      let longitude: number | undefined;
      if (typeof navigator !== 'undefined' && navigator.geolocation) {
        await new Promise<void>((resolve) => {
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              latitude = pos.coords.latitude;
              longitude = pos.coords.longitude;
              resolve();
            },
            () => resolve(),
            { timeout: 4000 }
          );
        });
      }
      const nowTime = new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
      const payload = {
        employeeId: empCode,
        employeeCode: empCode,
        date: today,
        checkIn: nowTime,
        workMode,
        status: 'Present',
        latitude,
        longitude,
        qrToken: qrToken.trim() || undefined,
        selfieUrl: selfieUri || undefined,
      };
      try {
        await apiClient.post('/attendance/my-check-in', payload);
        await loadToday();
      } catch (err: any) {
        if (!err?.response) {
          const next = [...readQueue(), { type: 'check-in', payload, queuedAt: new Date().toISOString() }];
          writeQueue(next);
          setSyncMsg('No internet: Check-In saved offline & will auto-sync.');
        } else {
          throw err;
        }
      }
    } catch (err: any) {
      setGeoError(err?.response?.data?.message || err?.message || 'Check-in failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckOut = async () => {
    if (!todayRecord?.id && !todayRecord?.attendance_code) return;
    setSubmitting(true);
    setGeoError('');
    if (wifiRequired && workMode === 'Office' && typeof navigator !== 'undefined') {
      const conn = (navigator as any).connection;
      if (conn?.type && conn.type !== 'wifi') {
        setGeoError('Office Check-In requires Office Wi-Fi connection.');
        setSubmitting(false);
        return;
      }
    }
    try {
      const nowTime = new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
      await apiClient.post('/attendance/my-check-out', {
        employeeId: empCode,
        checkOut: nowTime,
        workHours: '8h 30m',
      });
      setOnBreak(false);
      await loadToday();
    } catch {
      // ignore
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (!autoCheckout || !checkedIn || checkedOut) return;
    const id = setInterval(() => {
      const now = new Date();
      if (now.getHours() >= 20) {
        handleCheckOut();
      }
    }, 60000);
    return () => clearInterval(id);
  }, [autoCheckout, checkedIn, checkedOut]);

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
            <View style={[styles.iconRing, dk.soft && { backgroundColor: '#1E293B' }]}>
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
                  ? (isDark ? '#064E3B' : colors.successLight)
                  : checkedOut
                    ? (isDark ? '#1E293B' : colors.primaryLight)
                    : (isDark ? '#1E293B' : colors.surfaceAlt),
              }}
              textStyle={{
                fontSize: 12,
                fontWeight: '800',
                color: checkedIn
                  ? (isDark ? '#6EE7B7' : colors.success)
                  : checkedOut
                    ? (isDark ? '#93C5FD' : colors.primary)
                    : (isDark ? '#E2E8F0' : colors.textSecondary),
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

            <Text variant="headlineMedium" style={[styles.timer, dk.text]}>
              {todayRecord?.checkIn || todayRecord?.check_in || '--:--'}
              {checkedOut
                ? ` → ${todayRecord?.checkOut || todayRecord?.check_out}`
                : ''}
            </Text>
            <Text variant="bodySmall" style={[styles.meta, dk.muted]}>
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
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
              <TouchableOpacity
                onPress={() => setWifiRequired((v) => !v)}
                activeOpacity={0.8}
                style={{
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  paddingVertical: 10,
                  paddingHorizontal: 12,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: wifiRequired ? (isDark ? '#93C5FD' : colors.primary) : (isDark ? '#334155' : '#E2E8F0'),
                  backgroundColor: wifiRequired
                    ? (isDark ? '#1E293B' : '#EFF6FF')
                    : (isDark ? '#0F172A' : '#F8FAFC'),
                }}
              >
                <Ionicons name="wifi" size={16} color={wifiRequired ? (isDark ? '#93C5FD' : colors.primary) : colors.textMuted} />
                <Text style={{ fontSize: 12, fontWeight: '700', color: wifiRequired ? (isDark ? '#93C5FD' : colors.primary) : colors.textSecondary }}>
                  {wifiRequired ? 'Office Wi-Fi: ON' : 'Office Wi-Fi: OFF'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setAutoCheckout((v) => !v)}
                activeOpacity={0.8}
                style={{
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  paddingVertical: 10,
                  paddingHorizontal: 12,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: autoCheckout ? (isDark ? '#6EE7B7' : '#059669') : (isDark ? '#334155' : '#E2E8F0'),
                  backgroundColor: autoCheckout
                    ? (isDark ? '#064E3B' : '#ECFDF5')
                    : (isDark ? '#0F172A' : '#F8FAFC'),
                }}
              >
                <Ionicons name="time-outline" size={16} color={autoCheckout ? (isDark ? '#6EE7B7' : '#059669') : colors.textMuted} />
                <Text style={{ fontSize: 12, fontWeight: '700', color: autoCheckout ? (isDark ? '#6EE7B7' : '#059669') : colors.textSecondary }}>
                  {autoCheckout ? 'Auto Out: ON' : 'Auto Out: OFF'}
                </Text>
              </TouchableOpacity>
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
