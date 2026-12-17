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
import { useDarkOverrides } from '../../theme/darkStyles';
import { apiClient, getEmployeeCode } from '../../config/api';

export default function ExitResignationScreen({ onBack }: { onBack?: () => void }) {
  const empCode = getEmployeeCode();
  const dk = useDarkOverrides();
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
          apiClient.get(`/account/employee-profile?employeeCode=${encodeURIComponent(empCode)}`).catch(() => ({ data: {} })),
          apiClient.get('/resignations').catch(() => ({ data: {} })),
          apiClient.get('/exit-clearances').catch(() => ({ data: {} })),
        ]);

        const profJson = profRes.data || {};
        const resigJson = resigRes.data || {};
        const clearJson = clearRes.data || {};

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
      const res = await apiClient.post('/resignations', {
        employeeCode: empCode,
        reason: reason.trim(),
        lastWorkingDay: lastDay.trim(),
        remarks: remarks.trim(),
      });
      if (res.status >= 200 && res.status < 300) {
        const json = res.data || {};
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
          <ActivityIndicator size="large" color={dk.primary ? '#93C5FD' : colors.primary} />
          <Text style={[styles.mutedText, dk.muted]}>Loading exit details...</Text>
        </View>
      ) : (
        <>
          <Card style={styles.card}>
            <Text variant="titleSmall" style={[styles.sectionTitle, dk.text]}>
              Employment Details
            </Text>
            <Text variant="bodySmall" style={[styles.meta, dk.muted]}>
              ID: {profile?.employeeCode || empCode} • {profile?.designation || '—'}
            </Text>
            <Text variant="bodySmall" style={[styles.meta, dk.muted]}>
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
                <Text variant="titleSmall" style={[styles.sectionTitle, dk.text]}>
                  Submit Resignation
                </Text>
                <TextInput
                  label="Reason for Resignation"
                  mode="outlined"
                  multiline
                  numberOfLines={3}
                  value={reason}
                  onChangeText={setReason}
                  style={[styles.input, dk.input]}
                />
                <TextInput
                  label="Preferred Last Working Day (YYYY-MM-DD)"
                  mode="outlined"
                  value={lastDay}
                  onChangeText={setLastDay}
                  style={[styles.input, dk.input]}
                />
                <TextInput
                  label="Remarks (Optional)"
                  mode="outlined"
                  value={remarks}
                  onChangeText={setRemarks}
                  style={[styles.input, dk.input]}
                />
                {submitted ? (
                  <Text style={[styles.successText, dk.success]}>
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
                <Text variant="titleSmall" style={[styles.sectionTitle, dk.text]}>
                  Resignation Status &amp; History
                </Text>
                {resignations.length === 0 ? (
                  <Text style={[styles.mutedText, dk.muted]}>No resignation requests submitted.</Text>
                ) : (
                  resignations.map((r, idx) => (
                    <View key={r.id || idx} style={[styles.listRow, dk.soft && { borderBottomColor: '#1E293B' }]}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.listText, dk.text]}>{r.reason || 'Resignation Request'}</Text>
                        {r.lastWorkingDay ? (
                          <Text style={[styles.meta, dk.muted]}>Last Day: {r.lastWorkingDay}</Text>
                        ) : null}
                      </View>
                      <Chip compact style={[styles.chip, dk.soft]} textStyle={[styles.chipText, dk.primary]}>
                        {r.status || 'Pending'}
                      </Chip>
                    </View>
                  ))
                )}
              </Card>
            </>
          ) : (
            <Card style={styles.card}>
              <Text variant="titleSmall" style={[styles.sectionTitle, dk.text]}>
                Department &amp; Asset Clearance
              </Text>
              {checklist.length === 0 ? (
                <Text style={[styles.mutedText, dk.muted]}>No exit clearance items found.</Text>
              ) : (
                checklist.map((item, idx) => (
                  <View key={`${item.label}-${idx}`} style={[styles.listRow, dk.soft && { borderBottomColor: '#1E293B' }]}>
                    <Ionicons
                      name={
                        item.status.toLowerCase() === 'completed'
                          ? 'checkmark-circle'
                          : 'time-outline'
                      }
                      size={18}
                      color={
                        item.status.toLowerCase() === 'completed'
                          ? dk.success ? '#6EE7B7' : '#059669'
                          : dk.muted ? '#94A3B8' : colors.textMuted
                      }
                    />
                    <Text style={[styles.listText, dk.text]}>{item.label}</Text>
                    <Chip compact style={[styles.chip, dk.soft]} textStyle={[styles.chipText, dk.primary]}>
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
