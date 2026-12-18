import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Chip, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useAppTheme } from '../../context/ThemeContext';
import { apiClient, getEmployeeCode } from '../../config/api';

const CATEGORIES = ['IT Support', 'Hardware', 'Software License', 'HR Query'];

export default function RaiseTicketScreen({ onBack }: { onBack?: () => void }) {
  const empCode = getEmployeeCode();
  const { isDark } = useAppTheme();
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [subject, setSubject] = useState('');
  const [desc, setDesc] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async () => {
    if (!subject.trim()) return;
    setSubmitting(true);
    try {
      const res = await apiClient.post('/support/tickets', {
        employeeCode: empCode,
        category,
        subject: subject.trim(),
        description: desc.trim(),
      });
      if (res.status >= 200 && res.status < 300) {
        setDone(true);
        setSubject('');
        setDesc('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenShell title="Raise Ticket" subtitle="Submit IT or HR support request" onBack={onBack}>
      <Card style={{ ...styles.heroCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
        <View style={styles.heroTop}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroEyebrow, isDark && { color: '#93C5FD' }]}>SUPPORT REQUEST</Text>
            <Text style={[styles.heroTitle, isDark && { color: '#F8FAFC' }]}>Raise a ticket</Text>
            <Text style={[styles.heroSub, isDark && { color: '#94A3B8' }]}>
              Tell us what you need help with — we'll take it from there.
            </Text>
          </View>
          <View style={[styles.heroIcon, isDark && { backgroundColor: '#172554' }]}>
            <Ionicons name="ticket-outline" size={24} color={isDark ? '#93C5FD' : colors.primary} />
          </View>
        </View>
      </Card>

      <Card style={{ ...styles.card, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
        <View style={styles.sectionHead}>
          <View style={[styles.sectionIcon, isDark && { backgroundColor: '#172554' }]}>
            <Ionicons name="grid-outline" size={18} color={isDark ? '#93C5FD' : colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.sectionTitle, isDark && { color: '#F1F5F9' }]}>Category</Text>
            <Text style={[styles.sectionSub, isDark && { color: '#94A3B8' }]}>Pick the area this request belongs to.</Text>
          </View>
        </View>
        <View style={styles.chipWrap}>
          {CATEGORIES.map((c) => (
            <Chip
              key={c}
              selected={category === c}
              onPress={() => setCategory(c)}
              style={[
                styles.chip,
                isDark && { backgroundColor: '#111C30', borderColor: '#24324A', borderWidth: 1 },
                category === c && styles.chipActive,
                category === c && isDark && { backgroundColor: '#172554', borderColor: '#1D4ED8', borderWidth: 1 },
              ]}
              textStyle={[
                styles.chipText,
                isDark && { color: '#94A3B8' },
                category === c && styles.chipTextActive,
                category === c && isDark && { color: '#93C5FD' },
              ]}
            >
              {c}
            </Chip>
          ))}
        </View>

        <View style={styles.field}>
          <View style={styles.fieldLabelRow}>
            <Ionicons name="text-outline" size={14} color={isDark ? '#93C5FD' : colors.primary} />
            <Text style={[styles.fieldLabel, isDark && { color: '#CBD5E1' }]}>Subject</Text>
          </View>
          <TextInput
            mode="outlined"
            label="Subject"
            value={subject}
            onChangeText={setSubject}
            outlineColor={isDark ? '#334155' : '#CBD5E1'}
            activeOutlineColor={colors.primary}
            textColor={isDark ? '#F8FAFC' : colors.text}
            style={[styles.input, isDark && { backgroundColor: '#111C30' }]}
          />
        </View>

        <View style={styles.field}>
          <View style={styles.fieldLabelRow}>
            <Ionicons name="document-text-outline" size={14} color={isDark ? '#93C5FD' : colors.primary} />
            <Text style={[styles.fieldLabel, isDark && { color: '#CBD5E1' }]}>Description</Text>
          </View>
          <TextInput
            mode="outlined"
            label="Description"
            value={desc}
            onChangeText={setDesc}
            multiline
            numberOfLines={3}
            outlineColor={isDark ? '#334155' : '#CBD5E1'}
            activeOutlineColor={colors.primary}
            textColor={isDark ? '#F8FAFC' : colors.text}
            placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
            style={[styles.input, isDark && { backgroundColor: '#111C30' }]}
          />
        </View>

        {done ? (
          <View style={[styles.successBox, { backgroundColor: isDark ? '#052E2B' : '#ECFDF5', borderColor: isDark ? '#134E4A' : '#A7F3D0' }]}>
            <Ionicons name="checkmark-circle" size={18} color={isDark ? '#6EE7B7' : colors.success} />
            <Text style={[styles.successText, { color: isDark ? '#6EE7B7' : colors.success }]}>✓ Support ticket created</Text>
          </View>
        ) : null}

        <Button
          mode="contained"
          loading={submitting}
          disabled={submitting || !subject.trim()}
          onPress={handleSubmit}
          style={styles.btn}
          contentStyle={styles.btnContent}
          labelStyle={styles.btnLabel}
          icon="send-outline"
        >
          Submit Ticket
        </Button>
      </Card>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  heroCard: { padding: 18, borderRadius: 22, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 14 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  heroEyebrow: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  heroTitle: { color: colors.navy, fontSize: 22, fontWeight: '900', marginTop: 6, letterSpacing: -0.4 },
  heroSub: { color: colors.textSecondary, fontSize: 12, marginTop: 6, lineHeight: 18, fontWeight: '500' },
  heroIcon: { width: 46, height: 46, borderRadius: 15, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },

  card: { padding: 18, borderRadius: 22, borderWidth: 1, borderColor: '#E2E8F0', gap: 16 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  sectionIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { color: colors.navy, fontWeight: '900', fontSize: 15 },
  sectionSub: { color: colors.textSecondary, fontSize: 12, marginTop: 4, lineHeight: 18 },

  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: colors.surfaceAlt },
  chipActive: { backgroundColor: colors.primaryLight },
  chipText: { fontSize: 12, color: colors.textSecondary },
  chipTextActive: { color: colors.primary, fontWeight: '700' },

  field: { gap: 8 },
  fieldLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  fieldLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '800' },
  input: { backgroundColor: colors.surface },

  successBox: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: radius.md, borderWidth: 1 },
  successText: { fontWeight: '800', fontSize: 13, flex: 1 },

  btn: { borderRadius: 14, marginTop: 2 },
  btnContent: { height: 48 },
  btnLabel: { fontSize: 14, fontWeight: '800' },
});
