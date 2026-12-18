import React, { useState } from 'react';
import { Image, Platform, StyleSheet, View } from 'react-native';
import { Button, Chip, HelperText, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { apiClient, getEmployeeCode } from '../../config/api';

const CATEGORIES = ['Travel Expense', 'Food & Meals', 'Hotel / Accommodation', 'Internet / Mobile'];

export default function ExpenseSubmissionScreen({ onBack }: { onBack?: () => void }) {
  const empCode = getEmployeeCode();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [receiptUri, setReceiptUri] = useState('');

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
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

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

  return (
    <ScreenShell title="Submit Expense" subtitle="Upload bill & claim reimbursement" onBack={onBack}>
      <Card style={styles.card}>
        <TextInput
          mode="outlined"
          label="Expense Title *"
          value={title}
          onChangeText={setTitle}
          placeholder="e.g., Client Visit Cab"
          outlineStyle={styles.outline}
          style={styles.input}
        />
        <Text variant="titleSmall" style={styles.label}>
          Expense Category
        </Text>
        <View style={styles.chipWrap}>
          {CATEGORIES.map((c) => (
            <Chip
              key={c}
              selected={category === c}
              onPress={() => setCategory(c)}
              style={[styles.chip, category === c && styles.chipActive]}
              textStyle={[styles.chipText, category === c && styles.chipTextActive]}
            >
              {c}
            </Chip>
          ))}
        </View>
        <TextInput
          mode="outlined"
          label="Amount (₹) *"
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
          outlineStyle={styles.outline}
          style={styles.input}
        />
        <TextInput
          mode="outlined"
          label="Description / Bill Reference"
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={3}
          outlineStyle={styles.outline}
          style={styles.input}
        />
        {error ? (
          <HelperText type="error" visible={Boolean(error)} style={{ paddingHorizontal: 0 }}>
            {error}
          </HelperText>
        ) : null}
        {done ? (
          <View style={styles.successBox}>
            <Text style={styles.successText}>✓ Expense claim submitted for approval</Text>
          </View>
        ) : null}
        {receiptUri ? (
          <Image source={{ uri: receiptUri }} style={{ width: '100%', height: 110, borderRadius: radius.md, marginBottom: 8 }} resizeMode="cover" />
        ) : null}
        <Button mode="outlined" icon="paperclip" onPress={handlePickReceipt} style={{ borderRadius: radius.md, marginBottom: 8 }}>
          {receiptUri ? 'Change Bill / Receipt' : 'Attach Bill / Receipt'}
        </Button>
        <Button
          mode="contained"
          loading={loading}
          disabled={loading}
          onPress={handleSubmit}
          style={styles.btn}
          contentStyle={styles.btnContent}
        >
          {loading ? 'Submitting...' : 'Submit Claim'}
        </Button>
      </Card>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 16,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  label: { fontWeight: '800', color: colors.navy },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: colors.surfaceAlt, borderRadius: 999 },
  chipActive: { backgroundColor: '#EEF2FF', borderWidth: 1, borderColor: '#C7D2FE', borderRadius: 999 },
  chipText: { fontSize: 12, color: colors.textSecondary },
  chipTextActive: { color: colors.primary, fontWeight: '700' },
  input: { backgroundColor: colors.surface },
  outline: { borderRadius: 12 },
  successBox: { backgroundColor: colors.successLight, padding: 12, borderRadius: 12 },
  successText: { color: colors.success, fontWeight: '800', fontSize: 13 },
  btn: { borderRadius: 14, marginTop: 4 },
  btnContent: { height: 50 },
});
