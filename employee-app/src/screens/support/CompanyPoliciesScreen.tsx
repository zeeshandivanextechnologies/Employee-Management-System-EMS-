import React, { useEffect, useMemo, useState } from 'react';
import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Chip, Dialog, Portal, Searchbar, SegmentedButtons, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useDarkOverrides } from '../../theme/darkStyles';
import { apiClient, getEmployeeCode } from '../../config/api';

interface PolicyItem {
  id: string;
  title: string;
  tag: string;
  updated: string;
  summary: string;
}

export default function CompanyPoliciesScreen({ onBack }: { onBack?: () => void }) {
  const empCode = getEmployeeCode();
  const dk = useDarkOverrides();
  const [policies, setPolicies] = useState<PolicyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [acknowledged, setAcknowledged] = useState<string[]>([]);
  const [selectedPolicy, setSelectedPolicy] = useState<PolicyItem | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiClient.get('/leaves/policies').then((r) => r.data).catch(() => ({})),
      apiClient
        .get(`/account/employee-profile?employeeCode=${encodeURIComponent(empCode)}`)
        .then((r) => r.data)
        .catch(() => ({})),
    ])
      .then(([json, profJson]) => {
        if (!active) return;
        const list = Array.isArray(json?.data)
          ? json.data
          : Array.isArray(json?.policies)
            ? json.policies
            : Array.isArray(json)
              ? json
              : [];
        const mapped: PolicyItem[] = list.map((p: any, i: number) => ({
          id: String(p.id || `POL-${i + 1}`),
          title: p.title || p.name || p.policyName || `Policy ${i + 1}`,
          tag: p.tag || p.category || 'HR',
          updated: p.updated || p.updatedAt || '',
          summary: p.summary || p.description || '',
        }));
        setPolicies(mapped);

        const savedAck = profJson?.user?.profileData?.settings?.acknowledgedPolicies;
        if (Array.isArray(savedAck)) {
          setAcknowledged(savedAck);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [empCode]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return policies.filter((p) => {
      const matchTag = filter === 'All' || p.tag === filter;
      const matchQuery =
        !q || p.title.toLowerCase().includes(q) || p.summary.toLowerCase().includes(q);
      return matchTag && matchQuery;
    });
  }, [policies, filter, search]);

  const toggleAck = (id: string) => {
    if (!acknowledged.includes(id)) {
      const next = [...acknowledged, id];
      setAcknowledged(next);
      apiClient
        .patch('/account/employee-settings', {
          employeeCode: empCode,
          settings: { acknowledgedPolicies: next },
        })
        .catch(() => {});
    }
  };

  const ackCount = policies.filter((p) => acknowledged.includes(p.id)).length;

  return (
    <ScreenShell title="Company Policies" subtitle="Handbook, code of conduct & IT rules" onBack={onBack}>
      <View style={[styles.heroPanel, dk.soft && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
        <View style={styles.heroTop}>
          <View style={[styles.heroIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
            <Ionicons name="book-outline" size={22} color={dk.primary ? '#93C5FD' : colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroEyebrow, dk.primary]}>POLICY CENTER</Text>
            <Text style={[styles.heroTitle, dk.text]}>Company policies</Text>
            <Text style={[styles.heroSub, dk.muted]}>Read important policies and mark them as acknowledged.</Text>
          </View>
        </View>
        <View style={styles.summaryRow}>
          <View style={[styles.summaryTile, dk.soft && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.summaryVal, dk.text]}>{policies.length}</Text>
            <Text style={[styles.summaryLabel, dk.muted]}>Total</Text>
          </View>
          <View style={[styles.summaryTile, dk.soft && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.summaryVal, { color: dk.success ? '#6EE7B7' : colors.success }]}>{ackCount}</Text>
            <Text style={[styles.summaryLabel, dk.muted]}>Acknowledged</Text>
          </View>
          <View style={[styles.summaryTile, dk.soft && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.summaryVal, { color: dk.warning ? '#FCD34D' : colors.warning }]}>{Math.max(policies.length - ackCount, 0)}</Text>
            <Text style={[styles.summaryLabel, dk.muted]}>Pending</Text>
          </View>
        </View>
      </View>

      <Searchbar
        placeholder="Search policies..."
        value={search}
        onChangeText={setSearch}
        style={[styles.search, dk.input]}
        inputStyle={[styles.searchInput, dk.text]}
      />

      <SegmentedButtons
        value={filter}
        onValueChange={setFilter}
        buttons={[
          { value: 'All', label: 'All' },
          { value: 'HR', label: 'HR' },
          { value: 'IT', label: 'IT' },
          { value: 'Compliance', label: 'Compliance' },
        ]}
      />

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="small" color={dk.primary ? '#93C5FD' : colors.primary} />
          <Text style={[styles.mutedText, dk.muted]}>Loading policies...</Text>
        </View>
      ) : filtered.length === 0 ? (
        <Card style={styles.emptyCard}>
          <View style={[styles.emptyIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
            <Ionicons name="book-outline" size={24} color={dk.primary ? '#93C5FD' : colors.primary} />
          </View>
          <Text style={[styles.emptyTitle, dk.text]}>No policies found</Text>
          <Text style={[styles.mutedText, dk.muted]}>Try a different filter or search term.</Text>
        </Card>
      ) : (
        filtered.map((p) => {
          const isAck = acknowledged.includes(p.id);
          return (
            <Card key={p.id} style={styles.card}>
              <View style={styles.row}>
                <View style={styles.cardLead}>
                  <View style={[styles.policyIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
                    <Ionicons
                      name={(p.tag === 'IT' ? 'laptop-outline' : p.tag === 'Compliance' ? 'shield-checkmark-outline' : 'document-text-outline') as any}
                      size={18}
                      color={dk.primary ? '#93C5FD' : colors.primary}
                    />
                  </View>
                  <Chip compact style={[styles.chip, dk.soft]} textStyle={[styles.chipText, dk.primary]}>
                    {p.tag}
                  </Chip>
                </View>
                {p.updated ? (
                  <View style={styles.dateRow}>
                    <Ionicons name="time-outline" size={12} color={dk.muted ? '#94A3B8' : colors.textMuted} />
                    <Text variant="labelSmall" style={[styles.date, dk.muted]}>
                      {p.updated}
                    </Text>
                  </View>
                ) : null}
              </View>
              <TouchableOpacity activeOpacity={0.8} onPress={() => setSelectedPolicy(p)}>
                <Text variant="titleMedium" style={[styles.title, dk.text]}>
                  {p.title}
                </Text>
              </TouchableOpacity>
              <Text variant="bodySmall" style={[styles.summary, dk.muted]} numberOfLines={3}>
                {p.summary}
              </Text>
              <View style={styles.cardFoot}>
                <View style={[styles.statusPill, isAck ? (dk.soft ? { backgroundColor: '#052E2B' } : styles.statusPillAck) : (dk.soft ? { backgroundColor: '#3A2505' } : styles.statusPillPending)]}>
                  <Ionicons
                    name={isAck ? 'checkmark-circle' : 'ellipse-outline'}
                    size={13}
                    color={isAck ? (dk.success ? '#6EE7B7' : colors.success) : (dk.warning ? '#FCD34D' : colors.warning)}
                  />
                  <Text style={[styles.statusPillText, { color: isAck ? (dk.success ? '#6EE7B7' : colors.success) : (dk.warning ? '#FCD34D' : colors.warning) }]}>
                    {isAck ? 'Acknowledged' : 'Pending'}
                  </Text>
                </View>
                <Button
                  mode={isAck ? 'outlined' : 'contained'}
                  compact
                  disabled={isAck}
                  onPress={() => toggleAck(p.id)}
                  style={styles.btn}
                  icon={isAck ? 'check' : 'book-open-outline'}
                >
                  {isAck ? 'Acknowledged ✓' : 'Mark as Read'}
                </Button>
              </View>
            </Card>
          );
        })
      )}
      <Portal>
        <Dialog
          visible={Boolean(selectedPolicy)}
          onDismiss={() => setSelectedPolicy(null)}
          style={{ borderRadius: radius.lg, backgroundColor: dk.soft ? '#0F172A' : '#FFFFFF' }}
        >
          <Dialog.Title style={[{ fontWeight: '700', color: colors.text }, dk.text]}>
            <View style={styles.dialogTitleRow}>
              <View style={[styles.dialogIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
                <Ionicons name="document-text-outline" size={18} color={dk.primary ? '#93C5FD' : colors.primary} />
              </View>
              <Text style={[styles.dialogTitleText, dk.text]}>{selectedPolicy?.title}</Text>
            </View>
          </Dialog.Title>
          <Dialog.Content style={{ gap: 10 }}>
            <View style={styles.dialogMetaRow}>
              {selectedPolicy?.tag ? (
                <Chip compact style={{ alignSelf: 'flex-start', backgroundColor: dk.soft ? '#1E293B' : '#EFF6FF' }} textStyle={[styles.chipText, dk.primary]}>
                  {selectedPolicy.tag}
                </Chip>
              ) : null}
              {selectedPolicy?.updated ? (
                <View style={styles.dateRow}>
                  <Ionicons name="time-outline" size={13} color={dk.muted ? '#94A3B8' : colors.textMuted} />
                  <Text variant="labelSmall" style={[{ color: colors.textMuted }, dk.muted]}>
                    {selectedPolicy.updated}
                  </Text>
                </View>
              ) : null}
            </View>
            <Text variant="bodyMedium" style={[{ color: colors.text, lineHeight: 22 }, dk.text]}>
              {selectedPolicy?.summary || 'No detailed summary available.'}
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setSelectedPolicy(null)}>Close</Button>
            {selectedPolicy && !acknowledged.includes(selectedPolicy.id) ? (
              <Button
                mode="contained"
                onPress={() => {
                  toggleAck(selectedPolicy.id);
                  setSelectedPolicy(null);
                }}
              >
                Acknowledge
              </Button>
            ) : null}
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  heroPanel: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 22,
    padding: 16,
    gap: 14,
    marginBottom: 12,
  },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroEyebrow: { color: colors.primary, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  heroTitle: { color: colors.navy, fontSize: 18, fontWeight: '900', marginTop: 3, letterSpacing: -0.2 },
  heroSub: { color: colors.textSecondary, fontSize: 12, marginTop: 4, lineHeight: 17 },
  summaryRow: { flexDirection: 'row', gap: 9 },
  summaryTile: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingVertical: 10,
    gap: 2,
  },
  summaryVal: { color: colors.navy, fontSize: 16, fontWeight: '900' },
  summaryLabel: { color: colors.textMuted, fontSize: 10, fontWeight: '700' },

  search: { backgroundColor: colors.surface, borderRadius: radius.md, elevation: 1, borderWidth: 1, borderColor: colors.border },
  searchInput: { fontSize: 14 },
  centerBox: { paddingVertical: 28, alignItems: 'center', gap: 10 },
  mutedText: { color: colors.textMuted, textAlign: 'center' },
  emptyCard: { alignItems: 'center', paddingVertical: 28, gap: 8, borderRadius: 18 },
  emptyIcon: { width: 46, height: 46, borderRadius: 14, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  emptyTitle: { color: colors.text, fontWeight: '800' },

  card: { gap: 10, borderRadius: 18, padding: 14 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  cardLead: { flexDirection: 'row', alignItems: 'center', gap: 9, flex: 1 },
  policyIcon: { width: 34, height: 34, borderRadius: 10, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  chip: { backgroundColor: colors.primaryLight, borderRadius: 999 },
  chipText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  date: { color: colors.textMuted, fontWeight: '600' },
  title: { fontWeight: '800', color: colors.navy },
  summary: { color: colors.textSecondary, lineHeight: 18 },
  cardFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 2, flexWrap: 'wrap' },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
  statusPillAck: { backgroundColor: colors.successLight },
  statusPillPending: { backgroundColor: colors.warningLight },
  statusPillText: { fontSize: 11, fontWeight: '800' },
  btn: { borderRadius: radius.md },

  dialogTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dialogIcon: { width: 34, height: 34, borderRadius: 10, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  dialogTitleText: { color: colors.text, fontSize: 18, fontWeight: '800', flex: 1 },
  dialogMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
});
