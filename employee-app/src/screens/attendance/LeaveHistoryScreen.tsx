import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, SegmentedButtons, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors } from '../../theme/tokens';
import { useAppTheme } from '../../context/ThemeContext';
import { apiClient, getEmployeeCode } from '../../config/api';

export default function LeaveHistoryScreen({ onBack }: { onBack?: () => void }) {
  const empCode = getEmployeeCode();
  const { isDark } = useAppTheme();
  const [leaves, setLeaves] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    let active = true;
    apiClient
      .get('/leaves')
      .then((res) => {
        const data = res.data;
        if (!active) return;
        const rows = Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data?.leaves)
          ? data.leaves
          : [];
        const mine = rows.filter((l: any) => {
          const emp = l.employeeId || l.employee_id;
          return !emp || emp === empCode;
        });
        setLeaves(mine);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [empCode]);

  const filtered = useMemo(
    () => leaves.filter((l) => filter === 'All' || l.status === filter),
    [leaves, filter]
  );

  const counts = useMemo(() => {
    return {
      total: leaves.length,
      pending: leaves.filter((l) => l.status === 'Pending').length,
      approved: leaves.filter((l) => l.status === 'Approved').length,
      rejected: leaves.filter((l) => l.status === 'Rejected').length,
    };
  }, [leaves]);

  const getDays = (item: any) => {
    const from = new Date(String(item.fromDate || item.from_date || item.start_date || '').slice(0, 10));
    const to = new Date(String(item.toDate || item.to_date || item.end_date || '').slice(0, 10));
    if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return null;
    const diff = Math.round((to.getTime() - from.getTime()) / 86400000) + 1;
    return diff > 0 ? diff : null;
  };

  return (
    <ScreenShell title="Leave History" subtitle="Past & pending leave requests" onBack={onBack}>
      <Card style={{ ...styles.heroCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
        <View style={styles.heroTop}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroEyebrow, isDark && { color: '#93C5FD' }]}>LEAVE REQUESTS</Text>
            <Text style={[styles.heroTitle, isDark && { color: '#F8FAFC' }]}>Your leave history</Text>
            <Text style={[styles.heroSub, isDark && { color: '#94A3B8' }]}>
              {counts.total} total request{counts.total === 1 ? '' : 's'}
            </Text>
          </View>
          <View style={[styles.heroIcon, isDark && { backgroundColor: '#172554' }]}>
            <Ionicons name="document-text-outline" size={22} color={isDark ? '#93C5FD' : colors.primary} />
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statItem, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.statValue, { color: '#D97706' }]}>{counts.pending}</Text>
            <Text style={[styles.statLabel, isDark && { color: '#94A3B8' }]}>Pending</Text>
          </View>
          <View style={[styles.statItem, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.statValue, { color: '#059669' }]}>{counts.approved}</Text>
            <Text style={[styles.statLabel, isDark && { color: '#94A3B8' }]}>Approved</Text>
          </View>
          <View style={[styles.statItem, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.statValue, { color: '#DC2626' }]}>{counts.rejected}</Text>
            <Text style={[styles.statLabel, isDark && { color: '#94A3B8' }]}>Rejected</Text>
          </View>
        </View>
      </Card>

      <SegmentedButtons
        value={filter}
        onValueChange={setFilter}
        buttons={[
          { value: 'All', label: 'All' },
          { value: 'Pending', label: 'Pending' },
          { value: 'Approved', label: 'Approved' },
          { value: 'Rejected', label: 'Rejected' },
        ]}
      />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={[styles.loadingText, isDark && { color: '#94A3B8' }]}>Loading leave history...</Text>
        </View>
      ) : filtered.length === 0 ? (
        <Card style={{ ...styles.emptyCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
          <View style={[styles.emptyIcon, isDark && { backgroundColor: '#1E293B' }]}>
            <Ionicons name="calendar-clear-outline" size={28} color={isDark ? '#93C5FD' : colors.primary} />
          </View>
          <Text style={[styles.emptyTitle, isDark && { color: '#F1F5F9' }]}>No leave requests found</Text>
          <Text style={[styles.emptySub, isDark && { color: '#94A3B8' }]}>
            {filter === 'All' ? 'Your leave requests will appear here.' : `No ${filter.toLowerCase()} requests.`}
          </Text>
        </Card>
      ) : (
        filtered.map((item, idx) => {
          const status = item.status || 'Pending';
          const isApproved = status === 'Approved';
          const isRejected = status === 'Rejected';
          const accent = isApproved ? '#059669' : isRejected ? '#DC2626' : '#D97706';
          const badgeBg = isDark
            ? isApproved ? '#052E2B' : isRejected ? '#3A1212' : '#3A2505'
            : isApproved ? '#ECFDF5' : isRejected ? '#FEF2F2' : '#FFFBEB';
          const badgeFg = isDark
            ? isApproved ? '#6EE7B7' : isRejected ? '#FCA5A5' : '#FCD34D'
            : accent;
          const from = String(item.fromDate || item.from_date || item.start_date || '').slice(0, 10);
          const to = String(item.toDate || item.to_date || item.end_date || '').slice(0, 10);
          const type = item.leaveType || item.leave_type || 'Leave';
          const days = getDays(item);

          return (
            <View
              key={item.id || idx}
              style={[styles.card, isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}
            >
              <View style={[styles.accent, { backgroundColor: accent }]} />
              <View style={styles.cardMain}>
                <View style={styles.row}>
                  <View style={styles.titleWrap}>
                    <View style={[styles.typeIcon, { backgroundColor: isDark ? '#1E293B' : '#F8FAFC' }]}>
                      <Ionicons
                        name={type.toLowerCase().includes('sick') ? 'medkit-outline' : type.toLowerCase().includes('home') ? 'home-outline' : type.toLowerCase().includes('earned') ? 'briefcase-outline' : 'sunny-outline'}
                        size={16}
                        color={isDark ? '#93C5FD' : colors.primary}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.type, isDark && { color: '#F1F5F9' }]} numberOfLines={1}>{type}</Text>
                      <Text style={[styles.meta, isDark && { color: '#94A3B8' }]}>
                        {from || '—'} to {to || '—'}
                      </Text>
                    </View>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: badgeBg }]}>
                    <Text style={[styles.statusText, { color: badgeFg }]}>{status}</Text>
                  </View>
                </View>

                <View style={styles.footer}>
                  <View style={[styles.daysPill, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                    <Ionicons name="time-outline" size={13} color={isDark ? '#94A3B8' : colors.textSecondary} />
                    <Text style={[styles.daysText, isDark && { color: '#CBD5E1' }]}>
                      {days ? `${days} day${days === 1 ? '' : 's'}` : 'Date range'}
                    </Text>
                  </View>
                  {item.reason ? (
                    <Text style={[styles.reason, isDark && { color: '#94A3B8' }]} numberOfLines={2}>
                      {item.reason}
                    </Text>
                  ) : (
                    <Text style={[styles.reason, isDark && { color: '#64748B' }]} numberOfLines={1}>
                      No reason provided
                    </Text>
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
  heroIcon: { width: 46, height: 46, borderRadius: 15, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  statsRow: { flexDirection: 'row', gap: 10 },
  statItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  statValue: { fontSize: 22, fontWeight: '900' },
  statLabel: { color: colors.textSecondary, fontSize: 11, fontWeight: '700' },

  center: { paddingVertical: 28, alignItems: 'center', gap: 10 },
  loadingText: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
  emptyCard: { alignItems: 'center', paddingVertical: 28, gap: 8, borderRadius: 20 },
  emptyIcon: { width: 58, height: 58, borderRadius: 18, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  emptyTitle: { color: colors.navy, fontSize: 16, fontWeight: '800' },
  emptySub: { color: colors.textSecondary, fontSize: 12, textAlign: 'center' },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    overflow: 'hidden',
  },
  accent: { width: 5 },
  cardMain: { flex: 1, padding: 14, gap: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  titleWrap: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, flex: 1 },
  typeIcon: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  type: { fontWeight: '800', color: colors.navy, fontSize: 15 },
  meta: { color: colors.textSecondary, fontWeight: '600', fontSize: 12, marginTop: 3 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
  statusText: { fontSize: 11, fontWeight: '800' },
  footer: { gap: 8 },
  daysPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  daysText: { color: colors.textSecondary, fontSize: 11, fontWeight: '700' },
  reason: { color: colors.textMuted, fontSize: 12, lineHeight: 18 },
});
