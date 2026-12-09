import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  Button,
  Chip,
  SegmentedButtons,
  Text,
  TextInput,
} from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';

const BASE_URL =
  Platform.OS === 'web' ? 'http://localhost:5000/api/v1' : 'http://192.168.1.8:5000/api/v1';

export default function ExitResignationScreen({ onBack }: { onBack?: () => void }) {
  const empCode = (globalThis as any).__emsEmployeeCode || 'EMP001';
  const [tab, setTab] = useState('apply');
  const [profile, setProfile] = useState<any>(null);
  const [resignations, setResignations] = useState<any[]>([]);
  const [checklist, setChecklist] = useState<{ label: string; status: string }[]>([]);
  const [reason, setReason] = useState('');
  const [lastDay, setLastDay] = useState('');
  const [remarks, setRemarks] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let active = true;

    const loadAll = async () => {
      try {
        setLoading(true);
        const [profRes, resigRes, clearRes] = await Promise.all([
          fetch(`${BASE_URL}/account/employee-profile?employeeCode=${encodeURIComponent(empCode)}`),
          fetch(`${BASE_URL}/resignations`),
          fetch(`${BASE_URL}/exit-clearances`),
        ]);

        const profJson = await profRes.json().catch(() => ({}));
        const resigJson = await resigRes.json().catch(() => ({}));
        const clearJson = await clearRes.json().catch(() => ({}));

        if (!active) return;

        setProfile(profJson?.user || null);

        const resList = Array.isArray(resigJson?.data)
          ? resigJson.data
          : Array.isArray(resigJson?.resignations)
            ? resigJson.resignations
            : [];
        setResignations(
          resList.filter((r: any) => !r.employeeCode || r.employeeCode === empCode)
        );

        const clearList = Array.isArray(clearJson?.data)
          ? clearJson.data
          : Array.isArray(clearJson?.clearances)
            ? clearJson.clearances
            : [];
        setChecklist(
          clearList.map((c: any, idx: number) => ({
            label: c.label || c.title || c.department || `Clearance ${idx + 1}`,
            status: c.status || 'Pending',
          }))
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadAll();
    return () => {
      active = false;
    };
  }, [empCode]);

  const handleSubmitResignation = async () => {
    if (!reason.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch(`${BASE_URL}/resignations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeCode: empCode,
          reason: reason.trim(),
          lastWorkingDay: lastDay.trim(),
          remarks: remarks.trim(),
        }),
      });
      if (res.ok) {
        const json = await res.json().catch(() => ({}));
        if (json?.data || json?.resignation) {
          setResignations((prev) => [json.data || json.resignation, ...prev]);
        }
        setSubmitted(true);
        setReason('');
        setLastDay('');
        setRemarks('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenShell
      title="Exit & Resignation"
      subtitle="Employment details, resignation & exit clearance"
      onBack={onBack}
    >
      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.mutedText}>Loading exit details...</Text>
        </View>
      ) : (
        <>
          <Card style={styles.card}>
            <Text variant="titleSmall" style={styles.sectionTitle}>
              Employment Details
            </Text>
            <Text variant="bodySmall" style={styles.meta}>
              ID: {profile?.employeeCode || empCode} • {profile?.designation || '—'}
            </Text>
            <Text variant="bodySmall" style={styles.meta}>
              Department: {profile?.department || '—'} • Joined:{' '}
              {profile?.profileData?.joiningDate || '—'}
            </Text>
          </Card>

          <SegmentedButtons
            value={tab}
            onValueChange={setTab}
            style={styles.segment}
            buttons={[
              { value: 'apply', label: 'Resignation' },
              { value: 'checklist', label: 'Exit Checklist' },
            ]}
          />

          {tab === 'apply' ? (
            <>
              <Card style={styles.card}>
                <Text variant="titleSmall" style={styles.sectionTitle}>
                  Submit Resignation
                </Text>
                <TextInput
                  label="Reason for Resignation"
                  mode="outlined"
                  multiline
                  numberOfLines={3}
                  value={reason}
                  onChangeText={setReason}
                  style={styles.input}
                />
                <TextInput
                  label="Preferred Last Working Day (YYYY-MM-DD)"
                  mode="outlined"
                  value={lastDay}
                  onChangeText={setLastDay}
                  style={styles.input}
                />
                <TextInput
                  label="Remarks (Optional)"
                  mode="outlined"
                  value={remarks}
                  onChangeText={setRemarks}
                  style={styles.input}
                />
                {submitted ? (
                  <Text style={styles.successText}>
                    Resignation submitted for Manager &amp; HR review.
                  </Text>
                ) : null}
                <Button
                  mode="contained"
                  buttonColor={colors.danger}
                  loading={submitting}
                  disabled={submitting || !reason.trim()}
                  onPress={handleSubmitResignation}
                  style={styles.btn}
                >
                  Submit Resignation
                </Button>
              </Card>

              <Card style={styles.card}>
                <Text variant="titleSmall" style={styles.sectionTitle}>
                  Resignation Status &amp; History
                </Text>
                {resignations.length === 0 ? (
                  <Text style={styles.mutedText}>No resignation requests submitted.</Text>
                ) : (
                  resignations.map((r, idx) => (
                    <View key={r.id || idx} style={styles.listRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.listText}>{r.reason || 'Resignation Request'}</Text>
                        {r.lastWorkingDay ? (
                          <Text style={styles.meta}>Last Day: {r.lastWorkingDay}</Text>
                        ) : null}
                      </View>
                      <Chip compact style={styles.chip} textStyle={styles.chipText}>
                        {r.status || 'Pending'}
                      </Chip>
                    </View>
                  ))
                )}
              </Card>
            </>
          ) : (
            <Card style={styles.card}>
              <Text variant="titleSmall" style={styles.sectionTitle}>
                Department &amp; Asset Clearance
              </Text>
              {checklist.length === 0 ? (
                <Text style={styles.mutedText}>No exit clearance items found.</Text>
              ) : (
                checklist.map((item, idx) => (
                  <View key={`${item.label}-${idx}`} style={styles.listRow}>
                    <Ionicons
                      name={
                        item.status.toLowerCase() === 'completed'
                          ? 'checkmark-circle'
                          : 'time-outline'
                      }
                      size={18}
                      color={
                        item.status.toLowerCase() === 'completed' ? '#059669' : colors.textMuted
                      }
                    />
                    <Text style={styles.listText}>{item.label}</Text>
                    <Chip compact style={styles.chip} textStyle={styles.chipText}>
                      {item.status}
                    </Chip>
                  </View>
                ))
              )}
            </Card>
          )}
        </>
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  centerBox: { paddingVertical: 48, alignItems: 'center', gap: 10 },
  segment: { marginBottom: 12 },
  card: { marginBottom: 12, borderRadius: radius.lg, padding: 16 },
  sectionTitle: { color: colors.text, fontWeight: '700', marginBottom: 8 },
  meta: { color: colors.textMuted, marginTop: 2 },
  input: { marginBottom: 10, backgroundColor: '#FFFFFF' },
  btn: { borderRadius: radius.md, marginTop: 4 },
  successText: { color: '#059669', marginBottom: 8, fontWeight: '600' },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  listText: { flex: 1, color: colors.text, fontSize: 14 },
  chip: { backgroundColor: '#EFF6FF' },
  chipText: { color: colors.primary, fontSize: 11, fontWeight: '600' },
  mutedText: { color: colors.textMuted },
});
