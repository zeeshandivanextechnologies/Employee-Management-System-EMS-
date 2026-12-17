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
        <Button
          mode="outlined"
          compact
          icon="check-all"
          onPress={handleMarkAllRead}
          style={styles.markAllBtn}
        >
          Mark All as Read
        </Button>
      ) : null}

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={dk.primary ? '#93C5FD' : colors.primary} />
          <Text style={[styles.mutedText, dk.muted]}>Loading notifications...</Text>
        </View>
      ) : error ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="alert-circle-outline" size={32} color={dk.danger ? '#FCA5A5' : colors.danger} />
          <Text style={[styles.errorText, dk.danger]}>{error}</Text>
        </Card>
      ) : filtered.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="notifications-off-outline" size={38} color={dk.muted ? '#94A3B8' : colors.textMuted} />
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
                !item.read && { borderLeftWidth: 4, borderLeftColor: dk.primary ? '#93C5FD' : colors.primary },
              ]}
            >
              <View style={styles.rowBetween}>
                <View style={styles.titleRow}>
                  {!item.read ? <View style={[styles.unreadDot, dk.soft && { backgroundColor: '#93C5FD' }]} /> : null}
                  <Text variant="titleSmall" style={[styles.title, dk.text]} numberOfLines={1}>
                    {item.title}
                  </Text>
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
                  <Text variant="labelSmall" style={[styles.dateText, dk.muted]}>
                    {new Date(item.createdAt).toLocaleString()}
                  </Text>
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
            {selected?.title}
          </Dialog.Title>
          <Dialog.Content style={{ gap: 10 }}>
            {selected?.category ? (
              <Chip compact style={[styles.chip, { alignSelf: 'flex-start' }]} textStyle={styles.chipText}>
                {selected.category}
              </Chip>
            ) : null}
            <Text variant="bodyMedium" style={[{ color: colors.text, lineHeight: 20 }, dk.text]}>
              {selected?.message}
            </Text>
            {selected?.createdAt ? (
              <Text variant="labelSmall" style={[styles.dateText, dk.muted]}>
                {new Date(selected.createdAt).toLocaleString()}
              </Text>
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
  filter: { marginBottom: 12 },
  markAllBtn: { marginBottom: 12, borderRadius: radius.md },
  centerBox: { paddingVertical: 48, alignItems: 'center', gap: 10 },
  emptyCard: { alignItems: 'center', paddingVertical: 32, gap: 8, borderRadius: radius.lg },
  emptyTitle: { color: colors.text, fontWeight: '700' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.lg,
    padding: 14,
    marginBottom: 10,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  titleRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
  title: { flex: 1, color: colors.text, fontWeight: '700' },
  message: { color: colors.textMuted, marginTop: 4, lineHeight: 18 },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  chip: { backgroundColor: '#EFF6FF' },
  chipText: { color: colors.primary, fontSize: 11, fontWeight: '600' },
  dateText: { color: colors.textMuted },
  mutedText: { color: colors.textMuted, textAlign: 'center' },
  errorText: { color: colors.danger, textAlign: 'center' },
});
