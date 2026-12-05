import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Chip, SegmentedButtons, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';

const REQUEST_TYPES = [
  'Salary Certificate',
  'Employment Verification',
  'Personal Details Update',
  'Department / Manager Change',
  'General HR Query',
];

const INITIAL_REQUESTS = [
  {
    id: 'HR-1042',
    type: 'Salary Certificate',
    subject: 'Bank Loan Salary Certificate',
    date: '02 Dec 2026',
    status: 'Approved',
  },
  {
    id: 'HR-1038',
    type: 'Employment Verification',
    subject: 'Visa Application Letter',
    date: '25 Nov 2026',
    status: 'In Review',
  },
];

export default function HRRequestsScreen({ onBack }: { onBack?: () => void }) {
  const [tab, setTab] = useState('history');
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [selectedType, setSelectedType] = useState(REQUEST_TYPES[0]);
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');

  const handleSubmit = () => {
    if (!subject.trim()) return;
    setRequests((prev) => [
      {
        id: `HR-${Math.floor(1050 + Math.random() * 900)}`,
        type: selectedType,
        subject: subject.trim(),
        date: 'Today',
        status: 'Pending',
      },
      ...prev,
    ]);
    setSubject('');
    setDetails('');
    setTab('history');
  };

  return (
    <ScreenShell
      title="HR Requests"
      subtitle="Certificates, verifications & profile change requests"
      onBack={onBack}
    >
      <SegmentedButtons
        value={tab}
        onValueChange={setTab}
        buttons={[
          { value: 'history', label: 'My Requests' },
          { value: 'new', label: 'Raise Request' },
        ]}
      />

      {tab === 'new' ? (
        <Card style={styles.card}>
          <Text variant="titleSmall" style={styles.sectionTitle}>
            Request Category
          </Text>
          <View style={styles.chipWrap}>
            {REQUEST_TYPES.map((t) => (
              <Chip
                key={t}
                selected={selectedType === t}
                onPress={() => setSelectedType(t)}
                style={[styles.chip, selectedType === t && styles.chipActive]}
                textStyle={[styles.chipText, selectedType === t && styles.chipTextActive]}
              >
                {t}
              </Chip>
            ))}
          </View>

          <TextInput
            mode="outlined"
            label="Subject"
            value={subject}
            onChangeText={setSubject}
            placeholder="e.g., Need salary certificate for home loan"
            outlineStyle={styles.outline}
            style={styles.input}
          />
          <TextInput
            mode="outlined"
            label="Additional Details"
            value={details}
            onChangeText={setDetails}
            multiline
            numberOfLines={3}
            placeholder="Mention any specific format or deadline..."
            outlineStyle={styles.outline}
            style={styles.input}
          />
          <Button
            mode="contained"
            onPress={handleSubmit}
            style={styles.btn}
            contentStyle={styles.btnContent}
          >
            Submit HR Request
          </Button>
        </Card>
      ) : (
        requests.map((r) => (
          <Card key={r.id} style={styles.card}>
            <View style={styles.row}>
              <Text variant="labelSmall" style={styles.code}>
                {r.id} • {r.date}
              </Text>
              <Chip
                compact
                style={{
                  backgroundColor:
                    r.status === 'Approved'
                      ? colors.successLight
                      : r.status === 'In Review'
                      ? colors.warningLight
                      : colors.primaryLight,
                }}
                textStyle={{
                  fontSize: 11,
                  fontWeight: '700',
                  color:
                    r.status === 'Approved'
                      ? colors.success
                      : r.status === 'In Review'
                      ? colors.warning
                      : colors.primary,
                }}
              >
                {r.status}
              </Chip>
            </View>
            <Text variant="titleMedium" style={styles.title}>
              {r.subject}
            </Text>
            <Text variant="bodySmall" style={styles.meta}>
              Category: {r.type}
            </Text>
          </Card>
        ))
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12 },
  sectionTitle: { fontWeight: '800', color: colors.navy },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: colors.surfaceAlt },
  chipActive: { backgroundColor: colors.primaryLight },
  chipText: { fontSize: 12, color: colors.textSecondary },
  chipTextActive: { color: colors.primary, fontWeight: '700' },
  input: { backgroundColor: colors.surface },
  outline: { borderRadius: radius.md },
  btn: { borderRadius: radius.md, marginTop: 4 },
  btnContent: { height: 48 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  code: { color: colors.textMuted, fontWeight: '700' },
  title: { fontWeight: '800', color: colors.text },
  meta: { color: colors.textSecondary },
});
