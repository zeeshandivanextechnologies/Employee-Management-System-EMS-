import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  Button,
  Chip,
  Dialog,
  IconButton,
  Portal,
  SegmentedButtons,
  Surface,
  Text,
} from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useDarkOverrides } from '../../theme/darkStyles';
import { apiClient, getEmployeeCode } from '../../config/api';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category?: string;
  read: boolean;
  targetScreen?: string;
  createdAt?: string;
}

export default function NotificationsScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  const empCode = getEmployeeCode();
  const dk = useDarkOverrides();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<NotificationItem | null>(null);

  useEffect(() => {
    let active = true;

    const loadNotifications = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await apiClient.get(
          `/account/notifications?employeeCode=${encodeURIComponent(empCode)}`
        );
        const json = res.data;
        const list: NotificationItem[] = Array.isArray(json?.notifications)
          ? json.notifications
          : Array.isArray(json?.data)
            ? json.data
            : [];
        if (active) setItems(list);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load notifications');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadNotifications();
    return () => {
      active = false;
    };
  }, [empCode]);

  const handleOpenDetail = async (item: NotificationItem) => {
    setSelected(item);
    if (!item.read) {
      setItems((prev) => prev.map((n) => (n.id === item.id ? { ...n, read: true } : n)));
      await apiClient.patch(`/account/notifications/${encodeURIComponent(item.id)}/read`).catch(() => {});
    }
  };

  const handleMarkAllRead = async () => {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    await apiClient
      .post('/account/notifications/read-all', { employeeCode: empCode })
      .catch(() => {});
  };

  const handleDelete = async (id: string) => {
    setItems((prev) => prev.filter((n) => n.id !== id));
    await apiClient.delete(`/account/notifications/${encodeURIComponent(id)}`).catch(() => {});
  };

  const unreadCount = items.filter((n) => !n.read).length;
  const filtered = items.filter((n) => {
    if (filter === 'Unread') return !n.read;
    if (filter === 'Read') return n.read;
    return true;
  });

  return (
    <ScreenShell title="Notifications" subtitle="Alerts, approvals & announcements" onBack={onBack}>
      <View style={[styles.heroPanel, dk.soft && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
        <View style={styles.heroTop}>
          <View style={[styles.heroIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
            <Ionicons name="notifications-outline" size={21} color={dk.primary ? '#93C5FD' : colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroEyebrow, dk.primary]}>INBOX</Text>
            <Text style={[styles.heroTitle, dk.text]}>Stay up to date</Text>
            <Text style={[styles.heroSub, dk.muted]}>Approvals, alerts and company announcements.</Text>
          </View>
          {unreadCount > 0 ? (
            <View style={[styles.unreadPill, dk.soft && { backgroundColor: '#1E3A8A', borderColor: '#334155' }]}>
              <Text style={[styles.unreadPillText, dk.primary]}>{unreadCount} new</Text>
            </View>
          ) : null}
        </View>
        <View style={styles.summaryRow}>
          <View style={[styles.summaryTile, dk.soft && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.summaryVal, dk.text]}>{items.length}</Text>
            <Text style={[styles.summaryLabel, dk.muted]}>Total</Text>
          </View>
          <View style={[styles.summaryTile, dk.soft && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.summaryVal, { color: dk.primary ? '#93C5FD' : colors.primary }]}>{unreadCount}</Text>
            <Text style={[styles.summaryLabel, dk.muted]}>Unread</Text>
          </View>
          <View style={[styles.summaryTile, dk.soft && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.summaryVal, { color: dk.success ? '#6EE7B7' : colors.success }]}>{items.length - unreadCount}</Text>
            <Text style={[styles.summaryLabel, dk.muted]}>Read</Text>
          </View>
        </View>
      </View>

      <SegmentedButtons
        value={filter}
        onValueChange={setFilter}
        style={styles.filter}
        buttons={[
          { value: 'All', label: `All (${items.length})` },
          { value: 'Unread', label: `Unread (${unreadCount})` },
          { value: 'Read', label: `Read (${items.length - unreadCount})` },
        ]}
      />

      {unreadCount > 0 ? (
        <View style={styles.actionRow}>
          <View style={styles.actionHint}>
            <Ionicons name="mail-unread-outline" size={15} color={dk.primary ? '#93C5FD' : colors.primary} />
            <Text style={[styles.actionHintText, dk.muted]}>{unreadCount} unread notification{unreadCount === 1 ? '' : 's'}</Text>
          </View>
          <Button
            mode="outlined"
            compact
            icon="check-all"
            onPress={handleMarkAllRead}
            style={styles.markAllBtn}
          >
            Mark All as Read
          </Button>
        </View>
      ) : null}

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={dk.primary ? '#93C5FD' : colors.primary} />
          <Text style={[styles.mutedText, dk.muted]}>Loading notifications...</Text>
        </View>
      ) : error ? (
        <Card style={styles.emptyCard}>
          <View style={[styles.emptyIcon, dk.soft && { backgroundColor: '#3A1215' }]}>
            <Ionicons name="alert-circle-outline" size={28} color={dk.danger ? '#FCA5A5' : colors.danger} />
          </View>
          <Text style={[styles.errorText, dk.danger]}>{error}</Text>
        </Card>
      ) : filtered.length === 0 ? (
        <Card style={styles.emptyCard}>
          <View style={[styles.emptyIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
            <Ionicons name="notifications-off-outline" size={30} color={dk.primary ? '#93C5FD' : colors.textMuted} />
          </View>
          <Text variant="titleSmall" style={[styles.emptyTitle, dk.text]}>
            No notifications available
          </Text>
          <Text style={[styles.mutedText, dk.muted]}>You are all caught up!</Text>
        </Card>
      ) : (
        filtered.map((item) => (
          <TouchableOpacity
            key={item.id}
            activeOpacity={0.85}
            onPress={() => handleOpenDetail(item)}
          >
            <Surface
              elevation={1}
              style={[
                styles.card,
                dk.card,
                !item.read && { borderLeftWidth: 4, borderLeftColor: dk.primary ? '#93C5FD' : colors.primary, backgroundColor: dk.soft ? '#0F1A2E' : '#FAFCFF' },
              ]}
            >
              <View style={styles.rowBetween}>
                <View style={styles.titleRow}>
                  <View style={[
                    styles.notifIcon,
                    dk.soft && { backgroundColor: item.read ? '#1E293B' : '#1E3A8A' },
                    item.read && !dk.soft && { backgroundColor: '#F1F5F9' },
                  ]}>
                    <Ionicons
                      name={item.read ? 'notifications-outline' : 'notifications'}
                      size={16}
                      color={item.read ? (dk.muted ? '#94A3B8' : colors.textMuted) : (dk.primary ? '#93C5FD' : colors.primary)}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.titleInline}>
                      {!item.read ? <View style={[styles.unreadDot, dk.soft && { backgroundColor: '#93C5FD' }]} /> : null}
                      <Text variant="titleSmall" style={[styles.title, dk.text]} numberOfLines={1}>
                        {item.title}
                      </Text>
                    </View>
                  </View>
                </View>
                <IconButton
                  icon="delete-outline"
                  size={18}
                  iconColor={dk.muted ? '#94A3B8' : colors.textMuted}
                  onPress={() => handleDelete(item.id)}
                  style={{ margin: 0 }}
                />
              </View>

              <Text variant="bodySmall" style={[styles.message, dk.muted]} numberOfLines={2}>
                {item.message}
              </Text>

              <View style={styles.footerRow}>
                {item.category ? (
                  <Chip compact style={[styles.chip, dk.soft]} textStyle={[styles.chipText, dk.primary]}>
                    {item.category}
                  </Chip>
                ) : (
                  <View />
                )}
                {item.createdAt ? (
                  <View style={styles.dateRow}>
                    <Ionicons name="time-outline" size={12} color={dk.muted ? '#94A3B8' : colors.textMuted} />
                    <Text variant="labelSmall" style={[styles.dateText, dk.muted]}>
                      {new Date(item.createdAt).toLocaleString()}
                    </Text>
                  </View>
                ) : null}
              </View>
            </Surface>
          </TouchableOpacity>
        ))
      )}

      <Portal>
        <Dialog
          visible={Boolean(selected)}
          onDismiss={() => setSelected(null)}
          style={{ borderRadius: radius.lg, backgroundColor: dk.soft ? '#0F172A' : '#FFFFFF' }}
        >
          <Dialog.Title style={[{ fontWeight: '700', color: colors.text }, dk.text]}>
            <View style={styles.dialogTitleRow}>
              <View style={[styles.modalIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
                <Ionicons name="notifications-outline" size={18} color={dk.primary ? '#93C5FD' : colors.primary} />
              </View>
              <Text style={[styles.dialogTitleText, dk.text]}>{selected?.title}</Text>
            </View>
          </Dialog.Title>
          <Dialog.Content style={{ gap: 10 }}>
            {selected?.category ? (
              <Chip compact style={[styles.chip, { alignSelf: 'flex-start' }]} textStyle={[styles.chipText, dk.primary]}>
                {selected.category}
              </Chip>
            ) : null}
            <Text variant="bodyMedium" style={[{ color: colors.text, lineHeight: 20 }, dk.text]}>
              {selected?.message}
            </Text>
            {selected?.createdAt ? (
              <View style={styles.dateRow}>
                <Ionicons name="time-outline" size={13} color={dk.muted ? '#94A3B8' : colors.textMuted} />
                <Text variant="labelSmall" style={[styles.dateText, dk.muted]}>
                  {new Date(selected.createdAt).toLocaleString()}
                </Text>
              </View>
            ) : null}
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setSelected(null)}>Close</Button>
            {selected?.targetScreen ? (
              <Button
                mode="contained"
                onPress={() => {
                  const target = selected.targetScreen!;
                  setSelected(null);
                  onNavigate?.(target);
                }}
              >
                Open {selected.targetScreen}
              </Button>
            ) : null}
          </Dialog.Actions>
        </Dialog>
      </Portal>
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
    marginBottom: 12,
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
  unreadPill: {
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: '#C7D2FE',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  unreadPillText: { color: colors.primary, fontSize: 11, fontWeight: '800' },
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

  filter: { marginBottom: 12 },
  actionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 12 },
  actionHint: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  actionHintText: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  markAllBtn: { borderRadius: radius.md },

  centerBox: { paddingVertical: 48, alignItems: 'center', gap: 10 },
  emptyCard: { alignItems: 'center', paddingVertical: 32, gap: 8, borderRadius: radius.lg },
  emptyIcon: { width: 54, height: 54, borderRadius: 16, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { color: colors.text, fontWeight: '700' },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  titleRow: { flex: 1, flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  titleInline: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  notifIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
  title: { flex: 1, color: colors.text, fontWeight: '700' },
  message: { color: colors.textMuted, marginTop: 6, marginLeft: 44, lineHeight: 18 },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    marginLeft: 44,
  },
  chip: { backgroundColor: '#EFF6FF', borderRadius: 999 },
  chipText: { color: colors.primary, fontSize: 11, fontWeight: '600' },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dateText: { color: colors.textMuted },
  mutedText: { color: colors.textMuted, textAlign: 'center' },
  errorText: { color: colors.danger, textAlign: 'center' },

  dialogTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  modalIcon: { width: 34, height: 34, borderRadius: 10, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  dialogTitleText: { color: colors.text, fontSize: 18, fontWeight: '800', flex: 1 },
});
