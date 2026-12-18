import React, { useEffect, useMemo, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Chip, Searchbar, SegmentedButtons, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useDarkOverrides } from '../../theme/darkStyles';
import { apiClient } from '../../config/api';

interface DocRow {
  id: string;
  person_id?: string;
  person_name?: string;
  category?: string;
  doc_type?: string;
  doc_name: string;
  doc_number?: string;
  issue_date?: string;
  status?: string;
}

export default function DocumentsScreen({ onBack }: { onBack?: () => void }) {
  const dk = useDarkOverrides();
  const [docs, setDocs] = useState<DocRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    const empCode = (globalThis as any).__emsEmployeeCode;
    apiClient
      .get('/documents')
      .then((r) => {
        const data = r.data;
        if (!active) return;
        const rows: DocRow[] = Array.isArray(data?.documents) ? data.documents : [];
        const mine = empCode
          ? rows.filter((d) => !d.person_id || d.person_id === empCode)
          : rows;
        setDocs(mine);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return docs.filter((d) => {
      const cat = (d.category || d.doc_type || 'General').toLowerCase();
      const matchTab =
        tab === 'All' ||
        (tab === 'HR' && (cat.includes('hr') || cat.includes('employ') || cat.includes('offer') || cat.includes('nda'))) ||
        (tab === 'ID' && (cat.includes('id') || cat.includes('identity') || cat.includes('kyc'))) ||
        (tab === 'Tax' && (cat.includes('tax') || cat.includes('form') || cat.includes('salary')));
      const matchSearch =
        !q ||
        (d.doc_name || '').toLowerCase().includes(q) ||
        (d.doc_type || '').toLowerCase().includes(q) ||
        (d.doc_number || '').toLowerCase().includes(q);
      return matchTab && matchSearch;
    });
  }, [docs, tab, search]);

  return (
    <ScreenShell title="My Documents" subtitle="Letters, NDA, identity & tax docs" onBack={onBack}>
      <View style={[styles.heroPanel, dk.soft && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
        <View style={styles.heroTop}>
          <View style={[styles.heroIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
            <Ionicons name="folder-open-outline" size={21} color={dk.primary ? '#93C5FD' : colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroEyebrow, dk.primary]}>DOCUMENT CENTER</Text>
            <Text style={[styles.heroTitle, dk.text]}>Your documents</Text>
            <Text style={[styles.heroSub, dk.muted]}>Letters, identity, tax and HR files in one place.</Text>
          </View>
        </View>
        <View style={styles.summaryRow}>
          <View style={[styles.summaryTile, dk.soft && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.summaryVal, dk.text]}>{docs.length}</Text>
            <Text style={[styles.summaryLabel, dk.muted]}>Total</Text>
          </View>
          <View style={[styles.summaryTile, dk.soft && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.summaryVal, { color: dk.success ? '#6EE7B7' : colors.success }]}>
              {docs.filter((d) => ['verified', 'active'].includes((d.status || '').toLowerCase())).length}
            </Text>
            <Text style={[styles.summaryLabel, dk.muted]}>Verified</Text>
          </View>
          <View style={[styles.summaryTile, dk.soft && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.summaryVal, dk.primary]}>{filtered.length}</Text>
            <Text style={[styles.summaryLabel, dk.muted]}>Showing</Text>
          </View>
        </View>
      </View>

      <Searchbar
        placeholder="Search documents..."
        value={search}
        onChangeText={setSearch}
        style={[styles.search, dk.input]}
        inputStyle={[styles.searchInput, dk.text]}
      />

      <SegmentedButtons
        value={tab}
        onValueChange={setTab}
        buttons={[
          { value: 'All', label: 'All' },
          { value: 'HR', label: 'HR' },
          { value: 'ID', label: 'ID' },
          { value: 'Tax', label: 'Tax' },
        ]}
      />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      ) : filtered.length === 0 ? (
        <Card style={styles.emptyCard}>
          <View style={[styles.emptyIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
            <Ionicons name="document-text-outline" size={24} color={dk.primary ? '#93C5FD' : colors.primary} />
          </View>
          <Text variant="titleSmall" style={[styles.title, dk.text]}>
            No documents found
          </Text>
          <Text variant="bodySmall" style={[styles.meta, dk.muted]}>
            Documents uploaded by HR will appear here.
          </Text>
        </Card>
      ) : (
        filtered.map((d) => {
          const status = d.status || 'Verified';
          const isOk = status.toLowerCase() === 'verified' || status.toLowerCase() === 'active';
          return (
            <Card key={d.id} style={styles.card}>
              <View style={styles.row}>
                <View style={styles.docLead}>
                  <View style={[styles.docIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
                    <Ionicons name="document-text-outline" size={18} color={dk.primary ? '#93C5FD' : colors.primary} />
                  </View>
                  <Chip compact style={[styles.catChip, dk.soft]} textStyle={[styles.catText, dk.primary]}>
                    {d.category || d.doc_type || 'Document'}
                  </Chip>
                </View>
                <Chip
                  compact
                  style={{
                    backgroundColor: dk.soft
                      ? isOk ? '#064E3B' : '#451A03'
                      : isOk ? colors.successLight : colors.warningLight,
                    borderRadius: 999,
                  }}
                  textStyle={{
                    fontSize: 11,
                    fontWeight: '700',
                    color: dk.soft
                      ? isOk ? '#6EE7B7' : '#FCD34D'
                      : isOk ? colors.success : colors.warning,
                  }}
                >
                  {status}
                </Chip>
              </View>
              <Text variant="titleSmall" style={[styles.title, dk.text]}>
                {d.doc_name}
              </Text>
              {d.doc_number || d.issue_date ? (
                <View style={styles.metaRow}>
                  {d.doc_number ? (
                    <View style={styles.metaItem}>
                      <Ionicons name="pricetag-outline" size={13} color={dk.primary ? '#93C5FD' : colors.textMuted} />
                      <Text variant="bodySmall" style={[styles.meta, dk.muted]}>No: {d.doc_number}</Text>
                    </View>
                  ) : null}
                  {d.issue_date ? (
                    <View style={styles.metaItem}>
                      <Ionicons name="calendar-outline" size={13} color={dk.primary ? '#93C5FD' : colors.textMuted} />
                      <Text variant="bodySmall" style={[styles.meta, dk.muted]}>Issued: {d.issue_date}</Text>
                    </View>
                  ) : null}
                </View>
              ) : null}
            </Card>
          );
        })
      )}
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
  },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroEyebrow: { color: colors.primary, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  heroTitle: { color: colors.navy, fontSize: 17, fontWeight: '900', marginTop: 3, letterSpacing: -0.2 },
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
  center: { paddingVertical: 24, alignItems: 'center' },

  emptyCard: { alignItems: 'center', paddingVertical: 26, gap: 6, borderRadius: 18 },
  emptyIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },

  card: { gap: 10, borderRadius: 18, padding: 14 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  docLead: { flexDirection: 'row', alignItems: 'center', gap: 9, flex: 1 },
  docIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catChip: { backgroundColor: colors.primaryLight, borderRadius: 999 },
  catText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  title: { fontWeight: '800', color: colors.navy },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  meta: { color: colors.textSecondary, fontWeight: '600' },
});
