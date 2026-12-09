import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Chip, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';

const BASE_URL =
  Platform.OS === 'web' ? 'http://localhost:5000/api/v1' : 'http://192.168.1.8:5000/api/v1';

interface TicketItem {
  id: string;
  subject?: string;
  title?: string;
  category?: string;
  status?: string;
  createdAt?: string;
}

export default function HelpdeskScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  const [tickets, setTickets] = useState<TicketItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadTickets = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`${BASE_URL}/support/tickets`);
        const json = await res.json();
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
      <Button
        mode="contained"
        icon="plus"
        onPress={() => onNavigate?.('Raise Ticket')}
        style={styles.btn}
      >
        Raise New Ticket
      </Button>

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.mutedText}>Loading tickets...</Text>
        </View>
      ) : error ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="alert-circle-outline" size={32} color={colors.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </Card>
      ) : tickets.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="headset-outline" size={36} color={colors.textMuted} />
          <Text style={styles.mutedText}>No support tickets raised yet.</Text>
        </Card>
      ) : (
        tickets.map((t, index) => (
          <Card key={t.id || index} style={styles.card}>
            <View style={styles.rowBetween}>
              <Text variant="labelSmall" style={styles.ticketId}>
                {t.id}
              </Text>
              {t.status ? (
                <Chip compact style={styles.chip} textStyle={styles.chipText}>
                  {t.status}
                </Chip>
              ) : null}
            </View>
            <Text variant="titleSmall" style={styles.title}>
              {t.subject || t.title || 'Support Ticket'}
            </Text>
            {t.category ? (
              <Text variant="bodySmall" style={styles.meta}>
                Category: {t.category}
              </Text>
            ) : null}
          </Card>
        ))
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  btn: { marginBottom: 14, borderRadius: radius.md },
  centerBox: { paddingVertical: 48, alignItems: 'center', gap: 10 },
  emptyCard: { alignItems: 'center', paddingVertical: 32, gap: 8, borderRadius: radius.lg },
  card: { marginBottom: 10, borderRadius: radius.lg, padding: 14 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ticketId: { color: colors.primary, fontWeight: '700' },
  chip: { backgroundColor: '#EFF6FF' },
  chipText: { color: colors.primary, fontSize: 11, fontWeight: '600' },
  title: { color: colors.text, fontWeight: '700', marginTop: 4 },
  meta: { color: colors.textMuted, marginTop: 4 },
  mutedText: { color: colors.textMuted, textAlign: 'center' },
  errorText: { color: colors.danger, textAlign: 'center' },
});
