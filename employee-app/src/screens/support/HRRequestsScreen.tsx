import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Chip, SegmentedButtons, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useAppTheme } from '../../context/ThemeContext';
import { apiClient, getEmployeeCode } from '../../config/api';

const REQUEST_TYPES = [
  'Salary Certificate',
  'Employment Verification',
  'Personal Details Update',
  'Department / Manager Change',
  'General HR Query',
];

interface HRRequestItem {
  id: string;
  type: string;
  subject: string;
  date: string;
  status: string;
}

function getStatusTone(status?: string, isDark?: boolean) {
  if (status === 'Approved') {
    return isDark
      ? { bg: '#064E3B', fg: '#6EE7B7', border: '#047857' }
      : { bg: colors.successLight, fg: colors.success, border: '#A7F3D0' };
  }
  if (status === 'In Review') {
    return isDark
      ? { bg: '#451A03', fg: '#FCD34D', border: '#92400E' }
      : { bg: colors.warningLight, fg: colors.warning, border: '#FDE68A' };
  }
  return isDark
    ? { bg: '#1E293B', fg: '#93C5FD', border: '#334155' }
    : { bg: colors.primaryLight, fg: colors.primary, border: '#BFDBFE' };
}

export default function HRRequestsScreen({ onBack }: { onBack?: () => void }) {
  const { isDark } = useAppTheme();
  const [tab, setTab] = useState('history');
  const [requests, setRequests] = useState<HRRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedType, setSelectedType] = useState(REQUEST_TYPES[0]);
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');

  const loadRequests = async () => {
    setLoading(true);
    try {
      const code = getEmployeeCode();
      const res = await apiClient.get(`/operations/tickets?employeeCode=${encodeURIComponent(code)}`);
      const rows = Array.isArray(res.data?.data) ? res.data.data : [];
      setRequests(
        rows
          .filter((t: any) => String(t.category || '').toLowerCase().includes('hr') || String(t.subject || '').startsWith('['))
          .map((t: any) => ({
            id: t.ticket_code || `HR-${t.id}`,
            type: t.category || 'HR Support',
            subject: t.subject || t.title || 'HR Request',
            date: t.created_at ? String(t.created_at).slice(0, 10) : '—',
            status: t.status || 'Open',
          }))
      );
    } catch {
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleSubmit = async () => {
    if (!subject.trim()) return;
    setSubmitting(true);
    try {
      await apiClient.post('/operations/tickets', {
        employeeCode: getEmployeeCode(),
        subject: `[${selectedType}] ${subject.trim()}`,
        category: 'HR Support',
        priority: 'Medium',
        description: details.trim(),
      });
      setSubject('');
      setDetails('');
      setTab('history');
      await loadRequests();
    } catch {
      // keep form state for retry
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenShell
      title="HR Requests"
      subtitle="Certificates, verifications & profile change requests"
      onBack={onBack}
    >
      <Card style={{ ...styles.heroCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
        <View style={styles.heroTop}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroEyebrow, isDark && { color: '#93C5FD' }]}>HR SERVICE DESK</Text>
            <Text style={[styles.heroTitle, isDark && { color: '#F8FAFC' }]}>Your requests</Text>
            <Text style={[styles.heroSub, isDark && { color: '#94A3B8' }]}>
              Track certificates, verifications and profile changes.
            </Text>
          </View>
          <View style={[styles.heroIcon, isDark && { backgroundColor: '#172554' }]}>
            <Ionicons name="people-outline" size={24} color={isDark ? '#93C5FD' : colors.primary} />
          </View>
        </View>
        <View style={styles.heroBadgeRow}>
          <View style={[styles.heroBadge, isDark && { backgroundColor: '#172554', borderColor: '#1D4ED8' }]}>
            <Ionicons name="receipt-outline" size={13} color={isDark ? '#93C5FD' : colors.primary} />
            <Text style={[styles.heroBadgeText, isDark && { color: '#93C5FD' }]}>{requests.length} Total</Text>
          </View>
        </View>
      </Card>

      <SegmentedButtons
        value={tab}
        onValueChange={setTab}
        density="small"
        style={styles.tabs}
        buttons={[
          { value: 'history', label: 'My Requests' },
          { value: 'new', label: 'Raise Request' },
        ]}
      />

      {tab === 'new' ? (
        <Card style={{ ...styles.card, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
          <View style={styles.sectionHead}>
            <View style={[styles.sectionIcon, isDark && { backgroundColor: '#172554' }]}>
              <Ionicons name="grid-outline" size={18} color={isDark ? '#93C5FD' : colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.sectionTitle, isDark && { color: '#F1F5F9' }]}>Request Category</Text>
              <Text style={[styles.sectionSub, isDark && { color: '#94A3B8' }]}>Pick the type of request you need.</Text>
            </View>
          </View>

          <View style={styles.chipWrap}>
            {REQUEST_TYPES.map((t) => (
              <Chip
                key={t}
                selected={selectedType === t}
                onPress={() => setSelectedType(t)}
                style={[
                  styles.chip,
                  isDark && { backgroundColor: '#111C30', borderColor: '#24324A', borderWidth: 1 },
                  selectedType === t && styles.chipActive,
                  selectedType === t && isDark && { backgroundColor: '#172554', borderColor: '#1D4ED8', borderWidth: 1 },
                ]}
                textStyle={[
                  styles.chipText,
                  isDark && { color: '#94A3B8' },
                  selectedType === t && styles.chipTextActive,
                  selectedType === t && isDark && { color: '#93C5FD' },
                ]}
              >
                {t}
              </Chip>
            ))}
          </View>

          <View style={styles.field}>
            <View style={styles.fieldLabelRow}>
              <Ionicons name="text-outline" size={14} color={isDark ? '#93C5FD' : colors.primary} />
              <Text style={[styles.fieldLabel, isDark && { color: '#CBD5E1' }]}>Subject</Text>
            </View>
            <TextInput
              mode="outlined"
              label="Subject"
              value={subject}
              onChangeText={setSubject}
              placeholder="e.g., Need salary certificate for home loan"
              outlineColor={isDark ? '#334155' : '#CBD5E1'}
              activeOutlineColor={colors.primary}
              textColor={isDark ? '#F8FAFC' : colors.text}
              placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
              style={[styles.input, isDark && { backgroundColor: '#111C30' }]}
            />
          </View>

          <View style={styles.field}>
            <View style={styles.fieldLabelRow}>
              <Ionicons name="document-text-outline" size={14} color={isDark ? '#93C5FD' : colors.primary} />
              <Text style={[styles.fieldLabel, isDark && { color: '#CBD5E1' }]}>Additional Details</Text>
            </View>
            <TextInput
              mode="outlined"
              label="Additional Details"
              value={details}
              onChangeText={setDetails}
              multiline
              numberOfLines={3}
              placeholder="Mention any specific format or deadline..."
              outlineColor={isDark ? '#334155' : '#CBD5E1'}
              activeOutlineColor={colors.primary}
              textColor={isDark ? '#F8FAFC' : colors.text}
              placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
              style={[styles.input, isDark && { backgroundColor: '#111C30' }]}
            />
          </View>

          <Button
            mode="contained"
            onPress={handleSubmit}
            loading={submitting}
            disabled={submitting || !subject.trim()}
            style={styles.btn}
            contentStyle={styles.btnContent}
            labelStyle={styles.btnLabel}
            icon="send-outline"
          >
            Submit HR Request
          </Button>
        </Card>
      ) : loading ? (
        <View style={{ paddingVertical: 40, alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <>
          <View style={styles.listHeader}>
            <Text style={[styles.listTitle, isDark && { color: '#F1F5F9' }]}>My Requests</Text>
            <Text style={[styles.listCount, isDark && { color: '#94A3B8' }]}>{requests.length} entries</Text>
          </View>

          {requests.length === 0 ? (
            <Card style={{ ...styles.card, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
              <Text style={styles.mutedText}>No HR requests submitted yet.</Text>
            </Card>
          ) : null}

          {requests.map((r) => {
            const tone = getStatusTone(r.status, isDark);
            return (
              <Card
                key={r.id}
                style={{ ...styles.card, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}
              >
                <View style={styles.row}>
                  <View style={[styles.codePill, isDark && { backgroundColor: '#172554' }]}>
                    <Ionicons name="receipt-outline" size={12} color={isDark ? '#93C5FD' : colors.primary} />
                    <Text style={[styles.code, isDark && { color: '#93C5FD' }]} numberOfLines={1}>
                      {r.id} • {r.date}
                    </Text>
                  </View>
                  <View style={[styles.statusChip, { backgroundColor: tone.bg, borderColor: tone.border }]}>
                    <Text style={[styles.statusText, { color: tone.fg }]} numberOfLines={1}>
                      {r.status}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.title, isDark && { color: '#F1F5F9' }]} numberOfLines={2}>
                  {r.subject}
                </Text>
                <View style={styles.metaRow}>
                  <Ionicons name="pricetag-outline" size={12} color={isDark ? '#94A3B8' : colors.textMuted} />
                  <Text style={[styles.meta, isDark && { color: '#94A3B8' }]} numberOfLines={1}>
                    Category: {r.type}
                  </Text>
                </View>
              </Card>
            );
          })}
        </>
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  heroCard: { padding: 18, borderRadius: 22, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 14, gap: 14 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  heroEyebrow: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  heroTitle: { color: colors.navy, fontSize: 22, fontWeight: '900', marginTop: 6, letterSpacing: -0.4 },
  heroSub: { color: colors.textSecondary, fontSize: 12, marginTop: 6, lineHeight: 18, fontWeight: '500' },
  heroIcon: { width: 46, height: 46, borderRadius: 15, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  heroBadgeRow: { flexDirection: 'row' },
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
  },
  heroBadgeText: { color: colors.primary, fontSize: 11, fontWeight: '800' },

  tabs: { marginBottom: 14 },
  card: { gap: 12, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 10 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  sectionIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { fontWeight: '900', color: colors.navy, fontSize: 15 },
  sectionSub: { color: colors.textSecondary, fontSize: 12, marginTop: 4, lineHeight: 18 },

  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: colors.surfaceAlt },
  chipActive: { backgroundColor: colors.primaryLight },
  chipText: { fontSize: 12, color: colors.textSecondary },
  chipTextActive: { color: colors.primary, fontWeight: '700' },

  field: { gap: 8 },
  fieldLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  fieldLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '800' },
  input: { backgroundColor: colors.surface },

  btn: { borderRadius: 14, marginTop: 2 },
  btnContent: { height: 48 },
  btnLabel: { fontSize: 14, fontWeight: '800' },

  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  listTitle: { color: colors.navy, fontSize: 16, fontWeight: '900' },
  listCount: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },

  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  codePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
    maxWidth: '60%',
  },
  code: { color: colors.primary, fontWeight: '800', fontSize: 11 },
  statusChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: 1, maxWidth: '45%' },
  statusText: { fontSize: 11, fontWeight: '800' },
  title: { fontWeight: '900', color: colors.text, fontSize: 15, lineHeight: 21 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  meta: { color: colors.textSecondary, fontSize: 12, fontWeight: '600', flex: 1 },

  mutedText: { color: colors.textMuted, textAlign: 'center', fontSize: 13, lineHeight: 19 },
});
