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
          <Card style={{ ...styles.heroCard, ...(dk.soft ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
            <View style={styles.heroTop}>
              <View style={[styles.heroIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
                <Ionicons name="exit-outline" size={22} color={dk.primary ? '#93C5FD' : colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.heroEyebrow, dk.primary]}>EXIT &amp; OFFBOARDING</Text>
                <Text style={[styles.heroTitle, dk.text]}>Employment Details</Text>
                <Text style={[styles.heroSub, dk.muted]}>Resignation request and clearance tracking</Text>
              </View>
            </View>
            <View style={styles.heroGrid}>
              <View style={[styles.heroMeta, dk.soft && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                <Ionicons name="card-outline" size={15} color={dk.primary ? '#93C5FD' : colors.primary} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.heroMetaLabel, dk.muted]}>Employee ID</Text>
                  <Text style={[styles.heroMetaValue, dk.text]} numberOfLines={1}>
                    {profile?.employeeCode || empCode}
                  </Text>
                </View>
              </View>
              <View style={[styles.heroMeta, dk.soft && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                <Ionicons name="briefcase-outline" size={15} color={dk.primary ? '#93C5FD' : colors.primary} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.heroMetaLabel, dk.muted]}>Designation</Text>
                  <Text style={[styles.heroMetaValue, dk.text]} numberOfLines={1}>
                    {profile?.designation || '—'}
                  </Text>
                </View>
              </View>
              <View style={[styles.heroMeta, dk.soft && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                <Ionicons name="business-outline" size={15} color={dk.primary ? '#93C5FD' : colors.primary} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.heroMetaLabel, dk.muted]}>Department</Text>
                  <Text style={[styles.heroMetaValue, dk.text]} numberOfLines={1}>
                    {profile?.department || '—'}
                  </Text>
                </View>
              </View>
              <View style={[styles.heroMeta, dk.soft && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                <Ionicons name="calendar-outline" size={15} color={dk.primary ? '#93C5FD' : colors.primary} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.heroMetaLabel, dk.muted]}>Joined</Text>
                  <Text style={[styles.heroMetaValue, dk.text]} numberOfLines={1}>
                    {profile?.profileData?.joiningDate || '—'}
                  </Text>
                </View>
              </View>
            </View>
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
                <View style={styles.sectionHead}>
                  <View style={[styles.sectionIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
                    <Ionicons name="create-outline" size={17} color={dk.primary ? '#93C5FD' : colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text variant="titleSmall" style={[styles.sectionTitle, dk.text]}>
                      Submit Resignation
                    </Text>
                    <Text variant="bodySmall" style={[styles.meta, dk.muted]}>
                      Share your reason and preferred last working day.
                    </Text>
                  </View>
                </View>
                <View style={[styles.noticeBox, dk.soft && { backgroundColor: '#3A2505', borderColor: '#92400E' }]}>
                  <Ionicons name="alert-circle-outline" size={17} color={dk.muted ? '#FCD34D' : colors.warning} />
                  <Text style={[styles.noticeText, dk.soft && { color: '#FCD34D' }]}>
                    This request will be reviewed by your Manager and HR before approval.
                  </Text>
                </View>

                <TextInput
                  label="Reason for Resignation"
                  mode="outlined"
                  multiline
                  numberOfLines={3}
                  value={reason}
                  onChangeText={setReason}
                  left={<Ionicons name="document-text-outline" size={18} color={dk.primary ? '#93C5FD' : colors.primary} />}
                  outlineColor={dk.soft ? '#334155' : '#E2E8F0'}
                  outlineStyle={styles.outline}
                  style={[styles.input, dk.input]}
                />
                <TextInput
                  label="Preferred Last Working Day (YYYY-MM-DD)"
                  mode="outlined"
                  value={lastDay}
                  onChangeText={setLastDay}
                  left={<Ionicons name="calendar-outline" size={18} color={dk.primary ? '#93C5FD' : colors.primary} />}
                  outlineColor={dk.soft ? '#334155' : '#E2E8F0'}
                  outlineStyle={styles.outline}
                  style={[styles.input, dk.input]}
                />
                <TextInput
                  label="Remarks (Optional)"
                  mode="outlined"
                  value={remarks}
                  onChangeText={setRemarks}
                  left={<Ionicons name="chatbox-outline" size={18} color={dk.primary ? '#93C5FD' : colors.primary} />}
                  outlineColor={dk.soft ? '#334155' : '#E2E8F0'}
                  outlineStyle={styles.outline}
                  style={[styles.input, dk.input]}
                />
                {submitted ? (
                  <View style={[styles.successBox, dk.soft && { backgroundColor: '#052E2B', borderColor: '#134E4A' }]}>
                    <Ionicons name="checkmark-circle" size={18} color={dk.success ? '#6EE7B7' : '#059669'} />
                    <Text style={[styles.successText, dk.soft && { color: '#6EE7B7' }]}>
                      Resignation submitted for Manager &amp; HR review.
                    </Text>
                  </View>
                ) : null}
                <View style={[styles.submitBox, dk.soft && { backgroundColor: '#2A1215', borderColor: '#7F1D1D' }]}>
                  <View style={styles.submitHead}>
                    <Ionicons name="information-circle-outline" size={15} color={dk.muted ? '#FCA5A5' : colors.danger} />
                    <Text style={[styles.submitNote, dk.muted]}>
                      Please review your details before submitting.
                    </Text>
                  </View>
                  <Button
                    mode="contained"
                    buttonColor={colors.danger}
                    loading={submitting}
                    disabled={submitting || !reason.trim()}
                    onPress={handleSubmitResignation}
                    icon="send-outline"
                    style={styles.btn}
                    contentStyle={styles.btnContent}
                    labelStyle={styles.btnLabel}
                  >
                    Submit Resignation
                  </Button>
                </View>
              </Card>

              <Card style={styles.card}>
                <View style={styles.sectionHead}>
                  <View style={[styles.sectionIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
                    <Ionicons name="list-outline" size={17} color={dk.primary ? '#93C5FD' : colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text variant="titleSmall" style={[styles.sectionTitle, dk.text]}>
                      Resignation Status &amp; History
                    </Text>
                    <Text variant="bodySmall" style={[styles.meta, dk.muted]}>
                      {resignations.length} {resignations.length === 1 ? 'request' : 'requests'} on record
                    </Text>
                  </View>
                </View>
                {resignations.length === 0 ? (
                  <View style={styles.emptyRow}>
                    <Ionicons name="document-text-outline" size={20} color={dk.primary ? '#93C5FD' : colors.textMuted} />
                    <Text style={[styles.mutedText, dk.muted]}>No resignation requests submitted.</Text>
                  </View>
                ) : (
                  resignations.map((r, idx) => (
                    <View key={r.id || idx} style={[styles.listRow, dk.soft && { borderBottomColor: '#1E293B' }]}>
                      <View style={[styles.rowIcon, dk.soft && { backgroundColor: '#172554' }]}>
                        <Ionicons name="document-text-outline" size={16} color={dk.primary ? '#93C5FD' : colors.primary} />
                      </View>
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
              <View style={styles.sectionHead}>
                <View style={[styles.sectionIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
                  <Ionicons name="checkbox-outline" size={17} color={dk.primary ? '#93C5FD' : colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="titleSmall" style={[styles.sectionTitle, dk.text]}>
                    Department &amp; Asset Clearance
                  </Text>
                  <Text variant="bodySmall" style={[styles.meta, dk.muted]}>
                    Track pending sign-offs before exit
                  </Text>
                </View>
              </View>
              {checklist.length === 0 ? (
                <View style={styles.emptyRow}>
                  <Ionicons name="checkbox-outline" size={20} color={dk.primary ? '#93C5FD' : colors.textMuted} />
                  <Text style={[styles.mutedText, dk.muted]}>No exit clearance items found.</Text>
                </View>
              ) : (
                checklist.map((item, idx) => (
                  <View key={`${item.label}-${idx}`} style={[styles.listRow, dk.soft && { borderBottomColor: '#1E293B' }]}>
                    <View style={[
                      styles.checkIcon,
                      dk.soft && {
                        backgroundColor: item.status.toLowerCase() === 'completed' ? '#052E2B' : '#1E293B',
                      },
                    ]}>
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
                    </View>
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

  heroCard: {
    padding: 18,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 16,
    marginBottom: 14,
  },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroEyebrow: { color: colors.primary, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  heroTitle: { color: colors.navy, fontSize: 18, fontWeight: '900', marginTop: 3, letterSpacing: -0.3 },
  heroSub: { color: colors.textSecondary, fontSize: 12, marginTop: 4, lineHeight: 17 },
  heroGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  heroMeta: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  heroMetaLabel: { color: colors.textMuted, fontSize: 10, fontWeight: '700' },
  heroMetaValue: { color: colors.text, fontSize: 12, fontWeight: '800', marginTop: 2 },

  segment: { marginBottom: 12 },
  card: { marginBottom: 12, borderRadius: 20, padding: 16, gap: 12 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  sectionIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: { color: colors.text, fontWeight: '700' },
  meta: { color: colors.textMuted, marginTop: 2 },

  noticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 14,
    padding: 12,
  },
  noticeText: { color: colors.warning, fontSize: 12, fontWeight: '700', lineHeight: 18, flex: 1 },

  outline: { borderRadius: 14 },
  input: { marginBottom: 4, backgroundColor: '#FFFFFF' },
  submitBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 16,
    padding: 12,
    gap: 10,
    marginTop: 2,
  },
  submitHead: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  submitNote: { color: colors.danger, fontSize: 11, fontWeight: '700', flex: 1 },
  successBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 14,
    padding: 12,
  },
  successText: { color: '#059669', fontWeight: '700', fontSize: 12, flex: 1 },
  btn: { borderRadius: 14, marginTop: 0 },
  btnContent: { height: 48 },
  btnLabel: { fontSize: 14, fontWeight: '800' },

  emptyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    paddingVertical: 22,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  rowIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  listText: { flex: 1, color: colors.text, fontSize: 14 },
  chip: { backgroundColor: '#EFF6FF', borderRadius: 999 },
  chipText: { color: colors.primary, fontSize: 11, fontWeight: '600' },
  mutedText: { color: colors.textMuted, flexShrink: 1 },
});
