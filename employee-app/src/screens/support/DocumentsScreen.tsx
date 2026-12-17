import React, { useEffect, useMemo, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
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
                <Chip compact style={[styles.catChip, dk.soft]} textStyle={[styles.catText, dk.primary]}>
                  {d.category || d.doc_type || 'Document'}
                </Chip>
                <Chip
                  compact
                  style={{
                    backgroundColor: dk.soft
                      ? isOk ? '#064E3B' : '#451A03'
                      : isOk ? colors.successLight : colors.warningLight,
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
                <Text variant="bodySmall" style={[styles.meta, dk.muted]}>
                  {d.doc_number ? `No: ${d.doc_number}` : ''}
                  {d.doc_number && d.issue_date ? ' • ' : ''}
                  {d.issue_date ? `Issued: ${d.issue_date}` : ''}
                </Text>
              ) : null}
            </Card>
          );
        })
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  search: { backgroundColor: colors.surface, borderRadius: radius.md, elevation: 1 },
  searchInput: { fontSize: 14 },
  center: { paddingVertical: 24, alignItems: 'center' },
  emptyCard: { alignItems: 'center', paddingVertical: 22, gap: 4 },
  card: { gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  catChip: { backgroundColor: colors.primaryLight },
  catText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  title: { fontWeight: '800', color: colors.navy },
  meta: { color: colors.textSecondary, fontWeight: '600' },
});
