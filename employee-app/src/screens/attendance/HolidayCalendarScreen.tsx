import React, { useEffect, useMemo, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Chip, SegmentedButtons, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useAppTheme } from '../../context/ThemeContext';
import { useDarkOverrides } from '../../theme/darkStyles';
import { apiClient } from '../../config/api';

interface HolidayRow {
  id: string | number;
  name?: string;
  holiday_name?: string;
  title?: string;
  date?: string;
  holiday_date?: string;
  type?: string;
  holiday_type?: string;
  description?: string;
}

export default function HolidayCalendarScreen({ onBack }: { onBack?: () => void }) {
  const { isDark } = useAppTheme();
  const dk = useDarkOverrides();
  const [holidays, setHolidays] = useState<HolidayRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    let active = true;
    apiClient
      .get('/holidays')
      .then((res) => {
        const data = res.data;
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
        return (h.type || h.holiday_type || 'Public').toLowerCase().includes(filter.toLowerCase());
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
          <Text variant="titleSmall" style={[styles.name, dk.text]}>
            No holidays found
          </Text>
        </Card>
      ) : (
        filtered.map((h) => {
          const dateStr = String(h.date || h.holiday_date || '').slice(0, 10);
          const holidayName = h.name || h.holiday_name || h.title || 'Holiday';
          const holidayType = h.type || h.holiday_type || 'Public';
          const dayName = dateStr
            ? new Date(dateStr).toLocaleDateString('en-US', { weekday: 'long' })
            : '';
          return (
            <Card key={h.id || holidayName} style={styles.card}>
              <View style={styles.row}>
                <View style={[styles.dateBadge, dk.soft && { backgroundColor: '#1E293B' }]}>
                  <Text variant="labelMedium" style={[styles.dateText, dk.primary]}>
                    {dateStr || 'TBD'}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="titleSmall" style={[styles.name, dk.text]}>
                    {holidayName}
                  </Text>
                  <Text variant="bodySmall" style={[styles.day, dk.muted]}>
                    {dayName}
                  </Text>
                </View>
                <Chip compact style={[styles.chip, dk.soft]} textStyle={[styles.chipText, dk.muted]}>
                  {holidayType}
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
