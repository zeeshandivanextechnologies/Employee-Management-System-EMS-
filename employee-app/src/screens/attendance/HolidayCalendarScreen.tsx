import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, SegmentedButtons, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useAppTheme } from '../../context/ThemeContext';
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

  const stats = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const normalized = holidays.map((h) => {
      const type = String(h.type || h.holiday_type || 'Public');
      const dateStr = String(h.date || h.holiday_date || '').slice(0, 10);
      return { type, dateStr };
    });
    return {
      total: holidays.length,
      public: normalized.filter((h) => h.type.toLowerCase().includes('public')).length,
      optional: normalized.filter((h) => h.type.toLowerCase().includes('optional')).length,
      upcoming: normalized.filter((h) => h.dateStr && h.dateStr >= todayStr).length,
    };
  }, [holidays]);

  const getDateParts = (dateStr: string) => {
    if (!dateStr) return { month: 'TBD', day: '--', weekday: '' };
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return { month: 'TBD', day: dateStr.slice(8, 10) || '--', weekday: '' };
    return {
      month: d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
      day: d.toLocaleDateString('en-US', { day: '2-digit' }),
      weekday: d.toLocaleDateString('en-US', { weekday: 'long' }),
    };
  };

  return (
    <ScreenShell title="Holiday Calendar" subtitle="Company & national holidays" onBack={onBack}>
      <Card
        style={{
          ...styles.heroCard,
          ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}),
        }}
      >
        <View style={styles.heroTop}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroEyebrow, isDark && { color: '#93C5FD' }]}>HOLIDAY OVERVIEW</Text>
            <Text style={[styles.heroTitle, isDark && { color: '#F8FAFC' }]}>Plan your time off</Text>
            <Text style={[styles.heroSub, isDark && { color: '#94A3B8' }]}>
              {stats.upcoming} upcoming holiday{stats.upcoming === 1 ? '' : 's'} this year
            </Text>
          </View>
          <View style={[styles.heroIconWrap, isDark && { backgroundColor: '#172554' }]}>
            <Ionicons name="calendar" size={22} color={isDark ? '#93C5FD' : colors.primary} />
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statCard, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.statValue, { color: isDark ? '#F8FAFC' : colors.navy }]}>{stats.total}</Text>
            <Text style={[styles.statLabel, isDark && { color: '#94A3B8' }]}>Total</Text>
          </View>
          <View style={[styles.statCard, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.statValue, { color: '#2563EB' }]}>{stats.public}</Text>
            <Text style={[styles.statLabel, isDark && { color: '#94A3B8' }]}>Public</Text>
          </View>
          <View style={[styles.statCard, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.statValue, { color: '#D97706' }]}>{stats.optional}</Text>
            <Text style={[styles.statLabel, isDark && { color: '#94A3B8' }]}>Optional</Text>
          </View>
          <View style={[styles.statCard, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.statValue, { color: '#059669' }]}>{stats.upcoming}</Text>
            <Text style={[styles.statLabel, isDark && { color: '#94A3B8' }]}>Upcoming</Text>
          </View>
        </View>
      </Card>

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
          <Text style={[styles.loadingText, isDark && { color: '#94A3B8' }]}>Loading holidays...</Text>
        </View>
      ) : filtered.length === 0 ? (
        <Card style={{ ...styles.emptyCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
          <View style={[styles.emptyIcon, isDark && { backgroundColor: '#1E293B' }]}>
            <Ionicons name="sunny-outline" size={28} color={isDark ? '#93C5FD' : colors.primary} />
          </View>
          <Text style={[styles.emptyTitle, isDark && { color: '#F1F5F9' }]}>No holidays found</Text>
          <Text style={[styles.emptySub, isDark && { color: '#94A3B8' }]}>
            {filter === 'All' ? 'Holiday list will appear here once available.' : `No ${filter.toLowerCase()} holidays found.`}
          </Text>
        </Card>
      ) : (
        filtered.map((h) => {
          const dateStr = String(h.date || h.holiday_date || '').slice(0, 10);
          const holidayName = h.name || h.holiday_name || h.title || 'Holiday';
          const holidayType = h.type || h.holiday_type || 'Public';
          const { month, day, weekday } = getDateParts(dateStr);
          const isOptional = holidayType.toLowerCase().includes('optional');
          const accent = isOptional ? '#D97706' : '#2563EB';
          const badgeBg = isDark ? (isOptional ? '#3A2505' : '#172554') : (isOptional ? '#FFFBEB' : '#EFF6FF');
          const badgeFg = isDark ? (isOptional ? '#FCD34D' : '#93C5FD') : accent;
          const todayStr = new Date().toISOString().slice(0, 10);
          const isPast = Boolean(dateStr) && dateStr < todayStr;
          const isToday = Boolean(dateStr) && dateStr === todayStr;

          return (
            <View
              key={h.id || `${holidayName}-${dateStr}`}
              style={[
                styles.card,
                isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' },
                isPast && styles.cardPast,
              ]}
            >
              <View style={[styles.dateBlock, { backgroundColor: isDark ? '#111C30' : badgeBg, borderColor: isDark ? '#24324A' : (isOptional ? '#FDE68A' : '#BFDBFE') }]}>
                <Text style={[styles.dateMonth, { color: badgeFg }]}>{month}</Text>
                <Text style={[styles.dateDay, { color: isDark ? '#F8FAFC' : colors.navy }]}>{day}</Text>
              </View>

              <View style={styles.cardBody}>
                <View style={styles.cardTop}>
                  <Text style={[styles.name, isDark && { color: '#F1F5F9' }]} numberOfLines={2}>
                    {holidayName}
                  </Text>
                  {isToday ? (
                    <View style={[styles.todayPill, isDark && { backgroundColor: '#052E2B' }]}>
                      <Text style={[styles.todayPillText, isDark && { color: '#6EE7B7' }]}>Today</Text>
                    </View>
                  ) : null}
                </View>

                <Text style={[styles.day, isDark && { color: '#94A3B8' }]}>
                  {weekday || 'Date to be announced'}{dateStr ? ` • ${dateStr}` : ''}
                </Text>

                <View style={styles.cardFooter}>
                  <View style={[styles.typePill, { backgroundColor: badgeBg }]}>
                    <View style={[styles.typeDot, { backgroundColor: accent }]} />
                    <Text style={[styles.typeText, { color: badgeFg }]}>{holidayType}</Text>
                  </View>
                  {h.description ? (
                    <Text style={[styles.desc, isDark && { color: '#94A3B8' }]} numberOfLines={1}>
                      {h.description}
                    </Text>
                  ) : (
                    <Text style={[styles.desc, isDark && { color: '#64748B' }]}>{isPast ? 'Completed' : 'Upcoming'}</Text>
                  )}
                </View>
              </View>
            </View>
          );
        })
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  heroCard: { padding: 18, borderRadius: 22, gap: 16 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  heroEyebrow: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  heroTitle: { color: colors.navy, fontSize: 22, fontWeight: '900', marginTop: 6, letterSpacing: -0.4 },
  heroSub: { color: colors.textSecondary, fontSize: 12, marginTop: 4, fontWeight: '600' },
  heroIconWrap: { width: 46, height: 46, borderRadius: 15, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  statsRow: { flexDirection: 'row', gap: 8 },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 3,
  },
  statValue: { fontSize: 20, fontWeight: '900' },
  statLabel: { color: colors.textSecondary, fontSize: 10, fontWeight: '700' },

  center: { paddingVertical: 28, alignItems: 'center', gap: 10 },
  loadingText: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
  emptyCard: { alignItems: 'center', paddingVertical: 28, gap: 8, borderRadius: 20 },
  emptyIcon: { width: 58, height: 58, borderRadius: 18, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  emptyTitle: { color: colors.navy, fontSize: 16, fontWeight: '800' },
  emptySub: { color: colors.textSecondary, fontSize: 12, textAlign: 'center', lineHeight: 18 },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
  },
  cardPast: { opacity: 0.78 },
  dateBlock: {
    width: 58,
    paddingVertical: 10,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    gap: 2,
  },
  dateMonth: { fontSize: 10, fontWeight: '900', letterSpacing: 0.6 },
  dateDay: { fontSize: 22, fontWeight: '900', lineHeight: 24 },
  cardBody: { flex: 1, gap: 4 },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  name: { flex: 1, fontWeight: '800', color: colors.navy, fontSize: 15 },
  day: { color: colors.textSecondary, fontSize: 12, fontWeight: '500' },
  cardFooter: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 },
  typePill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  typeDot: { width: 6, height: 6, borderRadius: 3 },
  typeText: { fontSize: 11, fontWeight: '800' },
  desc: { flex: 1, color: colors.textMuted, fontSize: 11, fontWeight: '600' },
  todayPill: { backgroundColor: '#ECFDF5', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
  todayPillText: { color: '#059669', fontSize: 10, fontWeight: '800' },
});
