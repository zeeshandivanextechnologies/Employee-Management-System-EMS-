import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Avatar, Button, Chip, Divider, Text } from 'react-native-paper';
import { Card, ScreenShell, SectionTitle } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';

const API_BASE =
  Platform.OS === 'web' ? 'http://localhost:5000/api/v1' : 'http://192.168.1.4:5000/api/v1';

interface ProfileUser {
  employeeCode: string;
  fullName: string;
  email: string;
  department: string;
  designation: string;
  joiningDate: string;
  status: string;
  phone: string;
  avatarUrl?: string;
  profileData?: Record<string, any>;
}

export default function MyProfileScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  const [user, setUser] = useState<ProfileUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const empCode = (globalThis as any).__emsEmployeeCode || 'EMP001';
    fetch(`${API_BASE}/account/employee-profile?employeeCode=${encodeURIComponent(empCode)}`)
      .then((r) => r.json())
      .then((data) => {
        if (active && data?.success && data.user) {
          setUser(data.user);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const fullName = user?.fullName || 'Employee';
  const initials =
    fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('') || 'EM';

  const pd = user?.profileData || {};

  const renderSection = (title: string, rows: { label: string; value: string }[]) => (
    <>
      <SectionTitle title={title} />
      <Card style={styles.infoCard}>
        {rows.map((item, idx) => (
          <View key={item.label}>
            <View style={styles.infoRow}>
              <Text variant="bodySmall" style={styles.infoLabel}>
                {item.label}
              </Text>
              <Text variant="bodyMedium" style={styles.infoValue}>
                {item.value || '—'}
              </Text>
            </View>
            {idx < rows.length - 1 ? <Divider /> : null}
          </View>
        ))}
      </Card>
    </>
  );

  return (
    <ScreenShell title="My Profile" subtitle="Complete A-to-Z employee record" onBack={onBack}>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      ) : (
        <>
          <Card style={styles.heroCard}>
            {user?.avatarUrl ? (
              <Avatar.Image
                size={72}
                source={{ uri: user.avatarUrl }}
                style={styles.avatar}
              />
            ) : (
              <Avatar.Text
                size={72}
                label={initials}
                style={styles.avatar}
                labelStyle={styles.avatarLabel}
              />
            )}
            <Text variant="titleLarge" style={styles.name}>
              {fullName}
            </Text>
            <Text variant="bodySmall" style={styles.role}>
              {user?.designation || 'Employee'} • {user?.employeeCode || '—'}
            </Text>
            <Chip compact style={styles.chip} textStyle={styles.chipText}>
              {user?.status || 'Active'} • {pd.employmentType || 'Full-Time'}
            </Chip>

            <View style={styles.btnRow}>
              <Button
                mode="contained"
                icon="account-edit-outline"
                onPress={() => onNavigate?.('Edit Profile')}
                style={styles.btn}
              >
                Edit Profile
              </Button>
              <Button
                mode="outlined"
                icon="lock-reset"
                onPress={() => onNavigate?.('Change Password')}
                style={styles.btn}
              >
                Password
              </Button>
            </View>
          </Card>

          {renderSection('Employment Details', [
            { label: 'Employee ID', value: user?.employeeCode || '—' },
            { label: 'Department', value: user?.department || '—' },
            { label: 'Designation', value: user?.designation || '—' },
            { label: 'Reporting Manager', value: pd.reportingManager || pd.managerName || '—' },
            { label: 'Joining Date', value: user?.joiningDate || '—' },
            { label: 'Employment Type', value: pd.employeeType || pd.employmentType || 'Full-Time' },
            { label: 'Work Location', value: pd.branch || pd.workLocation || pd.location || '—' },
            { label: 'Work Shift', value: pd.workShift || pd.shift || '09:30 AM - 06:30 PM' },
            { label: 'Probation Period', value: pd.probationPeriod || '—' },
          ])}

          {renderSection('Personal & Contact', [
            { label: 'Work Email', value: user?.email || '—' },
            { label: 'Personal Email', value: pd.personalEmail || '—' },
            { label: 'Phone / Mobile', value: user?.phone || pd.mobile || '—' },
            { label: 'Alternate Mobile', value: pd.altMobile || '—' },
            { label: 'Date of Birth', value: pd.dob || pd.dateOfBirth || '—' },
            { label: 'Gender', value: pd.gender || '—' },
          ])}

          {renderSection('Address & Emergency Contact', [
            { label: 'Current Address', value: pd.currentAddress || pd.address || '—' },
            { label: 'Permanent Address', value: pd.permanentAddress || '—' },
            { label: 'Emergency Contact', value: pd.emergencyContactName || pd.emergencyContact || '—' },
            { label: 'Relation', value: pd.emergencyRelation || '—' },
            { label: 'Emergency Phone', value: pd.emergencyPhone || '—' },
          ])}

          {renderSection('Bank & Statutory Details', [
            { label: 'Bank Name', value: pd.bankName || '—' },
            { label: 'Account Holder', value: pd.accountHolderName || '—' },
            { label: 'Account Number', value: pd.accountNumber || pd.bankAccountNumber || '—' },
            { label: 'IFSC Code', value: pd.ifscCode || '—' },
            { label: 'PAN Number', value: pd.panNumber || pd.pan || '—' },
            { label: 'Aadhaar Number', value: pd.aadhaarNumber || pd.aadhaar || '—' },
            { label: 'UAN / PF Number', value: pd.uanNumber || pd.pfNumber || '—' },
          ])}

          {renderSection('Education & Experience', [
            { label: 'Highest Qualification', value: pd.qualification || pd.education || '—' },
            { label: 'Previous Company', value: pd.previousCompany || '—' },
            { label: 'Total Experience', value: pd.workExperience || pd.experience || '—' },
            { label: 'Technical Skills', value: Array.isArray(pd.skills) ? pd.skills.join(', ') : (pd.skills || '—') },
          ])}
        </>
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  center: { paddingVertical: 32, alignItems: 'center' },
  heroCard: { alignItems: 'center', paddingVertical: 22, gap: 6 },
  avatar: { backgroundColor: colors.primary, marginBottom: 6 },
  avatarLabel: { fontWeight: '900', fontSize: 24 },
  name: { fontWeight: '900', color: colors.navy },
  role: { color: colors.textSecondary, fontWeight: '600' },
  chip: { backgroundColor: colors.successLight, marginTop: 4 },
  chipText: { fontSize: 11, fontWeight: '700', color: colors.success },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 12, width: '100%' },
  btn: { flex: 1, borderRadius: radius.md },
  infoCard: { gap: 4 },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 11,
    gap: 12,
  },
  infoLabel: { color: colors.textSecondary, fontWeight: '600' },
  infoValue: { color: colors.navy, fontWeight: '700', flexShrink: 1, textAlign: 'right' },
});
