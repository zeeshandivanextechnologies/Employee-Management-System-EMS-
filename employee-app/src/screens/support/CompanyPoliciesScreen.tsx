import React, { useEffect, useMemo, useState } from 'react';
import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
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

  return (
    <ScreenShell title="Company Policies" subtitle="Handbook, code of conduct & IT rules" onBack={onBack}>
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

      {filtered.map((p) => {
        const isAck = acknowledged.includes(p.id);
        return (
          <Card key={p.id} style={styles.card}>
            <View style={styles.row}>
              <Chip compact style={[styles.chip, dk.soft]} textStyle={[styles.chipText, dk.primary]}>
                {p.tag}
              </Chip>
              <Text variant="labelSmall" style={[styles.date, dk.muted]}>
                {p.updated}
              </Text>
            </View>
            <TouchableOpacity activeOpacity={0.8} onPress={() => setSelectedPolicy(p)}>
              <Text variant="titleMedium" style={[styles.title, dk.text]}>
                {p.title}
              </Text>
            </TouchableOpacity>
            <Text variant="bodySmall" style={[styles.summary, dk.muted]}>
              {p.summary}
            </Text>
            <Button
              mode={isAck ? 'outlined' : 'contained'}
              compact
              disabled={isAck}
              onPress={() => toggleAck(p.id)}
              style={styles.btn}
            >
              {isAck ? 'Acknowledged ✓' : 'Mark as Read'}
            </Button>
          </Card>
        );
      })}
      <Portal>
        <Dialog
          visible={Boolean(selectedPolicy)}
          onDismiss={() => setSelectedPolicy(null)}
          style={{ borderRadius: radius.lg, backgroundColor: dk.soft ? '#0F172A' : '#FFFFFF' }}
        >
          <Dialog.Title style={[{ fontWeight: '700', color: colors.text }, dk.text]}>
            {selectedPolicy?.title}
          </Dialog.Title>
          <Dialog.Content style={{ gap: 8 }}>
            {selectedPolicy?.tag ? (
              <Chip compact style={{ alignSelf: 'flex-start', backgroundColor: dk.soft ? '#1E293B' : '#EFF6FF' }} textStyle={dk.primary}>
                {selectedPolicy.tag}
              </Chip>
            ) : null}
            <Text variant="bodyMedium" style={[{ color: colors.text, lineHeight: 20 }, dk.text]}>
              {selectedPolicy?.summary || 'No detailed summary available.'}
            </Text>
            {selectedPolicy?.updated ? (
              <Text variant="labelSmall" style={[{ color: colors.textMuted }, dk.muted]}>
                {selectedPolicy.updated}
              </Text>
            ) : null}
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
  search: { backgroundColor: colors.surface, borderRadius: radius.md, elevation: 1 },
  searchInput: { fontSize: 14 },
  card: { gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chip: { backgroundColor: colors.primaryLight },
  chipText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  date: { color: colors.textMuted, fontWeight: '600' },
  title: { fontWeight: '800', color: colors.navy },
  summary: { color: colors.textSecondary, lineHeight: 18 },
  btn: { borderRadius: radius.md, marginTop: 4 },
});
