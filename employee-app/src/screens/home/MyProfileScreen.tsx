import React, { useEffect, useState } from 'react';
import {
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Avatar, Button, Surface, Text } from 'react-native-paper';
import { colors, radius } from '../../theme/tokens';
import { tr, useAppLang } from '../../theme/i18n';
import { apiClient, getEmployeeCode } from '../../config/api';

export default function MyProfileScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  const empCode = getEmployeeCode();
  const lang = useAppLang();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [detailModal, setDetailModal] = useState<{ title: string; rows: { label: string; value: string }[] } | null>(null);

  useEffect(() => {
    let active = true;
    apiClient
      .get(`/account/employee-profile?employeeCode=${encodeURIComponent(empCode)}`)
      .then((r) => {
        const data = r.data;
        if (active && data?.user) setUser(data.user);
      })
      .catch(() => { })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [empCode]);

  const fullName = user?.fullName || 'Employee';
  const initials =
    fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p: string) => p[0]?.toUpperCase())
      .join('') || 'EM';

  const p = user?.profileData || {};

  const openSectionDetails = (title: string) => {
    const map: Record<string, { label: string; value: string }[]> = {
      'Personal Information': [
        { label: 'Full Name', value: user?.fullName || p.fullName || '—' },
        { label: 'Date of Birth', value: p.dob || '—' },
        { label: 'Gender', value: p.gender || '—' },
        { label: 'Marital Status', value: p.maritalStatus || '—' },
        { label: 'Blood Group', value: p.bloodGroup || '—' },
        { label: 'Nationality', value: p.nationality || '—' },
      ],
      'Contact Information': [
        { label: 'Email', value: user?.email || p.email || '—' },
        { label: 'Mobile', value: p.mobile || '—' },
        { label: 'Alternate Mobile', value: p.altMobile || '—' },
        { label: 'Current Address', value: p.currentAddress || '—' },
        { label: 'Permanent Address', value: p.permanentAddress || '—' },
      ],
      'Employment Information': [
        { label: 'Employee ID', value: user?.employeeCode || empCode },
        { label: 'Department', value: user?.department || '—' },
        { label: 'Designation', value: user?.designation || '—' },
        { label: 'Employee Type', value: p.employeeType || 'Full Time' },
        { label: 'Joining Date', value: p.joiningDate || '—' },
        { label: 'Branch / Location', value: p.branch || '—' },
        { label: 'Reporting Manager', value: p.reportingManager || '—' },
      ],
      'Emergency & Family': [
        { label: 'Father Name', value: p.fatherName || '—' },
        { label: 'Emergency Contact', value: p.emergencyName || '—' },
        { label: 'Relation', value: p.emergencyRelation || '—' },
        { label: 'Emergency Mobile', value: p.emergencyMobile || '—' },
      ],
      'Education & Experience': [
        { label: 'Qualification', value: p.qualification || '—' },
        { label: 'Previous Company', value: p.previousCompany || '—' },
        { label: 'Work Experience', value: p.workExperience || '—' },
      ],
      'Bank Information': [
        { label: 'Account Holder', value: p.accountHolderName || user?.fullName || '—' },
        { label: 'Bank Name', value: p.bankName || '—' },
        { label: 'Bank Branch', value: p.bankBranch || '—' },
        { label: 'Account Number', value: p.accountNumber || '—' },
        { label: 'IFSC Code', value: p.ifscCode || '—' },
      ],
    };
    if (map[title]) {
      setDetailModal({ title, rows: map[title] });
    }
  };

  const sections: {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    subtitle: string;
    target?: string;
    modal?: boolean;
  }[] = [
      { icon: 'person-outline', title: 'Personal Information', subtitle: 'Personal details and DOB', modal: true },
      { icon: 'call-outline', title: 'Contact Information', subtitle: user?.email || 'Email, phone and address', modal: true },
      { icon: 'briefcase-outline', title: 'Employment Information', subtitle: `${user?.department || 'Department'} • ${user?.designation || 'Designation'}`, modal: true },
      { icon: 'people-outline', title: 'Emergency & Family', subtitle: 'Contacts and dependents', modal: true },
      { icon: 'school-outline', title: 'Education & Experience', subtitle: 'Academic and work history', modal: true },
      { icon: 'business-outline', title: 'Bank Information', subtitle: user?.profileData?.bankName || 'Salary bank details', modal: true },
      { icon: 'document-text-outline', title: 'Documents', subtitle: 'Certificates and ID proofs', target: 'My Documents' },
      { icon: 'code-slash-outline', title: 'Skills & Expertise', subtitle: 'Technical skills and certifications', target: 'My Career' },
      { icon: 'calendar-outline', title: 'Shift & Work', subtitle: user?.profileData?.workShift || 'Shift and work schedule', target: 'My Shift' },
      { icon: 'wallet-outline', title: 'Salary Information', subtitle: 'CTC and salary structure', target: 'My Salary' },
      { icon: 'trending-up-outline', title: 'Performance & Career', subtitle: 'Goals and appraisal', target: 'My Career' },
      { icon: 'shield-checkmark-outline', title: 'Account & Security', subtitle: 'Password, 2FA and devices', target: 'Settings' },
    ];

  return (
    <SafeAreaView style={styles.safe}>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.muted}>Loading profile...</Text>
        </View>
      ) : (
        <>
          <View style={styles.fixedTopBar}>
            <View style={styles.topRow}>
              {onBack ? (
                <TouchableOpacity onPress={onBack} style={styles.iconBtn}>
                  <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
                </TouchableOpacity>
              ) : (
                <View style={styles.iconBtn} />
              )}
              <Text variant="titleMedium" style={styles.headerTitle}>
                {tr('My Profile', 'मेरी प्रोफ़ाइल', lang)}
              </Text>
              <TouchableOpacity onPress={() => onNavigate?.('Settings')} style={styles.iconBtn}>
                <Ionicons name="ellipsis-vertical" size={18} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Dark Navy Hero Header */}
            <View style={styles.hero}>

              <View style={styles.avatarWrap}>
                {user?.avatarUrl ? (
                  <Avatar.Image size={72} source={{ uri: user.avatarUrl }} />
                ) : (
                  <Avatar.Text size={72} label={initials} style={styles.avatar} />
                )}
                <Text variant="titleLarge" style={styles.name}>
                  {fullName}
                </Text>
                <Text style={styles.subText}>
                  {user?.employeeCode || empCode} • {user?.designation || 'Employee'}
                </Text>
                <View style={styles.statusPill}>
                  <Text style={styles.statusText}>{user?.status || 'Active Employee'}</Text>
                </View>
                <Text style={styles.deptText}>
                  {user?.department || 'Department'} • {user?.profileData?.teamName || 'Team'}
                </Text>

                <View style={styles.heroBtns}>
                  <Button
                    mode="contained"
                    compact
                    buttonColor="rgba(255,255,255,0.16)"
                    textColor="#FFFFFF"
                    onPress={() => onNavigate?.('Edit Profile')}
                    style={styles.heroBtn}
                  >
                    Edit Profile
                  </Button>
                  <Button
                    mode="contained"
                    compact
                    buttonColor={colors.primary}
                    textColor="#FFFFFF"
                    onPress={() => onNavigate?.('Digital ID')}
                    style={styles.heroBtn}
                  >
                    Digital ID
                  </Button>
                </View>
              </View>
            </View>

            {/* Body */}
            <View style={styles.body}>
              <Text variant="titleSmall" style={styles.sectionHeading}>
                Profile Overview
              </Text>
              <View style={styles.overviewGrid}>
                {[
                  { label: 'Joining Date', val: user?.profileData?.joiningDate || '—' },
                  { label: 'Department', val: user?.department || '—' },
                  { label: 'Reporting Manager', val: user?.profileData?.reportingManager || '—' },
                  { label: 'Work Mode', val: user?.profileData?.workMode || '—' },
                ].map((item) => (
                  <Surface key={item.label} elevation={1} style={styles.overviewCard}>
                    <Text style={styles.overviewLabel}>{item.label}</Text>
                    <Text style={styles.overviewVal} numberOfLines={1}>
                      {item.val}
                    </Text>
                  </Surface>
                ))}
              </View>

              <Text variant="titleSmall" style={styles.sectionHeading}>
                Profile Sections
              </Text>
              <View style={styles.sectionList}>
                {sections.map((sec) => (
                  <TouchableOpacity
                    key={sec.title}
                    activeOpacity={0.8}
                    onPress={() => {
                      if (sec.modal) openSectionDetails(sec.title);
                      else if (sec.target) onNavigate?.(sec.target);
                    }}
                  >
                    <Surface elevation={1} style={styles.sectionRow}>
                      <View style={styles.secIconBox}>
                        <Ionicons name={sec.icon} size={18} color={colors.primary} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text variant="titleSmall" style={styles.secTitle}>
                          {sec.title}
                        </Text>
                        <Text variant="bodySmall" style={styles.secSub} numberOfLines={1}>
                          {sec.subtitle}
                        </Text>
                      </View>
                      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                    </Surface>
                  </TouchableOpacity>
                ))}
              </View>

              <Surface elevation={1} style={styles.footerCard}>
                <Text variant="titleSmall" style={styles.secTitle}>
                  Profile Update Requests
                </Text>
                <Text variant="bodySmall" style={styles.secSub}>
                  Track your pending and approved profile changes.
                </Text>
                <TouchableOpacity onPress={() => onNavigate?.('HR Requests')}>
                  <Text style={styles.linkText}>View Request History →</Text>
                </TouchableOpacity>
              </Surface>
            </View>
          </ScrollView>
          <Modal visible={!!detailModal} transparent animationType="slide" onRequestClose={() => setDetailModal(null)}>
            <View style={styles.modalBackdrop}>
              <View style={styles.modalBox}>
                <View style={styles.modalHeader}>
                  <Text variant="titleMedium" style={styles.modalTitle}>
                    {detailModal?.title}
                  </Text>
                  <TouchableOpacity onPress={() => setDetailModal(null)}>
                    <Ionicons name="close" size={22} color={colors.textMuted} />
                  </TouchableOpacity>
                </View>
                {(detailModal?.rows || []).map((r) => (
                  <View key={r.label} style={styles.modalRow}>
                    <Text variant="bodySmall" style={styles.modalLabel}>
                      {r.label}
                    </Text>
                    <Text variant="bodySmall" style={styles.modalVal}>
                      {r.value}
                    </Text>
                  </View>
                ))}
                <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
                  <Button mode="outlined" style={{ flex: 1 }} onPress={() => setDetailModal(null)}>
                    Close
                  </Button>
                  <Button
                    mode="contained"
                    style={{ flex: 1 }}
                    onPress={() => {
                      setDetailModal(null);
                      onNavigate?.('Edit Profile');
                    }}
                  >
                    Edit Profile
                  </Button>
                </View>
              </View>
            </View>
          </Modal>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 10 },
  muted: { color: colors.textMuted },
  fixedTopBar: { backgroundColor: colors.navy, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12 },
  hero: {
    backgroundColor: colors.navy,
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 24,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { color: '#FFFFFF', fontWeight: '700' },
  avatarWrap: { alignItems: 'center', gap: 6 },
  avatar: { backgroundColor: '#334155' },
  name: { color: '#FFFFFF', fontWeight: '700', marginTop: 6 },
  subText: { color: '#CBD5E1', fontSize: 13 },
  statusPill: {
    backgroundColor: 'rgba(16, 185, 129, 0.18)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    marginTop: 2,
  },
  statusText: { color: '#34D399', fontSize: 11, fontWeight: '700' },
  deptText: { color: '#94A3B8', fontSize: 12 },
  heroBtns: { flexDirection: 'row', gap: 10, marginTop: 10 },
  heroBtn: { borderRadius: radius.md },
  body: { padding: 16, gap: 14 },
  sectionHeading: { color: colors.text, fontWeight: '700' },
  overviewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  overviewCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    padding: 12,
  },
  overviewLabel: { color: colors.textMuted, fontSize: 11 },
  overviewVal: { color: colors.text, fontSize: 14, fontWeight: '700', marginTop: 3 },
  sectionList: { gap: 10 },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    padding: 14,
    gap: 12,
  },
  secIconBox: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secTitle: { color: colors.text, fontWeight: '700' },
  secSub: { color: colors.textMuted, marginTop: 2 },
  footerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    padding: 16,
    gap: 6,
    marginBottom: 20,
  },
  linkText: { color: colors.primary, fontSize: 13, fontWeight: '700', marginTop: 4 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 20 },
  modalBox: { backgroundColor: '#FFFFFF', borderRadius: radius.lg, padding: 18, gap: 10 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  modalTitle: { fontWeight: '800', color: colors.navy },
  modalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F1F5F9', gap: 12 },
  modalLabel: { color: colors.textMuted, fontWeight: '600', flex: 1 },
  modalVal: { color: colors.navy, fontWeight: '700', textAlign: 'right', flex: 1.2 },
});
