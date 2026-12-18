import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Chip, SegmentedButtons, Text, TextInput } from 'react-native-paper';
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
        setOnBreak(false);
        if (r.data?.totalBreakMinutes !== undefined) setTotalBreakMins(r.data.totalBreakMinutes);
      } else {
        const r = await apiClient.post('/attendance/break-start', { employeeId: empCode });
        setActiveBreak(r.data?.data || { id: Date.now() });
        setOnBreak(true);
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
      setActiveBreak(null);
      await loadToday();
      await loadBreakStatus();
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

  const checkInTime = todayRecord?.checkIn || todayRecord?.check_in || '--:--';
  const checkOutTime = todayRecord?.checkOut || todayRecord?.check_out || '--:--';
  const isOnBreak = Boolean(activeBreak) || onBreak;
  const statusLabel = checkedIn ? (isOnBreak ? 'On Break' : `Checked In • ${workMode}`) : checkedOut ? 'Shift Completed' : 'Not Checked In';
  const statusColor = checkedIn ? (isOnBreak ? '#D97706' : '#059669') : checkedOut ? colors.primary : colors.textMuted;
  const statusBg = checkedIn
    ? (isOnBreak ? (isDark ? '#3A2505' : '#FFFBEB') : (isDark ? '#052E2B' : '#ECFDF5'))
    : checkedOut
      ? (isDark ? '#172554' : '#EFF6FF')
      : (isDark ? '#1E293B' : '#F8FAFC');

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

      <View style={[styles.hero, isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
        <View style={styles.heroGlow} pointerEvents="none" />
        <View style={styles.heroTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroEyebrow}>TODAY • {today}</Text>
            <Text style={styles.heroTitle}>
              {checkedIn ? (isOnBreak ? 'You are on break' : 'Your shift is live') : checkedOut ? 'Shift completed' : 'Ready to check in'}
            </Text>
            <Text style={styles.heroSub}>Shift: 09:30 AM - 06:30 PM • Mode: {workMode}</Text>
          </View>
          <View style={[styles.statusPill, { backgroundColor: statusBg, borderColor: isDark ? '#334155' : '#E2E8F0' }]}>
            <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
            <Text style={[styles.statusPillText, { color: statusColor }]}>{checkedIn ? (isOnBreak ? 'Break' : 'Live') : checkedOut ? 'Done' : 'Idle'}</Text>
          </View>
        </View>

        <View style={styles.timeRow}>
          <View style={[styles.timeCard, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <View style={[styles.timeIcon, { backgroundColor: isDark ? '#052E2B' : '#ECFDF5' }]}>
              <Ionicons name="log-in-outline" size={18} color="#059669" />
            </View>
            <Text style={[styles.timeLabel, isDark && { color: '#94A3B8' }]}>Check In</Text>
            <Text style={[styles.timeValue, isDark && { color: '#F8FAFC' }]}>{checkInTime}</Text>
          </View>
          <View style={[styles.timeCard, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <View style={[styles.timeIcon, { backgroundColor: isDark ? '#3A1212' : '#FEF2F2' }]}>
              <Ionicons name="log-out-outline" size={18} color="#DC2626" />
            </View>
            <Text style={[styles.timeLabel, isDark && { color: '#94A3B8' }]}>Check Out</Text>
            <Text style={[styles.timeValue, isDark && { color: '#F8FAFC' }]}>{checkOutTime}</Text>
          </View>
          <View style={[styles.timeCard, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <View style={[styles.timeIcon, { backgroundColor: isDark ? '#3A2505' : '#FFFBEB' }]}>
              <Ionicons name="cafe-outline" size={18} color="#D97706" />
            </View>
            <Text style={[styles.timeLabel, isDark && { color: '#94A3B8' }]}>Break</Text>
            <Text style={[styles.timeValue, isDark && { color: '#F8FAFC' }]}>{totalBreakMins}m</Text>
          </View>
        </View>

        <View style={[styles.statusBanner, { backgroundColor: statusBg }]}>
          <Ionicons name={checkedIn ? 'radio-button-on' : checkedOut ? 'checkmark-circle' : 'time-outline'} size={18} color={statusColor} />
          <Text style={[styles.statusBannerText, { color: statusColor }]}>{statusLabel}</Text>
        </View>

        {geoError ? (
          <View style={styles.alertError}>
            <Ionicons name="alert-circle" size={16} color="#DC2626" />
            <Text style={styles.alertErrorText}>{geoError}</Text>
          </View>
        ) : null}
        {syncMsg ? (
          <View style={styles.alertInfo}>
            <Ionicons name="cloud-upload-outline" size={16} color="#1D4ED8" />
            <Text style={styles.alertInfoText}>{syncMsg}</Text>
          </View>
        ) : null}
        {offlineQueue.length > 0 ? (
          <Text style={[styles.queueText, isDark && { color: '#94A3B8' }]}>
            {offlineQueue.length} punch(es) waiting to sync
          </Text>
        ) : null}

        {loading ? (
          <View style={styles.center}><ActivityIndicator size="small" color={colors.primary} /></View>
        ) : (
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
                labelStyle={styles.mainBtnLabel}
                icon={checkedIn ? 'logout-variant' : 'finger-print'}
              >
                {checkedIn ? 'Check Out' : 'Check In'}
              </Button>
            )}
            {checkedIn ? (
              <Button
                mode="outlined"
                onPress={handleBreakToggle}
                style={[styles.breakBtn, isDark && { borderColor: '#475569' }]}
                contentStyle={styles.btnContent}
                textColor={isDark ? '#E2E8F0' : colors.navy}
                icon={isOnBreak ? 'play-circle-outline' : 'pause-circle-outline'}
              >
                {isOnBreak ? 'Resume Work' : 'Take Break'}
              </Button>
            ) : null}
          </View>
        )}
      </View>

      <View style={styles.quickRow}>
        <TouchableOpacity style={[styles.quickCard, isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]} onPress={handleCaptureSelfie} activeOpacity={0.8}>
          <View style={[styles.quickIcon, { backgroundColor: isDark ? '#172554' : '#EFF6FF' }]}>
            <Ionicons name={selfieUri ? 'camera' : 'camera-outline'} size={18} color={isDark ? '#93C5FD' : '#2563EB'} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.quickTitle, isDark && { color: '#F1F5F9' }]}>{selfieUri ? 'Selfie Captured' : 'Capture Selfie'}</Text>
            <Text style={[styles.quickSub, isDark && { color: '#94A3B8' }]}>{selfieUri ? 'Ready for check-in' : 'Optional verification'}</Text>
          </View>
        </TouchableOpacity>
        <View style={[styles.quickCard, isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
          <View style={[styles.quickIcon, { backgroundColor: isDark ? '#052E2B' : '#ECFDF5' }]}>
            <Ionicons name="shield-checkmark-outline" size={18} color={isDark ? '#6EE7B7' : '#059669'} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.quickTitle, isDark && { color: '#F1F5F9' }]}>Geo Ready</Text>
            <Text style={[styles.quickSub, isDark && { color: '#94A3B8' }]}>{geoConfig ? 'Config loaded' : 'Location on punch'}</Text>
          </View>
        </View>
      </View>

      <Card style={{ ...styles.optionCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
        <Text style={[styles.sectionTitle, isDark && { color: '#F1F5F9' }]}>Punch Settings</Text>

        <TouchableOpacity
          onPress={() => setWifiRequired((v) => !v)}
          activeOpacity={0.8}
          style={[styles.toggleRow, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}
        >
          <View style={[styles.toggleIcon, { backgroundColor: wifiRequired ? (isDark ? '#172554' : '#EFF6FF') : (isDark ? '#1E293B' : '#F8FAFC') }]}>
            <Ionicons name="wifi" size={18} color={wifiRequired ? (isDark ? '#93C5FD' : colors.primary) : colors.textMuted} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.toggleTitle, isDark && { color: '#F1F5F9' }]}>Office Wi-Fi Required</Text>
            <Text style={[styles.toggleSub, isDark && { color: '#94A3B8' }]}>Block office punch when not on Wi-Fi</Text>
          </View>
          <View style={[styles.switchPill, wifiRequired ? styles.switchPillOn : (isDark ? styles.switchPillOffDark : styles.switchPillOff)]}>
            <View style={[styles.switchKnob, wifiRequired && styles.switchKnobOn]} />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setAutoCheckout((v) => !v)}
          activeOpacity={0.8}
          style={[styles.toggleRow, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}
        >
          <View style={[styles.toggleIcon, { backgroundColor: autoCheckout ? (isDark ? '#052E2B' : '#ECFDF5') : (isDark ? '#1E293B' : '#F8FAFC') }]}>
            <Ionicons name="time-outline" size={18} color={autoCheckout ? (isDark ? '#6EE7B7' : '#059669') : colors.textMuted} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.toggleTitle, isDark && { color: '#F1F5F9' }]}>Auto Checkout</Text>
            <Text style={[styles.toggleSub, isDark && { color: '#94A3B8' }]}>Automatically check out after 8:00 PM</Text>
          </View>
          <View style={[styles.switchPill, autoCheckout ? styles.switchPillOnGreen : (isDark ? styles.switchPillOffDark : styles.switchPillOff)]}>
            <View style={[styles.switchKnob, autoCheckout && styles.switchKnobOn]} />
          </View>
        </TouchableOpacity>

        <View style={[styles.qrWrap, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
          <View style={styles.qrHead}>
            <Ionicons name="qr-code-outline" size={16} color={isDark ? '#93C5FD' : colors.primary} />
            <Text style={[styles.qrLabel, isDark && { color: '#CBD5E1' }]}>QR Token (optional)</Text>
          </View>
          <TextInput
            mode="outlined"
            dense
            value={qrToken}
            onChangeText={setQrToken}
            placeholder="Enter office QR token if required"
            outlineColor={isDark ? '#334155' : '#CBD5E1'}
            activeOutlineColor={colors.primary}
            textColor={isDark ? '#F8FAFC' : colors.text}
            style={{ backgroundColor: isDark ? '#0F172A' : '#FFFFFF' }}
          />
        </View>
      </Card>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    padding: 20,
    gap: 16,
    borderWidth: 1,
    borderColor: '#DBEAFE',
    overflow: 'hidden',
  },
  heroGlow: { position: 'absolute', top: -30, right: -20, width: 140, height: 140, borderRadius: 70, backgroundColor: '#EFF6FF' },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  heroEyebrow: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  heroTitle: { color: colors.navy, fontSize: 24, fontWeight: '900', marginTop: 8, letterSpacing: -0.5 },
  heroSub: { color: colors.textSecondary, fontSize: 12, marginTop: 6, lineHeight: 18, fontWeight: '500' },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: 1, alignSelf: 'flex-start' },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusPillText: { fontSize: 11, fontWeight: '800' },
  timeRow: { flexDirection: 'row', gap: 10 },
  timeCard: { flex: 1, backgroundColor: '#F8FAFC', borderRadius: 18, padding: 12, borderWidth: 1, borderColor: '#E2E8F0', gap: 6 },
  timeIcon: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  timeLabel: { color: colors.textMuted, fontSize: 11, fontWeight: '700' },
  timeValue: { color: colors.navy, fontSize: 15, fontWeight: '900' },
  statusBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 14 },
  statusBannerText: { fontSize: 13, fontWeight: '800' },
  alertError: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA', padding: 12, borderRadius: 12 },
  alertErrorText: { flex: 1, color: '#B91C1C', fontSize: 12, lineHeight: 18, fontWeight: '600' },
  alertInfo: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: '#EFF6FF', borderWidth: 1, borderColor: '#BFDBFE', padding: 12, borderRadius: 12 },
  alertInfoText: { flex: 1, color: '#1D4ED8', fontSize: 12, lineHeight: 18, fontWeight: '600' },
  queueText: { color: colors.textSecondary, fontSize: 12, fontWeight: '600', textAlign: 'center' },
  center: { paddingVertical: 20, alignItems: 'center' },
  btnRow: { gap: 10, marginTop: 4 },
  mainBtn: { borderRadius: 14 },
  breakBtn: { borderRadius: 14, borderColor: '#CBD5E1' },
  btnContent: { height: 50 },
  mainBtnLabel: { fontSize: 15, fontWeight: '800' },
  quickRow: { flexDirection: 'row', gap: 10 },
  quickCard: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#FFFFFF', borderRadius: 18, padding: 14, borderWidth: 1, borderColor: '#E2E8F0' },
  quickIcon: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  quickTitle: { color: colors.navy, fontSize: 13, fontWeight: '800' },
  quickSub: { color: colors.textMuted, fontSize: 10, marginTop: 2, fontWeight: '600' },
  optionCard: { gap: 14, borderRadius: 22, padding: 18 },
  sectionTitle: { color: colors.navy, fontSize: 16, fontWeight: '900' },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0' },
  toggleIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  toggleTitle: { color: colors.navy, fontSize: 13, fontWeight: '800' },
  toggleSub: { color: colors.textSecondary, fontSize: 11, marginTop: 2, lineHeight: 16 },
  switchPill: { width: 46, height: 28, borderRadius: 14, padding: 3, justifyContent: 'center' },
  switchPillOff: { backgroundColor: '#CBD5E1' },
  switchPillOffDark: { backgroundColor: '#334155' },
  switchPillOn: { backgroundColor: '#2563EB' },
  switchPillOnGreen: { backgroundColor: '#059669' },
  switchKnob: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#FFFFFF' },
  switchKnobOn: { alignSelf: 'flex-end' },
  qrWrap: { gap: 10, padding: 14, borderRadius: 16, backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0' },
  qrHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qrLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
});
