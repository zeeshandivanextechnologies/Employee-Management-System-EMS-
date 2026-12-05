import React, { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Button, Chip, HelperText, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';

const API_BASE =
  Platform.OS === 'web' ? 'http://localhost:5000/api/v1' : 'http://192.168.1.4:5000/api/v1';

const CATEGORIES = ['Travel Expense', 'Food & Meals', 'Hotel / Accommodation', 'Internet / Mobile'];

export default function ExpenseSubmissionScreen({ onBack }: { onBack?: () => void }) {
  const empCode = (globalThis as any).__emsEmployeeCode || 'EMP001';
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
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
      const res = await fetch(`${API_BASE}/operations/expenses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeCode: empCode,
          title: title.trim(),
          category,
          amount: Number(amount),
          description: notes.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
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
  card: { gap: 14 },
  label: { fontWeight: '800', color: colors.navy },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: colors.surfaceAlt },
  chipActive: { backgroundColor: colors.primaryLight },
  chipText: { fontSize: 12, color: colors.textSecondary },
  chipTextActive: { color: colors.primary, fontWeight: '700' },
  input: { backgroundColor: colors.surface },
  outline: { borderRadius: radius.md },
  successBox: { backgroundColor: colors.successLight, padding: 12, borderRadius: radius.md },
  successText: { color: colors.success, fontWeight: '800', fontSize: 13 },
  btn: { borderRadius: radius.md, marginTop: 4 },
  btnContent: { height: 48 },
});
