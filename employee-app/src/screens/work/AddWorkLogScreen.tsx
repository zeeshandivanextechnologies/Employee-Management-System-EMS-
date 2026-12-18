import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Switch, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useAppTheme } from '../../context/ThemeContext';
import { apiClient } from '../../config/api';

export default function AddWorkLogScreen({
  onBack,
  employeeId = '',
  employeeName = '',
}: {
  onBack?: () => void;
  employeeId?: string;
  employeeName?: string;
}) {
  const { isDark } = useAppTheme();
  const [project, setProject] = useState('');
  const [task, setTask] = useState('');
  const [hours, setHours] = useState('');
  const [billable, setBillable] = useState(true);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    if (!project.trim() || !task.trim()) {
      setError('Project and Task description are required');
      return;
    }
    setError('');
    setSaving(true);
    try {
      const res = await apiClient.post('/timesheets', {
        employeeId,
        employeeName,
        projectName: project.trim(),
        taskName: task.trim(),
        totalHours: Number(hours) || 1,
        billable,
        date: new Date().toISOString().slice(0, 10),
      });
      if (res.status < 200 || res.status >= 300) {
        const d = res.data || {};
        setError(d?.error || d?.message || 'Failed to save work log');
        return;
      }
      setSaved(true);
    } catch {
      setError('Unable to reach backend server');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenShell title="Add Work Log" subtitle="Log project & task hours" onBack={onBack}>
      <Card style={{ ...styles.heroCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
        <View style={styles.heroTop}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroEyebrow, isDark && { color: '#93C5FD' }]}>TIME ENTRY</Text>
            <Text style={[styles.heroTitle, isDark && { color: '#F8FAFC' }]}>Log your work</Text>
            <Text style={[styles.heroSub, isDark && { color: '#94A3B8' }]}>
              Record project hours and mark them billable.
            </Text>
          </View>
          <View style={[styles.heroIcon, isDark && { backgroundColor: '#172554' }]}>
            <Ionicons name="add-circle-outline" size={24} color={isDark ? '#93C5FD' : colors.primary} />
          </View>
        </View>
      </Card>

      <Card style={{ ...styles.card, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
        <View style={styles.sectionHead}>
          <View style={[styles.sectionIcon, isDark && { backgroundColor: '#172554' }]}>
            <Ionicons name="create-outline" size={18} color={isDark ? '#93C5FD' : colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.sectionTitle, isDark && { color: '#F1F5F9' }]}>Work Log Details</Text>
            <Text style={[styles.sectionSub, isDark && { color: '#94A3B8' }]}>
              Fill in the project, task and time spent.
            </Text>
          </View>
        </View>

        <View style={styles.field}>
          <View style={styles.fieldLabelRow}>
            <Ionicons name="briefcase-outline" size={14} color={isDark ? '#93C5FD' : colors.primary} />
            <Text style={[styles.fieldLabel, isDark && { color: '#CBD5E1' }]}>Project</Text>
          </View>
          <TextInput
            mode="outlined"
            label="Project"
            value={project}
            onChangeText={setProject}
            outlineColor={isDark ? '#334155' : '#CBD5E1'}
            activeOutlineColor={colors.primary}
            textColor={isDark ? '#F8FAFC' : colors.text}
            style={[styles.input, isDark && { backgroundColor: '#111C30' }]}
          />
        </View>

        <View style={styles.field}>
          <View style={styles.fieldLabelRow}>
            <Ionicons name="document-text-outline" size={14} color={isDark ? '#93C5FD' : colors.primary} />
            <Text style={[styles.fieldLabel, isDark && { color: '#CBD5E1' }]}>Task / Work Description</Text>
          </View>
          <TextInput
            mode="outlined"
            label="Task / Work Description"
            value={task}
            onChangeText={setTask}
            placeholder="e.g., Upgraded Attendance & Work screens"
            outlineColor={isDark ? '#334155' : '#CBD5E1'}
            activeOutlineColor={colors.primary}
            textColor={isDark ? '#F8FAFC' : colors.text}
            placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
            style={[styles.input, isDark && { backgroundColor: '#111C30' }]}
          />
        </View>

        <View style={styles.field}>
          <View style={styles.fieldLabelRow}>
            <Ionicons name="time-outline" size={14} color={isDark ? '#93C5FD' : colors.primary} />
            <Text style={[styles.fieldLabel, isDark && { color: '#CBD5E1' }]}>Hours Worked</Text>
          </View>
          <TextInput
            mode="outlined"
            label="Hours Worked"
            value={hours}
            onChangeText={setHours}
            keyboardType="decimal-pad"
            outlineColor={isDark ? '#334155' : '#CBD5E1'}
            activeOutlineColor={colors.primary}
            textColor={isDark ? '#F8FAFC' : colors.text}
            style={[styles.input, isDark && { backgroundColor: '#111C30' }]}
          />
          <Text style={[styles.fieldHint, isDark && { color: '#64748B' }]}>
            Leave empty to log 1 hour.
          </Text>
        </View>

        <View style={[styles.switchRow, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
          <View style={styles.switchLeft}>
            <View style={[styles.switchIcon, { backgroundColor: isDark ? (billable ? '#052E2B' : '#1E293B') : (billable ? '#ECFDF5' : '#F8FAFC') }]}>
              <Ionicons
                name="cash-outline"
                size={16}
                color={isDark ? (billable ? '#6EE7B7' : '#94A3B8') : (billable ? '#059669' : '#64748B')}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.switchLabel, isDark && { color: '#F1F5F9' }]}>Billable Hours</Text>
              <Text style={[styles.switchSub, isDark && { color: '#94A3B8' }]}>
                Mark this time as client billable
              </Text>
            </View>
          </View>
          <Switch value={billable} onValueChange={setBillable} color={colors.primary} />
        </View>

        {error ? (
          <View style={[styles.feedbackBox, { backgroundColor: isDark ? '#450A0A' : '#FEF2F2', borderColor: isDark ? '#7F1D1D' : '#FECACA' }]}>
            <Ionicons name="alert-circle-outline" size={18} color={isDark ? '#FCA5A5' : colors.danger} />
            <Text style={[styles.feedbackText, { color: isDark ? '#FCA5A5' : colors.danger }]}>{error}</Text>
          </View>
        ) : null}

        {saved ? (
          <View style={[styles.feedbackBox, { backgroundColor: isDark ? '#052E2B' : '#ECFDF5', borderColor: isDark ? '#134E4A' : '#A7F3D0' }]}>
            <Ionicons name="checkmark-circle" size={18} color={isDark ? '#6EE7B7' : colors.success} />
            <Text style={[styles.feedbackText, { color: isDark ? '#6EE7B7' : colors.success }]}>✓ Work log added ({hours}h)</Text>
          </View>
        ) : null}

        <Button
          mode="contained"
          loading={saving}
          disabled={saving}
          onPress={handleSave}
          style={styles.btn}
          contentStyle={styles.btnContent}
          labelStyle={styles.btnLabel}
        >
          Save Work Log
        </Button>
      </Card>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  heroCard: { padding: 18, borderRadius: 22, gap: 16, borderWidth: 1, borderColor: '#E2E8F0' },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  heroEyebrow: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  heroTitle: { color: colors.navy, fontSize: 22, fontWeight: '900', marginTop: 6, letterSpacing: -0.4 },
  heroSub: { color: colors.textSecondary, fontSize: 12, marginTop: 4, lineHeight: 18, fontWeight: '500' },
  heroIcon: { width: 46, height: 46, borderRadius: 15, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },

  card: { padding: 18, borderRadius: 22, gap: 16, borderWidth: 1, borderColor: '#E2E8F0' },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  sectionIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { color: colors.navy, fontWeight: '900', fontSize: 16 },
  sectionSub: { color: colors.textSecondary, fontSize: 12, marginTop: 4, lineHeight: 18 },

  field: { gap: 8 },
  fieldLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  fieldLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '800' },
  fieldHint: { color: colors.textMuted, fontSize: 11, fontWeight: '600' },
  input: { backgroundColor: colors.surface },

  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  switchLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  switchIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  switchLabel: { fontWeight: '800', color: colors.navy, fontSize: 14 },
  switchSub: { color: colors.textMuted, fontSize: 11, fontWeight: '600', marginTop: 2 },

  feedbackBox: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: radius.md, borderWidth: 1 },
  feedbackText: { fontWeight: '800', fontSize: 13, flex: 1 },

  btn: { borderRadius: 14, marginTop: 2 },
  btnContent: { height: 48 },
  btnLabel: { fontSize: 14, fontWeight: '800' },
});
