import React, { useEffect, useState } from 'react';
import {
  ImageBackground,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Avatar, Button, Surface, Text } from 'react-native-paper';
import { colors, radius } from '../../theme/tokens';
import { tr, useAppLang } from '../../theme/i18n';
import { useAppTheme } from '../../context/ThemeContext';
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
  const { isDark } = useAppTheme();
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
    iconBg: string;
    iconColor: string;
  }[] = [
      { icon: 'person-outline', title: 'Personal Information', subtitle: 'Personal details and DOB', modal: true, iconBg: '#EFF6FF', iconColor: '#2563EB' },
      { icon: 'call-outline', title: 'Contact Information', subtitle: user?.email || 'Email, phone and address', modal: true, iconBg: '#ECFDF5', iconColor: '#059669' },
      { icon: 'briefcase-outline', title: 'Employment Information', subtitle: `${user?.department || 'Department'} • ${user?.designation || 'Designation'}`, modal: true, iconBg: '#F5F3FF', iconColor: '#7C3AED' },
      { icon: 'people-outline', title: 'Emergency & Family', subtitle: 'Contacts and dependents', modal: true, iconBg: '#FFF7ED', iconColor: '#EA580C' },
      { icon: 'school-outline', title: 'Education & Experience', subtitle: 'Academic and work history', modal: true, iconBg: '#E0F2FE', iconColor: '#0284C7' },
      { icon: 'business-outline', title: 'Bank Information', subtitle: user?.profileData?.bankName || 'Salary bank details', modal: true, iconBg: '#FEF2F2', iconColor: '#DC2626' },
      { icon: 'document-text-outline', title: 'Documents', subtitle: 'Certificates and ID proofs', target: 'My Documents', iconBg: '#F1F5F9', iconColor: '#475569' },
      { icon: 'code-slash-outline', title: 'Skills & Expertise', subtitle: 'Technical skills and certifications', target: 'My Career', iconBg: '#F5F3FF', iconColor: '#7C3AED' },
      { icon: 'calendar-outline', title: 'Shift & Work', subtitle: user?.profileData?.workShift || 'Shift and work schedule', target: 'My Shift', iconBg: '#EFF6FF', iconColor: '#2563EB' },
      { icon: 'wallet-outline', title: 'Salary Information', subtitle: 'CTC and salary structure', target: 'My Salary', iconBg: '#ECFDF5', iconColor: '#059669' },
      { icon: 'trending-up-outline', title: 'Performance & Career', subtitle: 'Goals and appraisal', target: 'My Career', iconBg: '#FFF7ED', iconColor: '#EA580C' },
      { icon: 'shield-checkmark-outline', title: 'Account & Security', subtitle: 'Password, 2FA and devices', target: 'Settings', iconBg: '#F1F5F9', iconColor: '#475569' },
    ];

  return (
    <SafeAreaView style={[styles.safe, isDark && { backgroundColor: '#020617' }]}>
      <StatusBar barStyle="light-content" />
      {loading ? (
        <View style={[styles.center, isDark && { backgroundColor: '#020617' }]}>
          <ActivityIndicator size="large" color={isDark ? '#60A5FA' : '#2563EB'} />
          <Text style={[styles.muted, isDark && { color: '#94A3B8' }]}>Loading profile...</Text>
        </View>
      ) : (
        <>
          {/* Fixed top bar */}
          <View style={[styles.fixedTopBar, isDark && { backgroundColor: '#0F172A' }]}>
            <View style={styles.topRow}>
              {onBack ? (
                <TouchableOpacity onPress={onBack} style={[styles.iconBtn, isDark && { backgroundColor: '#1E293B' }]} activeOpacity={0.8}>
                  <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
                </TouchableOpacity>
              ) : (
                <View style={[styles.iconBtn, isDark && { backgroundColor: '#1E293B' }]} />
              )}
              <Text style={styles.headerTitle}>{tr('My Profile', 'मेरी प्रोफ़ाइल', lang)}</Text>
              <TouchableOpacity onPress={() => onNavigate?.('Settings')} style={[styles.iconBtn, isDark && { backgroundColor: '#1E293B' }]} activeOpacity={0.8}>
                <Ionicons name="ellipsis-vertical" size={18} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            {/* Hero */}
            <View style={[styles.hero, isDark && { backgroundColor: '#0F172A' }]}>
              <View style={styles.heroGlowLg} pointerEvents="none" />
              <View style={styles.heroGlowSm} pointerEvents="none" />
              <View style={styles.avatarWrap}>
                {user?.avatarUrl ? (
                  <Avatar.Image size={88} source={{ uri: user.avatarUrl }} style={styles.avatarRing} />
                ) : (
                  <Avatar.Text size={88} label={initials} style={styles.avatarRing} labelStyle={styles.avatarLabel} />
                )}
                <View style={styles.avatarBadge}>
                  <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                </View>
              </View>
              <Text style={styles.name}>{fullName}</Text>
              <Text style={styles.subText}>
                {user?.employeeCode || empCode} • {user?.designation || 'Employee'}
              </Text>
              <View style={styles.statusPill}>
                <View style={styles.statusDot} />
                <Text style={styles.statusText}>{user?.status || 'Active Employee'}</Text>
              </View>
              <Text style={styles.deptText}>
                {user?.department || 'Department'} • {user?.profileData?.teamName || 'Team'}
              </Text>
              <View style={styles.heroBtns}>
                <TouchableOpacity
                  style={[styles.heroBtn, styles.heroBtnPrimary]}
                  onPress={() => onNavigate?.('Edit Profile')}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.heroBtnPrimaryText, isDark && { color: '#1D4ED8' }]}>Edit Profile</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.heroBtn, styles.heroBtnGhost]}
                  onPress={() => onNavigate?.('Digital ID')}
                  activeOpacity={0.8}
                >
                  <Text style={styles.heroBtnGhostText}>Digital ID</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.heroBtn, styles.heroBtnGhost]}
                  onPress={() => {
                    void Share.share({
                      message: `${fullName} (${user?.employeeCode || empCode}) • ${user?.designation || 'Employee'} • ${user?.department || ''}`,
                    });
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={styles.heroBtnGhostText}>Share</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Body card */}
            <View style={styles.bodyWrap}>
              {(() => {
                const checks = [
                  fullName,
                  user?.email,
                  p.mobile || p.phone,
                  p.dob,
                  p.gender,
                  p.currentAddress,
                  p.emergencyName,
                  p.bankName,
                  p.qualification,
                  user?.avatarUrl,
                ];
                const filled = checks.filter((v) => Boolean(String(v || '').trim())).length;
                const pct = Math.round((filled / checks.length) * 100);
                return (
                  <View style={[styles.completionCard, isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
                    <View style={styles.completionRow}>
                      <View style={styles.sectionLeft}>
                        <View style={styles.sectionBar} />
                        <Text style={[styles.completionTitle, isDark && { color: '#E2E8F0' }]}>Profile Completion</Text>
                      </View>
                      <Text style={styles.completionPct}>{pct}%</Text>
                    </View>
                    <View style={[styles.progressTrack, isDark && { backgroundColor: '#1E293B' }]}>
                      <View
                        style={[
                          styles.progressFill,
                          { width: `${pct}%`, backgroundColor: pct >= 80 ? '#059669' : '#2563EB' },
                        ]}
                      />
                    </View>
                    <Text style={[styles.completionHint, isDark && { color: '#94A3B8' }]}>Complete your profile for better experience</Text>
                  </View>
                );
              })()}

              <View style={styles.sectionHeader}>
                <View style={styles.sectionLeft}>
                  <View style={styles.sectionBar} />
                  <Text style={[styles.sectionTitle, isDark && { color: '#E2E8F0' }]}>Overview</Text>
                </View>
              </View>
              <View style={styles.overviewGrid}>
                {[
                  { label: 'Joining Date', val: user?.profileData?.joiningDate || '—', icon: 'calendar-outline' as const },
                  { label: 'Department', val: user?.department || '—', icon: 'business-outline' as const },
                  { label: 'Reporting Manager', val: user?.profileData?.reportingManager || '—', icon: 'person-outline' as const },
                  { label: 'Work Mode', val: user?.profileData?.workMode || '—', icon: 'laptop-outline' as const },
                ].map((item) => (
                  <View key={item.label} style={[styles.overviewCard, isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
                    <View style={[styles.overviewIcon, isDark && { backgroundColor: '#1E3A8A' }]}>
                      <Ionicons name={item.icon} size={16} color={isDark ? '#93C5FD' : '#2563EB'} />
                    </View>
                    <Text style={[styles.overviewLabel, isDark && { color: '#94A3B8' }]}>{item.label}</Text>
                    <Text style={[styles.overviewVal, isDark && { color: '#F1F5F9' }]} numberOfLines={1}>{item.val}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.sectionHeader}>
                <View style={styles.sectionLeft}>
                  <View style={styles.sectionBar} />
                  <Text style={[styles.sectionTitle, isDark && { color: '#E2E8F0' }]}>Profile Sections</Text>
                </View>
              </View>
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
                    <View style={[styles.sectionRow, isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
                      <View style={[styles.secIconBox, { backgroundColor: isDark ? '#1E293B' : sec.iconBg }]}>
                        <Ionicons name={sec.icon} size={18} color={sec.iconColor} />
                      </View>
                      <View style={styles.secTextWrap}>
                        <Text style={[styles.secTitle, isDark && { color: '#F1F5F9' }]}>{sec.title}</Text>
                        <Text style={[styles.secSub, isDark && { color: '#94A3B8' }]} numberOfLines={1}>{sec.subtitle}</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={18} color={isDark ? '#64748B' : '#94A3B8'} />
                    </View>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={[styles.footerCard, isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
                <View style={[styles.footerIcon, isDark && { backgroundColor: '#1E3A8A' }]}>
                  <Ionicons name="document-attach-outline" size={22} color={isDark ? '#93C5FD' : '#2563EB'} />
                </View>
                <View style={styles.footerContent}>
                  <Text style={[styles.footerTitle, isDark && { color: '#F1F5F9' }]}>Profile Update Requests</Text>
                  <Text style={[styles.footerSub, isDark && { color: '#94A3B8' }]}>Track your pending and approved profile changes.</Text>
                  <TouchableOpacity onPress={() => onNavigate?.('HR Requests')} activeOpacity={0.7}>
                    <View style={styles.footerLinkRow}>
                      <Text style={[styles.footerLink, isDark && { color: '#60A5FA' }]}>View Request History</Text>
                      <Ionicons name="arrow-forward" size={14} color={isDark ? '#60A5FA' : '#2563EB'} />
                    </View>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </ScrollView>

          <Modal visible={!!detailModal} transparent animationType="slide" onRequestClose={() => setDetailModal(null)}>
            <View style={styles.modalBackdrop}>
              <View style={[styles.modalBox, isDark && { backgroundColor: '#0F172A' }]}>
                <View style={styles.modalHeader}>
                  <Text style={[styles.modalTitle, isDark && { color: '#F8FAFC' }]}>{detailModal?.title}</Text>
                  <TouchableOpacity onPress={() => setDetailModal(null)}>
                    <Ionicons name="close" size={22} color={isDark ? '#94A3B8' : '#64748B'} />
                  </TouchableOpacity>
                </View>
                {(detailModal?.rows || []).map((r) => (
                  <View key={r.label} style={[styles.modalRow, isDark && { borderBottomColor: '#1E293B' }]}>
                    <Text style={[styles.modalLabel, isDark && { color: '#94A3B8' }]}>{r.label}</Text>
                    <Text style={[styles.modalVal, isDark && { color: '#F1F5F9' }]}>{r.value}</Text>
                  </View>
                ))}
                <View style={styles.modalActions}>
                  <Button mode="outlined" style={{ flex: 1 }} onPress={() => setDetailModal(null)}>
                    Close
                  </Button>
                  <Button
                    mode="contained"
                    style={{ flex: 1 }}
                    buttonColor="#2563EB"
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
  safe: { flex: 1, backgroundColor: '#F1F5F9' },
  scroll: { paddingBottom: 32 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, backgroundColor: '#F1F5F9' },
  muted: { color: '#64748B', fontWeight: '600' },
  fixedTopBar: {
    backgroundColor: '#1D4ED8',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 28) + 12 : 12,
    paddingBottom: 14,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  headerTitle: { color: '#FFFFFF', fontWeight: '800', fontSize: 18, letterSpacing: -0.3 },
  hero: {
    backgroundColor: '#1D4ED8',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 48,
    alignItems: 'center',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
  },
  heroGlowLg: {
    position: 'absolute',
    top: -60,
    right: -40,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.09)',
  },
  heroGlowSm: {
    position: 'absolute',
    top: 20,
    left: -30,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  avatarWrap: { position: 'relative', marginBottom: 12 },
  avatarRing: { backgroundColor: '#3B82F6', borderWidth: 3, borderColor: 'rgba(255,255,255,0.55)' },
  avatarLabel: { fontWeight: '800', color: '#FFFFFF' },
  avatarBadge: {
    position: 'absolute',
    right: 2,
    bottom: 2,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#059669',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#1D4ED8',
  },
  name: { color: '#FFFFFF', fontWeight: '900', fontSize: 24, letterSpacing: -0.5, textAlign: 'center' },
  subText: { color: 'rgba(255,255,255,0.78)', fontSize: 13, fontWeight: '500', marginTop: 4, textAlign: 'center' },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    marginTop: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  statusDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#34D399' },
  statusText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  deptText: { color: 'rgba(255,255,255,0.68)', fontSize: 12, marginTop: 8 },
  heroBtns: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 16, justifyContent: 'center' },
  heroBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  heroBtnPrimary: { backgroundColor: '#FFFFFF' },
  heroBtnPrimaryText: { color: '#1D4ED8', fontWeight: '800', fontSize: 13 },
  heroBtnGhost: { backgroundColor: 'rgba(255,255,255,0.16)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)' },
  heroBtnGhostText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  bodyWrap: { paddingHorizontal: 16, marginTop: -24 },
  completionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOpacity: 0.08,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 5,
  },
  completionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionBar: { width: 4, height: 18, borderRadius: 2, backgroundColor: '#2563EB' },
  completionTitle: { color: '#0F172A', fontWeight: '800', fontSize: 15 },
  completionPct: { color: '#2563EB', fontWeight: '900', fontSize: 16 },
  progressTrack: { height: 8, borderRadius: 4, backgroundColor: '#E2E8F0', overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
  completionHint: { color: '#64748B', fontSize: 12, marginTop: 10 },
  sectionHeader: { marginTop: 24, marginBottom: 12 },
  sectionTitle: { color: '#0F172A', fontWeight: '800', fontSize: 17, letterSpacing: -0.3 },
  overviewGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  overviewCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  overviewIcon: { width: 32, height: 32, borderRadius: 10, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  overviewLabel: { color: '#64748B', fontSize: 11, fontWeight: '600' },
  overviewVal: { color: '#0F172A', fontSize: 14, fontWeight: '800' },
  sectionList: { gap: 10 },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  secIconBox: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  secTextWrap: { flex: 1 },
  secTitle: { color: '#0F172A', fontWeight: '700', fontSize: 14 },
  secSub: { color: '#64748B', marginTop: 2, fontSize: 12 },
  footerCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    gap: 14,
    marginTop: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  footerIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  footerContent: { flex: 1 },
  footerTitle: { color: '#0F172A', fontWeight: '800', fontSize: 15 },
  footerSub: { color: '#64748B', marginTop: 4, fontSize: 13, lineHeight: 18 },
  footerLinkRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 },
  footerLink: { color: '#2563EB', fontSize: 13, fontWeight: '800' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'center', padding: 20 },
  modalBox: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, gap: 8 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  modalTitle: { fontWeight: '900', color: '#0F172A', fontSize: 18, letterSpacing: -0.3 },
  modalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F1F5F9', gap: 12 },
  modalLabel: { color: '#64748B', fontWeight: '600', flex: 1, fontSize: 13 },
  modalVal: { color: '#0F172A', fontWeight: '700', textAlign: 'right', flex: 1.3, fontSize: 13 },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 16 },
});