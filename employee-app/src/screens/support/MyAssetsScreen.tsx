import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  Button,
  Chip,
  Dialog,
  Portal,
  Surface,
  Text,
  TextInput,
} from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useDarkOverrides } from '../../theme/darkStyles';
import { apiClient, getEmployeeCode } from '../../config/api';

interface AssetItem {
  id?: string;
  name?: string;
  assetName?: string;
  category?: string;
  model?: string;
  serialNumber?: string;
  assignedDate?: string;
  condition?: string;
  status?: string;
}

export default function MyAssetsScreen({ onBack }: { onBack?: () => void }) {
  const empCode = getEmployeeCode();
  const dk = useDarkOverrides();
  const [assets, setAssets] = useState<AssetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<AssetItem | null>(null);
  const [actionNote, setActionNote] = useState('');
  const [actionDone, setActionDone] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    const loadAssets = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await apiClient.get(
          `/support/assets?employeeCode=${encodeURIComponent(empCode)}`
        );
        const json = res.data;
        const list: AssetItem[] = Array.isArray(json?.assets)
          ? json.assets
          : Array.isArray(json?.data)
            ? json.data
            : [];
        if (active) setAssets(list);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load assigned assets');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadAssets();
    return () => {
      active = false;
    };
  }, [empCode]);

  const handleAssetAction = async (actionType: string) => {
    if (!selected) return;
    setSubmitting(true);
    setActionDone('');
    try {
      const assetTitle = selected.assetName || selected.name || 'Assigned Asset';
      const res = await apiClient.post('/support/tickets', {
        employeeCode: empCode,
        category: 'Hardware',
        subject: `${actionType}: ${assetTitle}`,
        description: actionNote.trim() || `${actionType} requested for ${assetTitle} (${selected.serialNumber || 'N/A'})`,
      });
      if (res.status >= 200 && res.status < 300) {
        setActionDone(`${actionType} request submitted to IT/Admin.`);
        setActionNote('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenShell title="My Assets" subtitle="Assigned devices, condition & requests" onBack={onBack}>
      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={dk.primary ? '#93C5FD' : colors.primary} />
          <Text style={[styles.mutedText, dk.muted]}>Loading assigned assets...</Text>
        </View>
      ) : error ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="alert-circle-outline" size={32} color={dk.danger ? '#FCA5A5' : colors.danger} />
          <Text style={[styles.errorText, dk.danger]}>{error}</Text>
        </Card>
      ) : assets.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="laptop-outline" size={38} color={dk.muted ? '#94A3B8' : colors.textMuted} />
          <Text variant="titleSmall" style={[styles.emptyTitle, dk.text]}>
            No Assets Assigned
          </Text>
          <Text style={[styles.mutedText, dk.muted]}>
            Your assigned company assets will appear here once issued by IT/Admin.
          </Text>
        </Card>
      ) : (
        assets.map((asset, index) => {
          const name = asset.assetName || asset.name || `Asset ${index + 1}`;
          return (
            <TouchableOpacity
              key={asset.id || `${name}-${index}`}
              activeOpacity={0.85}
              onPress={() => {
                setActionDone('');
                setActionNote('');
                setSelected(asset);
              }}
            >
              <Surface elevation={1} style={[styles.card, dk.card]}>
                <View style={styles.rowBetween}>
                  <View style={styles.titleRow}>
                    <View style={[styles.iconBox, dk.soft]}>
                      <Ionicons name="laptop-outline" size={20} color={dk.primary ? '#93C5FD' : colors.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text variant="titleSmall" style={[styles.title, dk.text]}>
                        {name}
                      </Text>
                      <Text variant="bodySmall" style={[styles.meta, dk.muted]}>
                        {[asset.category, asset.model].filter(Boolean).join(' • ') || 'Company Asset'}
                      </Text>
                    </View>
                  </View>
                  {asset.status ? (
                    <Chip compact style={[styles.chip, dk.soft]} textStyle={[styles.chipText, dk.primary]}>
                      {asset.status}
                    </Chip>
                  ) : null}
                </View>

                <View style={styles.metaRow}>
                  {asset.serialNumber ? (
                    <Text variant="bodySmall" style={[styles.meta, dk.muted]}>
                      S/N: {asset.serialNumber}
                    </Text>
                  ) : null}
                  {asset.condition ? (
                    <Text variant="bodySmall" style={[styles.meta, dk.muted]}>
                      • Condition: {asset.condition}
                    </Text>
                  ) : null}
                  {asset.assignedDate ? (
                    <Text variant="bodySmall" style={[styles.meta, dk.muted]}>
                      • Assigned: {asset.assignedDate}
                    </Text>
                  ) : null}
                </View>
              </Surface>
            </TouchableOpacity>
          );
        })
      )}

      <Portal>
        <Dialog
          visible={Boolean(selected)}
          onDismiss={() => setSelected(null)}
          style={{ borderRadius: radius.lg, backgroundColor: dk.soft ? '#0F172A' : '#FFFFFF' }}
        >
          <Dialog.Title style={[{ fontWeight: '700', color: colors.text }, dk.text]}>
            {selected?.assetName || selected?.name || 'Asset Details'}
          </Dialog.Title>
          <Dialog.Content style={{ gap: 8 }}>
            {selected?.serialNumber ? (
              <Text variant="bodySmall" style={[styles.meta, dk.muted]}>
                Serial Number: {selected.serialNumber}
              </Text>
            ) : null}
            {selected?.condition ? (
              <Text variant="bodySmall" style={[styles.meta, dk.muted]}>
                Condition: {selected.condition}
              </Text>
            ) : null}
            {selected?.assignedDate ? (
              <Text variant="bodySmall" style={[styles.meta, dk.muted]}>
                Assigned Date: {selected.assignedDate}
              </Text>
            ) : null}
            <TextInput
              mode="outlined"
              dense
              label="Issue / Request Note"
              value={actionNote}
              onChangeText={setActionNote}
              style={{ backgroundColor: dk.input ? '#0F172A' : '#FFFFFF', marginTop: 6 }}
              outlineStyle={{ borderColor: dk.soft ? '#334155' : undefined }}
            />
            {actionDone ? (
              <Text variant="bodySmall" style={{ color: dk.success ? '#6EE7B7' : '#059669', fontWeight: '600' }}>
                {actionDone}
              </Text>
            ) : null}
          </Dialog.Content>
          <Dialog.Actions style={{ flexWrap: 'wrap', gap: 6 }}>
            <Button
              compact
              mode="outlined"
              loading={submitting}
              disabled={submitting}
              onPress={() => handleAssetAction('Report Issue')}
            >
              Report Issue
            </Button>
            <Button
              compact
              mode="outlined"
              loading={submitting}
              disabled={submitting}
              onPress={() => handleAssetAction('Request Replacement')}
            >
              Replace
            </Button>
            <Button
              compact
              mode="contained"
              loading={submitting}
              disabled={submitting}
              onPress={() => handleAssetAction('Return Asset')}
            >
              Return
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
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
  titleRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: colors.text, fontWeight: '700' },
  meta: { color: colors.textMuted, marginTop: 2 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  chip: { backgroundColor: '#EFF6FF' },
  chipText: { color: colors.primary, fontSize: 11, fontWeight: '600' },
  mutedText: { color: colors.textMuted, textAlign: 'center' },
  errorText: { color: colors.danger, textAlign: 'center' },
});
