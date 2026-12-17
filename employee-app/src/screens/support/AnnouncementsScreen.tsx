import React, { useEffect, useMemo, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Chip, Searchbar, SegmentedButtons, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useDarkOverrides } from '../../theme/darkStyles';
import { apiClient } from '../../config/api';

interface Announcement {
  id: string | number;
  title: string;
  category: string;
  priority?: string;
  department?: string;
  publishDate: string;
  isPinned?: boolean;
  body: string;
}

const FALLBACK_NOTICES: Announcement[] = [
  {
    id: 1,
    title: 'Q4 All-Hands & Product Roadmap',
    category: 'Company',
    priority: 'High',
    department: 'All',
    publishDate: '05 Dec 2026',
    body: 'Join the leadership townhall this Friday at 4:00 PM IST.',
    isPinned: true,
  },
  {
    id: 2,
    title: 'Updated Hybrid Work & WFH Policy',
    category: 'HR',
    priority: 'Normal',
    department: 'All',
    publishDate: '01 Dec 2026',
    body: 'Core collaboration hours are 11:00 AM to 4:00 PM IST.',
    isPinned: false,
  },
  {
    id: 3,
    title: 'VPN & SSO Security Upgrade',
    category: 'IT',
    priority: 'High',
    department: 'Engineering',
    publishDate: '28 Nov 2026',
    body: 'Please enable 2FA on your corporate account before 15 Dec.',
    isPinned: false,
  },
];

export default function AnnouncementsScreen({ onBack }: { onBack?: () => void }) {
  const dk = useDarkOverrides();
  const [notices, setNotices] = useState<Announcement[]>(FALLBACK_NOTICES);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    apiClient
      .get('/announcements')
      .then((r) => {
        const data = r.data;
        if (!active) return;
        if (data?.success && Array.isArray(data.data) && data.data.length > 0) {
          setNotices(
            data.data.map((item: any) => ({
              id: item.id,
              title: item.title,
              category: item.category || 'Company',
              priority: item.priority || 'Normal',
              department: item.department || 'All',
              publishDate: item.publishDate || '',
              isPinned: Boolean(item.isPinned),
              body: item.details?.message || item.details?.summary || 'Company announcement',
            }))
          );
        }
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
    return notices.filter((n) => {
      const matchCat = filter === 'All' || n.category === filter;
      const matchSearch =
        !q ||
        n.title.toLowerCase().includes(q) ||
        n.body.toLowerCase().includes(q) ||
        (n.department || '').toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [notices, filter, search]);

  return (
    <ScreenShell title="Announcements" subtitle="Company-wide notices & updates" onBack={onBack}>
      <Searchbar
        placeholder="Search announcements..."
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
          { value: 'Company', label: 'Company' },
          { value: 'HR', label: 'HR' },
          { value: 'IT', label: 'IT' },
        ]}
      />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      ) : filtered.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text variant="titleSmall" style={[styles.title, dk.text]}>
            No announcements found
          </Text>
        </Card>
      ) : (
        filtered.map((n) => (
          <Card key={n.id} style={styles.card}>
            <View style={styles.row}>
              <View style={styles.chips}>
                <Chip compact style={[styles.chip, dk.soft]} textStyle={[styles.chipText, dk.primary]}>
                  {n.category}
                </Chip>
                {n.priority === 'High' ? (
                  <Chip compact style={[styles.highChip, dk.soft]} textStyle={[styles.highText, dk.danger]}>
                    High Priority
                  </Chip>
                ) : null}
              </View>
              <Text variant="labelSmall" style={[styles.date, dk.muted]}>
                {n.isPinned ? '📌 Pinned • ' : ''}
                {n.publishDate}
              </Text>
            </View>
            <Text variant="titleMedium" style={[styles.title, dk.text]}>
              {n.title}
            </Text>
            <Text variant="bodySmall" style={[styles.body, dk.muted]}>
              {n.body}
            </Text>
          </Card>
        ))
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  search: { backgroundColor: colors.surface, borderRadius: radius.md, elevation: 1 },
  searchInput: { fontSize: 14 },
  center: { paddingVertical: 20, alignItems: 'center' },
  emptyCard: { alignItems: 'center', paddingVertical: 20 },
  card: { gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  chips: { flexDirection: 'row', gap: 6 },
  chip: { backgroundColor: colors.primaryLight },
  chipText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  highChip: { backgroundColor: colors.dangerLight },
  highText: { fontSize: 11, fontWeight: '700', color: colors.danger },
  date: { color: colors.textMuted, fontWeight: '600' },
  title: { fontWeight: '800', color: colors.navy },
  body: { color: colors.textSecondary, lineHeight: 18 },
});
