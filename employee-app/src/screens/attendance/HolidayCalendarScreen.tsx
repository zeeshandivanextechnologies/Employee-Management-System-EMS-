import React, { useEffect, useMemo, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Chip, SegmentedButtons, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';

const API_BASE =
  Platform.OS === 'web' ? 'http://localhost:5000/api/v1' : 'http://192.168.1.4:5000/api/v1';

interface HolidayRow {
  id: string | number;
  name: string;
  date: string;
  type?: string;
  description?: string;
}

export default function HolidayCalendarScreen({ onBack }: { onBack?: () => void }) {
  const [holidays, setHolidays] = useState<HolidayRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/holidays`)
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        const rows = Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data?.holidays)
          ? data.holidays
          : [];
        setHolidays(rows);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(
    () =>
      holidays.filter((h) => {
        if (filter === 'All') return true;
        return (h.type || 'Public').toLowerCase().includes(filter.toLowerCase());
      }),
    [holidays, filter]
  );

  return (
    <ScreenShell title="Holiday Calendar" subtitle="Company & national holidays" onBack={onBack}>
      <SegmentedButtons
        value={filter}
        onValueChange={setFilter}
        buttons={[
          { value: 'All', label: 'All' },
          { value: 'Public', label: 'Public' },
          { value: 'Optional', label: 'Optional' },
        ]}
      />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      ) : filtered.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text variant="titleSmall" style={styles.name}>
            No holidays found
          </Text>
        </Card>
      ) : (
        filtered.map((h) => {
          const dateStr = String(h.date || '').slice(0, 10);
          const dayName = dateStr
            ? new Date(dateStr).toLocaleDateString('en-US', { weekday: 'long' })
            : '';
          return (
            <Card key={h.id || h.name} style={styles.card}>
              <View style={styles.row}>
                <View style={styles.dateBadge}>
                  <Text variant="labelMedium" style={styles.dateText}>
                    {dateStr || 'TBD'}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="titleSmall" style={styles.name}>
                    {h.name}
                  </Text>
                  <Text variant="bodySmall" style={styles.day}>
                    {dayName}
                  </Text>
                </View>
                <Chip compact style={styles.chip} textStyle={styles.chipText}>
                  {h.type || 'Public'}
                </Chip>
              </View>
            </Card>
          );
        })
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  center: { paddingVertical: 28, alignItems: 'center' },
  emptyCard: { alignItems: 'center', paddingVertical: 22 },
  card: { paddingVertical: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dateBadge: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  dateText: { color: colors.primary, fontWeight: '900' },
  name: { fontWeight: '800', color: colors.navy },
  day: { color: colors.textSecondary },
  chip: { backgroundColor: colors.surfaceAlt },
  chipText: { fontSize: 11, fontWeight: '700', color: colors.textSecondary },
});
