import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { ActivityIndicator, Avatar, Button, Chip, HelperText, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell, SectionTitle } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';

const API_BASE =
  Platform.OS === 'web' ? 'http://localhost:5000/api/v1' : 'http://192.168.1.4:5000/api/v1';

type Perm = 'edit' | 'request' | 'none';

interface FieldSpec {
  key: string;
  label: string;
  perm: Perm;
  keyboardType?: 'default' | 'email-address' | 'phone-pad';
}

export default function EditProfileScreen({ onBack }: { onBack?: () => void }) {
  const empCode = (globalThis as any).__emsEmployeeCode || 'EMP001';

  const [fullName, setFullName] = useState('Employee');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [form, setForm] = useState<Record<string, string>>({
    employeeCode: empCode,
    fullName: '',
    dob: '',
    gender: '',
    phone: '',
    altMobile: '',
    email: '',
    currentAddress: '',
    permanentAddress: '',
    emergencyContactName: '',
    designation: '',
    department: '',
    joiningDate: '',
    employeeType: '',
    reportingManager: '',
    branch: '',
    workShift: '',
    probationPeriod: '',
    status: 'Active',
    qualification: '',
    skills: '',
    previousCompany: '',
    workExperience: '',
    bankName: '',
    accountHolderName: '',
    accountNumber: '',
    ifscCode: '',
    panNumber: '',
    aadhaarNumber: '',
    loginId: '',
    role: 'Employee',
    portalAccess: 'Enabled',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/account/employee-profile?employeeCode=${encodeURIComponent(empCode)}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active || !data?.success || !data.user) return;
        const u = data.user;
        const pd = u.profileData || {};
        setFullName(u.fullName || 'Employee');
        setAvatarUrl(u.avatarUrl || pd.avatarUrl || pd.profilePhoto || '');
        setForm({
          employeeCode: u.employeeCode || empCode,
          fullName: u.fullName || '',
          dob: pd.dob || '',
          gender: pd.gender || '',
          phone: u.phone || pd.mobile || '',
          altMobile: pd.altMobile || '',
          email: u.email || '',
          currentAddress: pd.currentAddress || pd.address || '',
          permanentAddress: pd.permanentAddress || '',
          emergencyContactName: pd.emergencyContactName || pd.emergencyContact || '',
          designation: u.designation || pd.designation || '',
          department: u.department || pd.department || '',
          joiningDate: u.joiningDate || pd.joiningDate || '',
          employeeType: pd.employeeType || 'Full-Time',
          reportingManager: pd.reportingManager || '',
          branch: pd.branch || '',
          workShift: pd.workShift || '',
          probationPeriod: pd.probationPeriod || '',
          status: u.status || 'Active',
          qualification: pd.qualification || pd.education || '',
          skills: Array.isArray(pd.skills) ? pd.skills.join(', ') : (pd.skills || ''),
          previousCompany: pd.previousCompany || '',
          workExperience: pd.workExperience || '',
          bankName: pd.bankName || '',
          accountHolderName: pd.accountHolderName || '',
          accountNumber: pd.accountNumber || '',
          ifscCode: pd.ifscCode || '',
          panNumber: pd.panNumber || pd.pan || '',
          aadhaarNumber: pd.aadhaarNumber || pd.aadhaar || '',
          loginId: u.email || u.employeeCode || '',
          role: 'Employee',
          portalAccess: u.status === 'Inactive' ? 'Disabled' : 'Enabled',
        });
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [empCode]);

  const handlePickAvatar = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
        base64: true,
      });
      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        if (asset.base64) {
          setAvatarUrl(`data:image/jpeg;base64,${asset.base64}`);
        } else if (asset.uri) {
          setAvatarUrl(asset.uri);
        }
      }
    } catch {
      setError('Unable to open image picker');
    }
  };

  const handleSave = async () => {
    setError('');
    setSaved(false);
    if (!form.email.trim()) {
      setError('Email Address is required');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/account/employee-profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeCode: empCode,
          fullName: fullName || 'Employee',
          email: form.email.trim(),
          phone: form.phone.trim(),
          avatarUrl: avatarUrl.trim(),
          profileData: {
            altMobile: form.altMobile.trim(),
            currentAddress: form.currentAddress.trim(),
            permanentAddress: form.permanentAddress.trim(),
            emergencyContactName: form.emergencyContactName.trim(),
            qualification: form.qualification.trim(),
            skills: form.skills.trim(),
            previousCompany: form.previousCompany.trim(),
            bankName: form.bankName.trim(),
            ifscCode: form.ifscCode.trim(),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || 'Failed to update profile');
      }
      setSaved(true);
    } catch (err: any) {
      setError(err.message || 'Unable to save profile');
    } finally {
      setSaving(false);
    }
  };

  const sections: { title: string; fields: FieldSpec[] }[] = [
    {
      title: '1. Personal Information',
      fields: [
        { key: 'employeeCode', label: 'Employee ID', perm: 'none' },
        { key: 'fullName', label: 'Full Name', perm: 'request' },
        { key: 'dob', label: 'Date of Birth', perm: 'request' },
        { key: 'gender', label: 'Gender', perm: 'request' },
        { key: 'phone', label: 'Mobile Number', perm: 'edit', keyboardType: 'phone-pad' },
        { key: 'altMobile', label: 'Alternate Mobile', perm: 'edit', keyboardType: 'phone-pad' },
        { key: 'email', label: 'Email Address', perm: 'edit', keyboardType: 'email-address' },
        { key: 'currentAddress', label: 'Current Address', perm: 'edit' },
        { key: 'permanentAddress', label: 'Permanent Address', perm: 'edit' },
        { key: 'emergencyContactName', label: 'Emergency Contact', perm: 'edit' },
      ],
    },
    {
      title: '2. Professional Information',
      fields: [
        { key: 'designation', label: 'Designation', perm: 'none' },
        { key: 'department', label: 'Department', perm: 'none' },
        { key: 'joiningDate', label: 'Joining Date', perm: 'none' },
        { key: 'employeeType', label: 'Employment Type', perm: 'none' },
        { key: 'reportingManager', label: 'Reporting Manager', perm: 'none' },
        { key: 'branch', label: 'Work Location', perm: 'request' },
        { key: 'workShift', label: 'Work Shift', perm: 'request' },
        { key: 'probationPeriod', label: 'Probation Period', perm: 'none' },
        { key: 'status', label: 'Employee Status', perm: 'none' },
      ],
    },
    {
      title: '3. Education & Skills',
      fields: [
        { key: 'qualification', label: 'Highest Qualification', perm: 'edit' },
        { key: 'skills', label: 'Technical Skills', perm: 'edit' },
        { key: 'previousCompany', label: 'Previous Company', perm: 'edit' },
        { key: 'workExperience', label: 'Total Experience', perm: 'request' },
      ],
    },
    {
      title: '4. Bank & Statutory Details',
      fields: [
        { key: 'bankName', label: 'Bank Name', perm: 'edit' },
        { key: 'accountHolderName', label: 'Account Holder', perm: 'request' },
        { key: 'accountNumber', label: 'Account Number', perm: 'request' },
        { key: 'ifscCode', label: 'IFSC Code', perm: 'edit' },
        { key: 'panNumber', label: 'PAN Number', perm: 'request' },
        { key: 'aadhaarNumber', label: 'Aadhaar Number', perm: 'none' },
      ],
    },
    {
      title: '5. Login & Access Details',
      fields: [
        { key: 'loginId', label: 'Employee Login ID', perm: 'none' },
        { key: 'role', label: 'Role', perm: 'none' },
        { key: 'portalAccess', label: 'Portal Access', perm: 'none' },
      ],
    },
  ];

  const badgeFor = (perm: Perm) => {
    if (perm === 'edit') return { text: 'Editable', bg: colors.successLight, fg: colors.success };
    if (perm === 'request') return { text: 'HR Approval', bg: colors.warningLight, fg: colors.warning };
    return { text: 'Restricted', bg: colors.surfaceAlt, fg: colors.textMuted };
  };

  return (
    <ScreenShell title="Edit Profile" subtitle="Permitted fields are editable" onBack={onBack}>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      ) : (
        <>
          <Card style={styles.avatarCard}>
            <View style={styles.avatarWrap}>
              {avatarUrl.trim() ? (
                <Avatar.Image size={80} source={{ uri: avatarUrl.trim() }} />
              ) : (
                <Avatar.Text
                  size={80}
                  label={(fullName || 'EM').slice(0, 2).toUpperCase()}
                  style={{ backgroundColor: colors.primary }}
                />
              )}
              <TouchableOpacity
                style={styles.pencilBtn}
                onPress={handlePickAvatar}
                activeOpacity={0.8}
              >
                <Ionicons name="pencil" size={14} color={colors.white} />
              </TouchableOpacity>
            </View>
          </Card>

          {sections.map((sec) => (
            <React.Fragment key={sec.title}>
              <SectionTitle title={sec.title} />
              <Card style={styles.card}>
                {sec.fields.map((f) => {
                  const isEditable = f.perm === 'edit';
                  const badge = badgeFor(f.perm);
                  return (
                    <View key={f.key} style={styles.fieldWrap}>
                      <View style={styles.fieldHead}>
                        <Text variant="labelSmall" style={styles.fieldLabel}>
                          {f.label}
                        </Text>
                        <Chip
                          compact
                          style={{ backgroundColor: badge.bg }}
                          textStyle={{ fontSize: 10, fontWeight: '700', color: badge.fg }}
                        >
                          {badge.text}
                        </Chip>
                      </View>
                      <TextInput
                        mode="outlined"
                        disabled={!isEditable}
                        value={form[f.key] || ''}
                        onChangeText={(val) => setForm({ ...form, [f.key]: val })}
                        keyboardType={f.keyboardType || 'default'}
                        outlineStyle={styles.outline}
                        style={[styles.input, !isEditable && styles.disabledInput]}
                      />
                    </View>
                  );
                })}
              </Card>
            </React.Fragment>
          ))}

          {error ? (
            <HelperText type="error" visible={Boolean(error)} style={{ paddingHorizontal: 0 }}>
              {error}
            </HelperText>
          ) : null}

          {saved ? (
            <View style={styles.successBox}>
              <Text style={styles.successText}>✓ Profile updated in database</Text>
            </View>
          ) : null}

          <Button
            mode="contained"
            onPress={handleSave}
            loading={saving}
            disabled={saving}
            style={styles.btn}
            contentStyle={styles.btnContent}
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </>
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  center: { paddingVertical: 32, alignItems: 'center' },
  avatarCard: { alignItems: 'center', gap: 10, paddingVertical: 18 },
  avatarWrap: { position: 'relative' },
  pencilBtn: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  card: { gap: 12 },
  fieldWrap: { gap: 4 },
  fieldHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  fieldLabel: { color: colors.textSecondary, fontWeight: '700' },
  input: { backgroundColor: colors.surface },
  disabledInput: { backgroundColor: colors.surfaceAlt },
  outline: { borderRadius: radius.md },
  successBox: { backgroundColor: colors.successLight, padding: 12, borderRadius: radius.md },
  successText: { color: colors.success, fontWeight: '800', fontSize: 13 },
  btn: { borderRadius: radius.md, marginTop: 4 },
  btnContent: { height: 48 },
});
