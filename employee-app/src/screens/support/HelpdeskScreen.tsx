import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useAppTheme } from '../../context/ThemeContext';
import { apiClient, getEmployeeCode } from '../../config/api';

interface TicketItem {
  id: string;
  subject?: string;
  title?: string;
  category?: string;
  status?: string;
  createdAt?: string;
}

function getStatusTone(status?: string, isDark?: boolean) {
  const s = (status || '').toLowerCase();
  if (s.includes('resolved') || s.includes('closed') || s.includes('done')) {
    return isDark
      ? { bg: '#052E2B', fg: '#6EE7B7', border: '#134E4A' }
      : { bg: '#ECFDF5', fg: '#059669', border: '#A7F3D0' };
  }
  if (s.includes('progress') || s.includes('open')) {
    return isDark
      ? { bg: '#172554', fg: '#93C5FD', border: '#1D4ED8' }
      : { bg: '#EFF6FF', fg: colors.primary, border: '#BFDBFE' };
  }
  if (s.includes('pending') || s.includes('hold')) {
    return isDark
      ? { bg: '#3A2505', fg: '#FCD34D', border: '#92400E' }
      : { bg: '#FFFBEB', fg: '#D97706', border: '#FDE68A' };
  }
  return isDark
    ? { bg: '#1E293B', fg: '#CBD5E1', border: '#334155' }
    : { bg: '#F8FAFC', fg: colors.textSecondary, border: '#E2E8F0' };
}

export default function HelpdeskScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  const { isDark } = useAppTheme();
  const [tickets, setTickets] = useState<TicketItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadTickets = async () => {
      try {
        setLoading(true);
        setError(null);
        const empCode = getEmployeeCode();
        const res = await apiClient.get(`/support/tickets?employeeCode=${encodeURIComponent(empCode)}`);
        const json = res.data;
        const list: TicketItem[] = Array.isArray(json?.tickets)
          ? json.tickets
          : Array.isArray(json?.data)
            ? json.data
            : [];
        if (active) setTickets(list);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load tickets');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadTickets();
    return () => {
      active = false;
    };
  }, []);

  return (
    <ScreenShell title="Helpdesk" subtitle="IT, HR & facilities support" onBack={onBack}>
      <Card style={{ ...styles.heroCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
        <View style={styles.heroTop}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroEyebrow, isDark && { color: '#93C5FD' }]}>SUPPORT CENTER</Text>
            <Text style={[styles.heroTitle, isDark && { color: '#F8FAFC' }]}>Helpdesk</Text>
            <Text style={[styles.heroSub, isDark && { color: '#94A3B8' }]}>
              Raise tickets and track their status in one place.
            </Text>
          </View>
          <View style={[styles.heroIcon, isDark && { backgroundColor: '#172554' }]}>
            <Ionicons name="headset-outline" size={24} color={isDark ? '#93C5FD' : colors.primary} />
          </View>
        </View>
        <View style={styles.heroBadgeRow}>
          <View style={[styles.heroBadge, isDark && { backgroundColor: '#172554', borderColor: '#1D4ED8' }]}>
            <Ionicons name="ticket-outline" size={13} color={isDark ? '#93C5FD' : colors.primary} />
            <Text style={[styles.heroBadgeText, isDark && { color: '#93C5FD' }]}>{tickets.length} Total</Text>
          </View>
        </View>
      </Card>

      <Button
        mode="contained"
        icon="plus"
        onPress={() => onNavigate?.('Raise Ticket')}
        style={styles.btn}
        contentStyle={styles.btnContent}
        labelStyle={styles.btnLabel}
      >
        Raise New Ticket
      </Button>

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.mutedText, isDark && { color: '#94A3B8' }]}>Loading tickets...</Text>
        </View>
      ) : error ? (
        <Card style={{ ...styles.emptyCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
          <View style={[styles.emptyIcon, { backgroundColor: isDark ? '#3A1212' : '#FEF2F2' }]}>
            <Ionicons name="alert-circle-outline" size={28} color="#FCA5A5" />
          </View>
          <Text style={[styles.errorText, isDark && { color: '#FCA5A5' }]}>{error}</Text>
        </Card>
      ) : tickets.length === 0 ? (
        <Card style={{ ...styles.emptyCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
          <View style={[styles.emptyIcon, isDark && { backgroundColor: '#1E293B' }]}>
            <Ionicons name="headset-outline" size={28} color={isDark ? '#93C5FD' : colors.textMuted} />
          </View>
          <Text style={[styles.mutedText, isDark && { color: '#94A3B8' }]}>No support tickets raised yet.</Text>
        </Card>
      ) : (
        <>
          <View style={styles.listHeader}>
            <Text style={[styles.listTitle, isDark && { color: '#F1F5F9' }]}>My Tickets</Text>
            <Text style={[styles.listCount, isDark && { color: '#94A3B8' }]}>{tickets.length} entries</Text>
          </View>

          {tickets.map((t, index) => {
            const tone = getStatusTone(t.status, isDark);
            return (
              <Card
                key={t.id || index}
                style={{ ...styles.card, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}
              >
                <View style={styles.rowBetween}>
                  <View style={[styles.ticketIdPill, isDark && { backgroundColor: '#172554' }]}>
                    <Ionicons name="receipt-outline" size={12} color={isDark ? '#93C5FD' : colors.primary} />
                    <Text style={[styles.ticketId, isDark && { color: '#93C5FD' }]} numberOfLines={1}>
                      {t.id}
                    </Text>
                  </View>
                  {t.status ? (
                    <View style={[styles.statusBadge, { backgroundColor: tone.bg, borderColor: tone.border }]}>
                      <Text style={[styles.statusText, { color: tone.fg }]} numberOfLines={1}>
                        {t.status}
                      </Text>
                    </View>
                  ) : null}
                </View>
                <Text style={[styles.title, isDark && { color: '#F1F5F9' }]} numberOfLines={2}>
                  {t.subject || t.title || 'Support Ticket'}
                </Text>
                {t.category ? (
                  <View style={styles.metaRow}>
                    <View style={[styles.metaPill, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                      <Ionicons name="pricetag-outline" size={12} color={isDark ? '#94A3B8' : colors.textMuted} />
                      <Text style={[styles.metaText, isDark && { color: '#CBD5E1' }]} numberOfLines={1}>
                        Category: {t.category}
                      </Text>
                    </View>
                  </View>
                ) : null}
              </Card>
            );
          })}
        </>
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  heroCard: { padding: 18, borderRadius: 22, borderWidth: 1, borderColor: '#E2E8F0', gap: 14, marginBottom: 14 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  heroEyebrow: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  heroTitle: { color: colors.navy, fontSize: 22, fontWeight: '900', marginTop: 6, letterSpacing: -0.4 },
  heroSub: { color: colors.textSecondary, fontSize: 12, marginTop: 6, lineHeight: 18, fontWeight: '500' },
  heroIcon: { width: 46, height: 46, borderRadius: 15, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  heroBadgeRow: { flexDirection: 'row' },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
  },
  heroBadgeText: { color: colors.primary, fontSize: 11, fontWeight: '800' },

  btn: { borderRadius: 14, marginBottom: 14 },
  btnContent: { height: 48 },
  btnLabel: { fontSize: 14, fontWeight: '800' },

  centerBox: { paddingVertical: 48, alignItems: 'center', gap: 10 },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
    gap: 8,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyIcon: { width: 58, height: 58, borderRadius: 18, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },

  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  listTitle: { color: colors.navy, fontSize: 16, fontWeight: '900' },
  listCount: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },

  card: { marginBottom: 10, borderRadius: 18, padding: 14, borderWidth: 1, borderColor: '#E2E8F0', gap: 10 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  ticketIdPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
    maxWidth: '60%',
  },
  ticketId: { color: colors.primary, fontWeight: '800', fontSize: 11 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: 1, maxWidth: '45%' },
  statusText: { fontSize: 11, fontWeight: '800' },
  title: { color: colors.text, fontWeight: '800', fontSize: 15, lineHeight: 21 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap' },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    maxWidth: '100%',
  },
  metaText: { color: colors.textSecondary, fontSize: 11, fontWeight: '700' },

  mutedText: { color: colors.textMuted, textAlign: 'center', fontSize: 13, lineHeight: 19 },
  errorText: { color: colors.danger, textAlign: 'center', fontWeight: '700', fontSize: 13 },
});
