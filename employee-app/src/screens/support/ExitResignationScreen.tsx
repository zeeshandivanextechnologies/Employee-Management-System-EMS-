import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Chip, SegmentedButtons, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';

const EXIT_CHECKLIST = [
  { label: 'Knowledge Transfer (KT) Handover', status: 'Pending' },
  { label: 'IT Asset Return (Laptop & Access Card)', status: 'Pending' },
  { label: 'Manager & Department Clearance', status: 'Pending' },
  { label: 'Exit Interview', status: 'Pending' },
  { label: 'Full & Final (F&F) Settlement', status: 'Pending' },
];

export default function ExitResignationScreen({ onBack }: { onBack?: () => void }) {
  const [tab, setTab] = useState('apply');
  const [reason, setReason] = useState('');
  const [lastDay, setLastDay] = useState('');
  const [submitted, setSubmitted] = useState(false);

  return (
    <ScreenShell
      title="Exit & Resignation"
      subtitle="Resignation, notice period & clearance checklist"
      onBack={onBack}
    >
      <SegmentedButtons
        value={tab}
        onValueChange={setTab}
        buttons={[
          { value: 'apply', label: 'Resignation' },
          { value: 'checklist', label: 'Exit Checklist' },
        ]}
      />

      {tab === 'apply' ? (
        <Card style={styles.card}>
          <View style={styles.row}>
            <Text variant="titleSmall" style={styles.sectionTitle}>
              Notice Period
            </Text>
            <Chip compact style={styles.chip} textStyle={styles.chipText}>
              60 Days Standard
            </Chip>
          </View>

          {submitted ? (
            <View style={styles.successBox}>
              <Text variant="titleSmall" style={styles.successTitle}>
                Resignation Submitted
              </Text>
              <Text variant="bodySmall" style={styles.meta}>
                Status: Pending Manager &amp; HR Approval
                {lastDay ? ` • Requested LWD: ${lastDay}` : ''}
              </Text>
            </View>
          ) : (
            <>
              <TextInput
                mode="outlined"
                label="Requested Last Working Day"
                value={lastDay}
                onChangeText={setLastDay}
                placeholder="YYYY-MM-DD"
                outlineStyle={styles.outline}
                style={styles.input}
              />
              <TextInput
                mode="outlined"
                label="Reason for Resignation"
                value={reason}
                onChangeText={setReason}
                multiline
                numberOfLines={3}
                placeholder="Share your reason..."
                outlineStyle={styles.outline}
                style={styles.input}
              />
              <Button
                mode="contained"
                buttonColor={colors.danger}
                onPress={() => {
                  if (reason.trim()) setSubmitted(true);
                }}
                style={styles.btn}
                contentStyle={styles.btnContent}
              >
                Submit Resignation
              </Button>
            </>
          )}
        </Card>
      ) : (
        <Card style={styles.card}>
          <Text variant="titleSmall" style={styles.sectionTitle}>
            Clearance &amp; F&amp;F Checklist
          </Text>
          {EXIT_CHECKLIST.map((item) => (
            <View key={item.label} style={styles.checkRow}>
              <Text variant="bodyMedium" style={styles.checkLabel}>
                {item.label}
              </Text>
              <Chip compact style={styles.pendingChip} textStyle={styles.pendingText}>
                {item.status}
              </Chip>
            </View>
          ))}
        </Card>
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontWeight: '800', color: colors.navy },
  chip: { backgroundColor: colors.primaryLight },
  chipText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  input: { backgroundColor: colors.surface },
  outline: { borderRadius: radius.md },
  btn: { borderRadius: radius.md, marginTop: 4 },
  btnContent: { height: 48 },
  successBox: {
    backgroundColor: colors.warningLight,
    padding: 14,
    borderRadius: radius.md,
    gap: 4,
  },
  successTitle: { color: colors.warning, fontWeight: '800' },
  meta: { color: colors.textSecondary },
  checkRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  checkLabel: { flex: 1, color: colors.text, fontWeight: '600' },
  pendingChip: { backgroundColor: colors.surfaceAlt },
  pendingText: { fontSize: 11, color: colors.textSecondary, fontWeight: '700' },
});
