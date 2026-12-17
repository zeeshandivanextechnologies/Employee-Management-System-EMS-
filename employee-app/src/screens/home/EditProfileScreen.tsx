import React, { useEffect, useState } from 'react';
import { ImageBackground, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { ActivityIndicator, Avatar, Button, Chip, HelperText, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell, SectionTitle } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useAppTheme } from '../../context/ThemeContext';
import { apiClient, getEmployeeCode } from '../../config/api';

type Perm = 'edit' | 'request' | 'none';

interface FieldSpec {
  key: string;
  label: string;
  perm: Perm;
  keyboardType?: 'default' | 'email-address' | 'phone-pad';
}

export default function EditProfileScreen({ onBack }: { onBack?: () => void }) {
  const { isDark } = useAppTheme();
  const empCode = getEmployeeCode();

  const [fullName, setFullName] = useState('Employee');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [coverImage, setCoverImage] = useState('');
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
    apiClient
      .get(`/account/employee-profile?employeeCode=${encodeURIComponent(empCode)}`)
      .then((r) => {
        const data = r.data;
        if (!active || !data?.success || !data.user) return;
        const u = data.user;
        const pd = u.profileData || {};
        setFullName(u.fullName || 'Employee');
        setAvatarUrl(u.avatarUrl || pd.avatarUrl || pd.profilePhoto || '');
        setCoverImage(pd.coverImage || '');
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
      .catch(() => { })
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
      const res = await apiClient.put('/account/employee-profile', {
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
          coverImage: coverImage.trim(),
        },
      });
      const data = res.data;
      if (!data?.success) {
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
    if (perm === 'edit') {
      return { text: 'Editable', bg: isDark ? '#064E3B' : '#ECFDF5', fg: isDark ? '#6EE7B7' : '#059669' };
    }
    if (perm === 'request') {
      return { text: 'HR Approval', bg: isDark ? '#78350F' : '#FFFBEB', fg: isDark ? '#FCD34D' : '#D97706' };
    }
    return { text: 'Restricted', bg: isDark ? '#1E293B' : '#F1F5F9', fg: isDark ? '#94A3B8' : '#64748B' };
  };

  return (
    <ScreenShell title="Edit Profile" subtitle="Only editable fields can be changed here" onBack={onBack}>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      ) : (
        <>
          {/* Profile hero card */}
          <View style={[styles.profileCard, isDark && { backgroundColor: '#111827', borderColor: '#1E293B' }]}>
            <ImageBackground
              source={coverImage ? { uri: coverImage } : undefined}
              style={styles.cover}
              imageStyle={styles.coverImage}
            >
              {!coverImage ? <View style={styles.coverFallback} pointerEvents="none" /> : null}
              <View style={styles.coverGlow} pointerEvents="none" />
              <View style={styles.coverActions}>
                <TouchableOpacity
                  onPress={async () => {
                    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
                    if (status !== 'granted') return;
                    const result = await ImagePicker.launchImageLibraryAsync({
                      mediaTypes: ['images'],
                      allowsEditing: true,
                      aspect: [16, 9],
                      quality: 0.6,
                      base64: true,
                    });
                    if (!result.canceled && result.assets?.[0]) {
                      const a = result.assets[0];
                      setCoverImage(a.base64 ? `data:image/jpeg;base64,${a.base64}` : a.uri);
                    }
                  }}
                  style={styles.coverBtn}
                  activeOpacity={0.8}
                >
                  <Ionicons name="camera-outline" size={16} color="#FFFFFF" />
                  <Text style={styles.coverBtnText}>Cover</Text>
                </TouchableOpacity>
                {coverImage ? (
                  <TouchableOpacity
                    onPress={() => setCoverImage('')}
                    style={[styles.coverBtn, styles.coverBtnDanger]}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="trash-outline" size={16} color="#FFFFFF" />
                  </TouchableOpacity>
                ) : null}
              </View>
            </ImageBackground>
            <View style={styles.avatarSection}>
              <View style={styles.avatarWrap}>
                {avatarUrl.trim() ? (
                  <Avatar.Image size={88} source={{ uri: avatarUrl.trim() }} style={styles.avatar} />
                ) : (
                  <Avatar.Text
                    size={88}
                    label={(fullName || 'EM').slice(0, 2).toUpperCase()}
                    style={styles.avatar}
                    labelStyle={styles.avatarLabel}
                  />
                )}
                <TouchableOpacity style={styles.pencilBtn} onPress={handlePickAvatar} activeOpacity={0.8}>
                  <Ionicons name="pencil" size={14} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
              <Text style={[styles.profileName, isDark && { color: '#F8FAFC' }]}>{fullName || 'Employee'}</Text>
              <Text style={styles.profileCode}>{form.employeeCode || empCode}</Text>
            </View>
          </View>

          {sections.map((sec) => (
            <View key={sec.title} style={styles.sectionBlock}>
              <View style={styles.sectionHead}>
                <View style={styles.sectionBar} />
                <Text style={[styles.sectionTitleText, isDark && { color: '#F8FAFC' }]}>{sec.title.replace(/^\d+\.\s*/, '')}</Text>
              </View>
              <View style={[styles.card, isDark && { backgroundColor: '#111827', borderColor: '#1E293B' }]}>
                {sec.fields.map((f, idx) => {
                  const isEditable = f.perm === 'edit';
                  const badge = badgeFor(f.perm);
                  return (
                    <View key={f.key} style={[styles.fieldWrap, idx === sec.fields.length - 1 && styles.fieldWrapLast]}>
                      <View style={styles.fieldHead}>
                        <Text style={[styles.fieldLabel, isDark && { color: '#CBD5E1' }]}>{f.label}</Text>
                        <View style={[styles.permChip, { backgroundColor: badge.bg }]}>
                          <Text style={[styles.permChipText, { color: badge.fg }]}>{badge.text}</Text>
                        </View>
                      </View>
                      <TextInput
                        mode="outlined"
                        dense
                        disabled={!isEditable}
                        value={form[f.key] || ''}
                        onChangeText={(val) => setForm({ ...form, [f.key]: val })}
                        keyboardType={f.keyboardType || 'default'}
                        outlineStyle={styles.outline}
                        style={[
                          styles.input,
                          isDark && { backgroundColor: '#1E293B', borderColor: '#334155', color: '#F8FAFC' },
                          !isEditable && styles.disabledInput,
                          !isEditable && isDark && { backgroundColor: '#0F172A', color: '#94A3B8' },
                        ]}
                        textColor={isEditable ? '#0F172A' : '#64748B'}
                      />
                    </View>
                  );
                })}
              </View>
            </View>
          ))}

          {error ? (
            <HelperText type="error" visible={Boolean(error)} style={styles.helper}>
              {error}
            </HelperText>
          ) : null}

          {saved ? (
            <View style={styles.successBox}>
              <Ionicons name="checkmark-circle" size={20} color="#059669" />
              <Text style={styles.successText}>Profile updated in database</Text>
            </View>
          ) : null}

          <Button
            mode="contained"
            onPress={handleSave}
            loading={saving}
            disabled={saving}
            buttonColor="#2563EB"
            style={styles.btn}
            contentStyle={styles.btnContent}
            labelStyle={styles.btnLabel}
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
          <View style={{ height: 24 }} />
        </>
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  center: { paddingVertical: 40, alignItems: 'center', gap: 10 },
  loadingText: { color: '#64748B', fontSize: 13, fontWeight: '600' },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOpacity: 0.08,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 5,
    marginBottom: 8,
  },
  cover: {
    width: '100%',
    height: 120,
    backgroundColor: '#1D4ED8',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    padding: 12,
  },
  coverImage: { opacity: 0.85, resizeMode: 'cover' },
  coverFallback: { ...StyleSheet.absoluteFill, backgroundColor: '#1D4ED8' },
  coverGlow: {
    position: 'absolute',
    top: -40,
    right: -20,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  coverActions: { flexDirection: 'row', gap: 8, zIndex: 1 },
  coverBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(15,23,42,0.55)',
  },
  coverBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  coverBtnDanger: { paddingHorizontal: 10, backgroundColor: 'rgba(220,38,38,0.8)' },
  avatarSection: { alignItems: 'center', paddingBottom: 20, marginTop: -44 },
  avatarWrap: { position: 'relative' },
  avatar: { backgroundColor: '#2563EB', borderWidth: 4, borderColor: '#FFFFFF' },
  avatarLabel: { fontWeight: '800', color: '#FFFFFF' },
  pencilBtn: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#2563EB',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  profileName: { marginTop: 12, fontSize: 20, fontWeight: '900', color: '#0F172A', letterSpacing: -0.4 },
  profileCode: { marginTop: 4, fontSize: 13, fontWeight: '600', color: '#64748B' },
  sectionBlock: { marginTop: 16 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10, paddingHorizontal: 2 },
  sectionBar: { width: 4, height: 18, borderRadius: 2, backgroundColor: '#2563EB' },
  sectionTitleText: { fontSize: 16, fontWeight: '800', color: '#0F172A', letterSpacing: -0.2 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    gap: 0,
  },
  fieldWrap: { paddingBottom: 16, marginBottom: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  fieldWrapLast: { paddingBottom: 0, marginBottom: 0, borderBottomWidth: 0 },
  fieldHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  fieldLabel: { color: '#334155', fontWeight: '700', fontSize: 13 },
  permChip: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  permChipText: { fontSize: 10, fontWeight: '800' },
  input: { backgroundColor: '#FFFFFF', height: 44, fontSize: 14 },
  disabledInput: { backgroundColor: '#F8FAFC' },
  outline: { borderRadius: 12, borderColor: '#E2E8F0' },
  helper: { paddingHorizontal: 0 },
  successBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ECFDF5',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    marginTop: 8,
  },
  successText: { color: '#065F46', fontWeight: '800', fontSize: 13 },
  btn: { borderRadius: 14, marginTop: 20 },
  btnContent: { height: 52 },
  btnLabel: { fontSize: 16, fontWeight: '800' },
});