import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Chip, Searchbar, SegmentedButtons, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';

const POLICIES = [
  {
    id: 'POL-01',
    title: 'Employee Handbook 2026',
    tag: 'HR',
    updated: 'Updated Nov 2026',
    summary: 'Covers onboarding, working hours, dress code, and workplace guidelines.',
  },
  {
    id: 'POL-02',
    title: 'Code of Conduct & Ethics',
    tag: 'Compliance',
    updated: 'Updated Oct 2026',
    summary: 'Standards for professional integrity, anti-harassment, and conflict of interest.',
  },
  {
    id: 'POL-03',
    title: 'Work From Home & Hybrid Policy',
    tag: 'HR',
    updated: 'Updated Dec 2026',
    summary: 'Core collaboration hours (11 AM - 4 PM) and remote work eligibility.',
  },
  {
    id: 'POL-04',
    title: 'IT Security, VPN & Data Privacy',
    tag: 'IT',
    updated: 'Updated Nov 2026',
    summary: 'Mandatory 2FA, VPN usage on public networks, and NDA data protection.',
  },
  {
    id: 'POL-05',
    title: 'Leave & Compensatory Off Policy',
    tag: 'HR',
    updated: 'Updated Sep 2026',
    summary: 'Annual CL/SL/EL quotas, carry-forward rules, and comp-off approval.',
  },
];

export default function CompanyPoliciesScreen({ onBack }: { onBack?: () => void }) {
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [acknowledged, setAcknowledged] = useState<string[]>(['POL-01']);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return POLICIES.filter((p) => {
      const matchTag = filter === 'All' || p.tag === filter;
      const matchQuery =
        !q || p.title.toLowerCase().includes(q) || p.summary.toLowerCase().includes(q);
      return matchTag && matchQuery;
    });
  }, [filter, search]);

  const toggleAck = (id: string) => {
    if (!acknowledged.includes(id)) {
      setAcknowledged((prev) => [...prev, id]);
    }
  };

  return (
    <ScreenShell title="Company Policies" subtitle="Handbook, code of conduct & IT rules" onBack={onBack}>
      <Searchbar
        placeholder="Search policies..."
        value={search}
        onChangeText={setSearch}
        style={styles.search}
        inputStyle={styles.searchInput}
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
              <Chip compact style={styles.chip} textStyle={styles.chipText}>
                {p.tag}
              </Chip>
              <Text variant="labelSmall" style={styles.date}>
                {p.updated}
              </Text>
            </View>
            <Text variant="titleMedium" style={styles.title}>
              {p.title}
            </Text>
            <Text variant="bodySmall" style={styles.summary}>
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
