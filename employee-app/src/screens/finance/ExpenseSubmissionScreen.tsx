import React, { useState } from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useAppTheme } from '../../context/ThemeContext';
import { apiClient, getEmployeeCode } from '../../config/api';

const CATEGORIES = ['Travel Expense', 'Food & Meals', 'Hotel / Accommodation', 'Internet / Mobile'];

const CATEGORY_META: Record<string, { icon: keyof typeof Ionicons.glyphMap; color: string; bg: string; darkBg: string }> = {
  'Travel Expense': { icon: 'car-outline', color: '#2563EB', bg: '#EFF6FF', darkBg: '#172554' },
  'Food & Meals': { icon: 'restaurant-outline', color: '#D97706', bg: '#FFFBEB', darkBg: '#3A2505' },
  'Hotel / Accommodation': { icon: 'bed-outline', color: '#7C3AED', bg: '#F5F3FF', darkBg: '#2E1065' },
  'Internet / Mobile': { icon: 'wifi-outline', color: '#059669', bg: '#ECFDF5', darkBg: '#052E2B' },
};

export default function ExpenseSubmissionScreen({ onBack }: { onBack?: () => void }) {
  const empCode = getEmployeeCode();
  const { isDark } = useAppTheme();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [receiptUri, setReceiptUri] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const handlePickReceipt = async () => {
    try {
      const picker = await import('expo-image-picker');
      const perm = await picker.requestMediaLibraryPermissionsAsync();
      if (perm.status !== 'granted') return;
      const res = await picker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.5,
        base64: true,
      });
      if (!res.canceled && res.assets?.[0]) {
        const a = res.assets[0];
        setReceiptUri(a.base64 ? `data:image/jpeg;base64,${a.base64}` : a.uri);
      }
    } catch {}
  };

  const handleSubmit = async () => {
    setError('');
    setDone(false);
    if (!title.trim() || !amount.trim()) {
      setError('Title and Amount are required');
      return;
    }
    setLoading(true);
    try {
      const res = await apiClient.post('/operations/expenses', {
        employeeCode: empCode,
        title: title.trim(),
        category,
        amount: Number(amount),
        description: notes.trim(),
        receiptUrl: receiptUri || undefined,
      });
      const data = res.data;
      if (!data?.success) {
        throw new Error(data?.message || 'Failed to submit claim');
      }
      setDone(true);
      setTitle('');
      setAmount('');
      setNotes('');
    } catch (err: any) {
      setError(err.message || 'Unable to submit claim');
    } finally {
      setLoading(false);
    }
  };

  const selectedMeta = CATEGORY_META[category] || CATEGORY_META[CATEGORIES[0]];
  const amountValue = Number(amount);
  const amountPreview = amount.trim() && !Number.isNaN(amountValue) ? `₹${amountValue}` : '₹0';

  return (
    <ScreenShell title="Submit Expense" subtitle="Upload bill & claim reimbursement" onBack={onBack}>
      <Card style={{ ...styles.heroCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
        <View style={styles.heroTop}>
          <View style={[styles.heroIcon, { backgroundColor: isDark ? selectedMeta.darkBg : selectedMeta.bg }]}>
            <Ionicons name={selectedMeta.icon} size={24} color={isDark ? '#E2E8F0' : selectedMeta.color} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroEyebrow, isDark && { color: '#93C5FD' }]}>EXPENSE CLAIM</Text>
            <Text style={[styles.heroTitle, isDark && { color: '#F8FAFC' }]}>Submit a reimbursement</Text>
            <Text style={[styles.heroSub, isDark && { color: '#94A3B8' }]}>
              Add expense details, attach your bill, and send it for approval.
            </Text>
          </View>
        </View>

        <View style={styles.heroStats}>
          <View style={[styles.heroStat, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.heroStatLabel, isDark && { color: '#94A3B8' }]}>Category</Text>
            <Text style={[styles.heroStatValue, isDark && { color: '#F1F5F9' }]} numberOfLines={1}>{category}</Text>
          </View>
          <View style={[styles.heroStat, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.heroStatLabel, isDark && { color: '#94A3B8' }]}>Amount</Text>
            <Text style={[styles.heroStatValue, { color: isDark ? '#93C5FD' : colors.primary }]} numberOfLines={1}>{amountPreview}</Text>
          </View>
          <View style={[styles.heroStat, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.heroStatLabel, isDark && { color: '#94A3B8' }]}>Receipt</Text>
            <Text style={[styles.heroStatValue, { color: receiptUri ? (isDark ? '#6EE7B7' : '#059669') : (isDark ? '#CBD5E1' : colors.textMuted) }]} numberOfLines={1}>
              {receiptUri ? 'Attached' : 'Optional'}
            </Text>
          </View>
        </View>
      </Card>

      <Card style={{ ...styles.card, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
        <View style={styles.sectionHead}>
          <View style={[styles.sectionIcon, isDark && { backgroundColor: '#172554' }]}>
            <Ionicons name="create-outline" size={18} color={isDark ? '#93C5FD' : colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.sectionTitle, isDark && { color: '#F1F5F9' }]}>Claim Details</Text>
            <Text style={[styles.sectionSub, isDark && { color: '#94A3B8' }]}>Enter the expense information clearly for faster approval.</Text>
          </View>
        </View>

        <View style={styles.field}>
          <View style={styles.fieldLabelRow}>
            <Ionicons name="pricetag-outline" size={14} color={isDark ? '#93C5FD' : colors.primary} />
            <Text style={[styles.fieldLabel, isDark && { color: '#CBD5E1' }]}>Expense Title *</Text>
          </View>
          <TextInput
            mode="outlined"
            label="Expense Title *"
            value={title}
            onChangeText={setTitle}
            placeholder="e.g., Client Visit Cab"
            outlineColor={isDark ? '#334155' : '#CBD5E1'}
            activeOutlineColor={colors.primary}
            textColor={isDark ? '#F8FAFC' : colors.text}
            placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
            style={[styles.input, isDark && { backgroundColor: '#111C30' }]}
            outlineStyle={styles.outline}
          />
        </View>

        <View style={styles.field}>
          <View style={styles.fieldLabelRow}>
            <Ionicons name="grid-outline" size={14} color={isDark ? '#93C5FD' : colors.primary} />
            <Text style={[styles.fieldLabel, isDark && { color: '#CBD5E1' }]}>Expense Category</Text>
          </View>
          <View style={styles.chipWrap}>
            {CATEGORIES.map((c) => {
              const meta = CATEGORY_META[c];
              const active = category === c;
              return (
                <TouchableOpacity
                  key={c}
                  activeOpacity={0.8}
                  onPress={() => setCategory(c)}
                  style={[
                    styles.chip,
                    isDark && { backgroundColor: '#111C30', borderColor: '#24324A' },
                    active && { backgroundColor: isDark ? '#172554' : '#EFF6FF', borderColor: isDark ? '#60A5FA' : '#93C5FD' },
                  ]}
                >
                  <Ionicons
                    name={meta.icon}
                    size={14}
                    color={active ? (isDark ? '#93C5FD' : colors.primary) : (isDark ? '#94A3B8' : colors.textSecondary)}
                  />
                  <Text style={[styles.chipText, isDark && { color: '#CBD5E1' }, active && styles.chipTextActive, active && isDark && { color: '#BFDBFE' }]}>
                    {c}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.field}>
          <View style={styles.fieldLabelRow}>
            <Ionicons name="cash-outline" size={14} color={isDark ? '#93C5FD' : colors.primary} />
            <Text style={[styles.fieldLabel, isDark && { color: '#CBD5E1' }]}>Amount (₹) *</Text>
          </View>
          <TextInput
            mode="outlined"
            label="Amount (₹) *"
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            placeholder="0"
            outlineColor={isDark ? '#334155' : '#CBD5E1'}
            activeOutlineColor={colors.primary}
            textColor={isDark ? '#F8FAFC' : colors.text}
            placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
            style={[styles.input, isDark && { backgroundColor: '#111C30' }]}
            outlineStyle={styles.outline}
            left={<TextInput.Affix text="₹" textStyle={{ color: isDark ? '#94A3B8' : colors.textMuted, fontWeight: '700' }} />}
          />
        </View>

        <View style={styles.field}>
          <View style={styles.fieldLabelRow}>
            <Ionicons name="document-text-outline" size={14} color={isDark ? '#93C5FD' : colors.primary} />
            <Text style={[styles.fieldLabel, isDark && { color: '#CBD5E1' }]}>Description / Bill Reference</Text>
          </View>
          <TextInput
            mode="outlined"
            label="Description / Bill Reference"
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={4}
            placeholder="Add bill number, trip details, or a short note..."
            outlineColor={isDark ? '#334155' : '#CBD5E1'}
            activeOutlineColor={colors.primary}
            textColor={isDark ? '#F8FAFC' : colors.text}
            placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
            style={[styles.input, styles.notesInput, isDark && { backgroundColor: '#111C30' }]}
            outlineStyle={styles.outline}
          />
        </View>
      </Card>

      <Card style={{ ...styles.card, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
        <View style={styles.sectionHead}>
          <View style={[styles.sectionIcon, { backgroundColor: isDark ? '#052E2B' : '#ECFDF5' }]}>
            <Ionicons name="receipt-outline" size={18} color={isDark ? '#6EE7B7' : '#059669'} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.sectionTitle, isDark && { color: '#F1F5F9' }]}>Receipt / Bill</Text>
            <Text style={[styles.sectionSub, isDark && { color: '#94A3B8' }]}>Attach a clear photo of the bill for reimbursement.</Text>
          </View>
          {receiptUri ? (
            <View style={[styles.attachedPill, isDark && { backgroundColor: '#052E2B', borderColor: '#134E4A' }]}>
              <Ionicons name="checkmark-circle" size={13} color={isDark ? '#6EE7B7' : '#059669'} />
              <Text style={[styles.attachedPillText, isDark && { color: '#6EE7B7' }]}>Attached</Text>
            </View>
          ) : null}
        </View>

        {receiptUri ? (
          <View style={[styles.receiptPreviewWrap, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Image source={{ uri: receiptUri }} style={styles.receiptPreview} resizeMode="cover" />
            <View style={styles.receiptPreviewFooter}>
              <View style={styles.receiptPreviewInfo}>
                <Ionicons name="image-outline" size={16} color={isDark ? '#93C5FD' : colors.primary} />
                <Text style={[styles.receiptPreviewText, isDark && { color: '#CBD5E1' }]}>Bill image ready to submit</Text>
              </View>
              <TouchableOpacity onPress={() => setReceiptUri('')} activeOpacity={0.75} style={styles.removeBtn}>
                <Ionicons name="trash-outline" size={15} color={isDark ? '#FCA5A5' : '#DC2626'} />
                <Text style={[styles.removeBtnText, isDark && { color: '#FCA5A5' }]}>Remove</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <TouchableOpacity
            activeOpacity={0.82}
            onPress={handlePickReceipt}
            style={[styles.uploadBox, isDark && { backgroundColor: '#111C30', borderColor: '#334155' }]}
          >
            <View style={[styles.uploadIcon, isDark && { backgroundColor: '#172554' }]}>
              <Ionicons name="cloud-upload-outline" size={24} color={isDark ? '#93C5FD' : colors.primary} />
            </View>
            <Text style={[styles.uploadTitle, isDark && { color: '#F1F5F9' }]}>Attach Bill / Receipt</Text>
            <Text style={[styles.uploadSub, isDark && { color: '#94A3B8' }]}>Tap to choose an image from your gallery</Text>
          </TouchableOpacity>
        )}

        <Button
          mode={receiptUri ? 'outlined' : 'contained'}
          icon={receiptUri ? 'image-edit-outline' : 'paperclip'}
          onPress={handlePickReceipt}
          style={[styles.attachBtn, receiptUri && isDark && { borderColor: '#334155' }]}
          contentStyle={styles.attachBtnContent}
          textColor={receiptUri ? (isDark ? '#CBD5E1' : colors.navy) : undefined}
        >
          {receiptUri ? 'Change Bill / Receipt' : 'Choose Receipt Image'}
        </Button>
      </Card>

      {error ? (
        <View style={[styles.feedbackBox, { backgroundColor: isDark ? '#450A0A' : '#FEF2F2', borderColor: isDark ? '#7F1D1D' : '#FECACA' }]}>
          <Ionicons name="alert-circle-outline" size={18} color={isDark ? '#FCA5A5' : colors.danger} />
          <Text style={[styles.feedbackText, { color: isDark ? '#FCA5A5' : colors.danger }]}>{error}</Text>
        </View>
      ) : null}

      {done ? (
        <View style={[styles.feedbackBox, { backgroundColor: isDark ? '#052E2B' : '#ECFDF5', borderColor: isDark ? '#134E4A' : '#A7F3D0' }]}>
          <Ionicons name="checkmark-circle" size={18} color={isDark ? '#6EE7B7' : colors.success} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.successTitle, { color: isDark ? '#D1FAE5' : '#065F46' }]}>Claim submitted</Text>
            <Text style={[styles.feedbackText, { color: isDark ? '#A7F3D0' : colors.success }]}>Expense claim submitted for approval.</Text>
          </View>
        </View>
      ) : null}

      <Button
        mode="contained"
        loading={loading}
        disabled={loading}
        onPress={handleSubmit}
        style={styles.btn}
        contentStyle={styles.btnContent}
        labelStyle={styles.btnLabel}
        icon="send-outline"
      >
        {loading ? 'Submitting...' : 'Submit Claim'}
      </Button>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  heroCard: { padding: 18, borderRadius: 22, gap: 16, borderWidth: 1, borderColor: '#E2E8F0' },
  heroTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  heroIcon: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  heroEyebrow: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  heroTitle: { color: colors.navy, fontSize: 22, fontWeight: '900', marginTop: 4, letterSpacing: -0.4 },
  heroSub: { color: colors.textSecondary, fontSize: 12, marginTop: 6, lineHeight: 18, fontWeight: '500' },
  heroStats: { flexDirection: 'row', gap: 10 },
  heroStat: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 10,
    gap: 4,
  },
  heroStatLabel: { color: colors.textMuted, fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.3 },
  heroStatValue: { color: colors.text, fontSize: 12, fontWeight: '800' },

  card: { gap: 16, borderRadius: 22, padding: 18, borderWidth: 1, borderColor: '#E2E8F0' },
  sectionHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  sectionIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { color: colors.navy, fontWeight: '900', fontSize: 16 },
  sectionSub: { color: colors.textSecondary, fontSize: 12, marginTop: 4, lineHeight: 18 },

  field: { gap: 8 },
  fieldLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  fieldLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '800' },
  input: { backgroundColor: colors.surface },
  notesInput: { minHeight: 100 },
  outline: { borderRadius: 12 },

  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  chipText: { fontSize: 12, color: colors.textSecondary, fontWeight: '600' },
  chipTextActive: { color: colors.primary, fontWeight: '800' },

  attachedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  attachedPillText: { color: '#059669', fontSize: 10, fontWeight: '800' },
  receiptPreviewWrap: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  receiptPreview: { width: '100%', height: 180, backgroundColor: '#E2E8F0' },
  receiptPreviewFooter: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  receiptPreviewInfo: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  receiptPreviewText: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  removeBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 4, paddingHorizontal: 2 },
  removeBtnText: { color: '#DC2626', fontSize: 12, fontWeight: '800' },
  uploadBox: {
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderStyle: 'dashed',
    borderRadius: 18,
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    gap: 8,
  },
  uploadIcon: { width: 52, height: 52, borderRadius: 16, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  uploadTitle: { color: colors.navy, fontSize: 15, fontWeight: '800' },
  uploadSub: { color: colors.textSecondary, fontSize: 12, fontWeight: '500', textAlign: 'center' },
  attachBtn: { borderRadius: 14 },
  attachBtnContent: { height: 46 },

  feedbackBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 14, borderRadius: 14, borderWidth: 1 },
  feedbackText: { fontSize: 13, fontWeight: '700', flex: 1, lineHeight: 18 },
  successTitle: { fontSize: 14, fontWeight: '900', marginBottom: 2 },
  btn: { borderRadius: 14, marginTop: 2 },
  btnContent: { height: 50 },
  btnLabel: { fontSize: 14, fontWeight: '800' },
});
