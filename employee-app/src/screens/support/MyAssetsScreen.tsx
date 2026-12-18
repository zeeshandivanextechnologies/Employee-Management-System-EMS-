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

function assetIcon(asset: AssetItem) {
  const key = `${asset.category || ''} ${asset.name || ''} ${asset.assetName || ''}`.toLowerCase();
  if (key.includes('phone') || key.includes('mobile')) return 'phone-portrait-outline';
  if (key.includes('laptop')) return 'laptop-outline';
  if (key.includes('desktop') || key.includes('pc') || key.includes('monitor')) return 'desktop-outline';
  if (key.includes('printer')) return 'print-outline';
  if (key.includes('card') || key.includes('id')) return 'card-outline';
  if (key.includes('vehicle') || key.includes('car')) return 'car-outline';
  if (key.includes('tablet') || key.includes('ipad')) return 'tablet-portrait-outline';
  return 'cube-outline';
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
      <View style={[styles.heroPanel, dk.soft && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
        <View style={styles.heroTop}>
          <View style={[styles.heroIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
            <Ionicons name="cube-outline" size={22} color={dk.primary ? '#93C5FD' : colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroEyebrow, dk.primary]}>ASSET INVENTORY</Text>
            <Text style={[styles.heroTitle, dk.text]}>My assigned assets</Text>
            <Text style={[styles.heroSub, dk.muted]}>Track devices, condition and raise IT requests.</Text>
          </View>
        </View>
        <View style={styles.summaryRow}>
          <View style={[styles.summaryTile, dk.soft && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.summaryVal, dk.text]}>{assets.length}</Text>
            <Text style={[styles.summaryLabel, dk.muted]}>Total</Text>
          </View>
          <View style={[styles.summaryTile, dk.soft && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.summaryVal, { color: dk.success ? '#6EE7B7' : colors.success }]}>
              {assets.filter((a) => (a.status || '').toLowerCase() === 'assigned' || (a.status || '').toLowerCase() === 'active').length}
            </Text>
            <Text style={[styles.summaryLabel, dk.muted]}>Active</Text>
          </View>
          <View style={[styles.summaryTile, dk.soft && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.summaryVal, { color: dk.warning ? '#FCD34D' : colors.warning }]}>
              {assets.filter((a) => ['repair', 'issue', 'damaged'].some((k) => (a.status || '').toLowerCase().includes(k) || (a.condition || '').toLowerCase().includes(k))).length}
            </Text>
            <Text style={[styles.summaryLabel, dk.muted]}>Attention</Text>
          </View>
        </View>
      </View>

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={dk.primary ? '#93C5FD' : colors.primary} />
          <Text style={[styles.mutedText, dk.muted]}>Loading assigned assets...</Text>
        </View>
      ) : error ? (
        <Card style={styles.emptyCard}>
          <View style={[styles.emptyIcon, dk.soft && { backgroundColor: '#3A1215' }]}>
            <Ionicons name="alert-circle-outline" size={28} color={dk.danger ? '#FCA5A5' : colors.danger} />
          </View>
          <Text style={[styles.errorText, dk.danger]}>{error}</Text>
        </Card>
      ) : assets.length === 0 ? (
        <Card style={styles.emptyCard}>
          <View style={[styles.emptyIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
            <Ionicons name="laptop-outline" size={30} color={dk.primary ? '#93C5FD' : colors.textMuted} />
          </View>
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
                    <View style={[styles.iconBox, dk.soft && { backgroundColor: '#1E3A8A' }]}>
                      <Ionicons name={assetIcon(asset) as any} size={20} color={dk.primary ? '#93C5FD' : colors.primary} />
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
                    <View style={styles.metaItem}>
                      <Ionicons name="barcode-outline" size={13} color={dk.primary ? '#93C5FD' : colors.textMuted} />
                      <Text variant="bodySmall" style={[styles.meta, dk.muted]}>S/N: {asset.serialNumber}</Text>
                    </View>
                  ) : null}
                  {asset.condition ? (
                    <View style={styles.metaItem}>
                      <Ionicons name="shield-checkmark-outline" size={13} color={dk.primary ? '#93C5FD' : colors.textMuted} />
                      <Text variant="bodySmall" style={[styles.meta, dk.muted]}>Condition: {asset.condition}</Text>
                    </View>
                  ) : null}
                  {asset.assignedDate ? (
                    <View style={styles.metaItem}>
                      <Ionicons name="calendar-outline" size={13} color={dk.primary ? '#93C5FD' : colors.textMuted} />
                      <Text variant="bodySmall" style={[styles.meta, dk.muted]}>Assigned: {asset.assignedDate}</Text>
                    </View>
                  ) : null}
                </View>

                <View style={styles.cardFoot}>
                  <Text style={[styles.tapHint, dk.muted]}>Tap to report issue or request action</Text>
                  <Ionicons name="chevron-forward" size={15} color={dk.primary ? '#93C5FD' : colors.textMuted} />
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
          style={{ borderRadius: 20, backgroundColor: dk.soft ? '#0F172A' : '#FFFFFF' }}
        >
          <Dialog.Title style={[{ fontWeight: '700', color: colors.text }, dk.text]}>
            <View style={styles.dialogTitleRow}>
              <View style={[styles.dialogIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
                <Ionicons name={selected ? (assetIcon(selected) as any) : 'cube-outline'} size={18} color={dk.primary ? '#93C5FD' : colors.primary} />
              </View>
              <Text style={[styles.dialogTitleText, dk.text]} numberOfLines={2}>
                {selected?.assetName || selected?.name || 'Asset Details'}
              </Text>
            </View>
          </Dialog.Title>
          <Dialog.Content style={{ gap: 10 }}>
            <View style={[styles.dialogMetaBox, dk.soft && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
              {selected?.serialNumber ? (
                <View style={styles.dialogMetaRow}>
                  <Ionicons name="barcode-outline" size={14} color={dk.primary ? '#93C5FD' : colors.textMuted} />
                  <Text variant="bodySmall" style={[styles.dialogMetaText, dk.muted]}>
                    Serial Number: {selected.serialNumber}
                  </Text>
                </View>
              ) : null}
              {selected?.condition ? (
                <View style={styles.dialogMetaRow}>
                  <Ionicons name="shield-checkmark-outline" size={14} color={dk.primary ? '#93C5FD' : colors.textMuted} />
                  <Text variant="bodySmall" style={[styles.dialogMetaText, dk.muted]}>
                    Condition: {selected.condition}
                  </Text>
                </View>
              ) : null}
              {selected?.assignedDate ? (
                <View style={styles.dialogMetaRow}>
                  <Ionicons name="calendar-outline" size={14} color={dk.primary ? '#93C5FD' : colors.textMuted} />
                  <Text variant="bodySmall" style={[styles.dialogMetaText, dk.muted]}>
                    Assigned Date: {selected.assignedDate}
                  </Text>
                </View>
              ) : null}
              {!selected?.serialNumber && !selected?.condition && !selected?.assignedDate ? (
                <Text variant="bodySmall" style={[styles.dialogMetaText, dk.muted]}>No extra asset details available.</Text>
              ) : null}
            </View>

            <TextInput
              mode="outlined"
              dense
              label="Issue / Request Note"
              value={actionNote}
              onChangeText={setActionNote}
              left={<TextInput.Icon icon="note-text-outline" />}
              style={{ backgroundColor: dk.input ? '#0F172A' : '#FFFFFF', marginTop: 2 }}
              outlineStyle={{ borderRadius: 12, borderColor: dk.soft ? '#334155' : undefined }}
            />
            {actionDone ? (
              <View style={[styles.successBox, dk.soft && { backgroundColor: '#052E2B', borderColor: '#134E4A' }]}>
                <Ionicons name="checkmark-circle" size={16} color={dk.success ? '#6EE7B7' : '#059669'} />
                <Text variant="bodySmall" style={{ color: dk.success ? '#6EE7B7' : '#059669', fontWeight: '700', flex: 1 }}>
                  {actionDone}
                </Text>
              </View>
            ) : null}
          </Dialog.Content>
          <Dialog.Actions style={{ flexWrap: 'wrap', gap: 6, paddingHorizontal: 16, paddingBottom: 14 }}>
            <Button
              compact
              mode="outlined"
              loading={submitting}
              disabled={submitting}
              onPress={() => handleAssetAction('Report Issue')}
              icon="alert-circle-outline"
              style={styles.dialogBtn}
            >
              Report Issue
            </Button>
            <Button
              compact
              mode="outlined"
              loading={submitting}
              disabled={submitting}
              onPress={() => handleAssetAction('Request Replacement')}
              icon="swap-horizontal"
              style={styles.dialogBtn}
            >
              Replace
            </Button>
            <Button
              compact
              mode="contained"
              loading={submitting}
              disabled={submitting}
              onPress={() => handleAssetAction('Return Asset')}
              icon="keyboard-return"
              style={styles.dialogBtn}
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
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroEyebrow: { color: colors.primary, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  heroTitle: { color: colors.navy, fontSize: 18, fontWeight: '900', marginTop: 3, letterSpacing: -0.2 },
  heroSub: { color: colors.textSecondary, fontSize: 12, marginTop: 4, lineHeight: 17 },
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

  centerBox: { paddingVertical: 48, alignItems: 'center', gap: 10 },
  emptyCard: { alignItems: 'center', paddingVertical: 32, gap: 8, borderRadius: 18 },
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
  titleRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: colors.text, fontWeight: '800' },
  meta: { color: colors.textMuted, marginTop: 2 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  chip: { backgroundColor: '#EFF6FF', borderRadius: 999 },
  chipText: { color: colors.primary, fontSize: 11, fontWeight: '700' },
  cardFoot: { marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#F1F5F9', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tapHint: { color: colors.textMuted, fontSize: 11, fontWeight: '600' },
  mutedText: { color: colors.textMuted, textAlign: 'center' },
  errorText: { color: colors.danger, textAlign: 'center' },

  dialogTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dialogIcon: { width: 36, height: 36, borderRadius: 11, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  dialogTitleText: { color: colors.text, fontSize: 18, fontWeight: '800', flex: 1 },
  dialogMetaBox: { backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 12, gap: 8 },
  dialogMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dialogMetaText: { color: colors.textMuted, flex: 1 },
  successBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#ECFDF5', borderWidth: 1, borderColor: '#A7F3D0', borderRadius: 12, padding: 10 },
  dialogBtn: { borderRadius: 10 },
});
