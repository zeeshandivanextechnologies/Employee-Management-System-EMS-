import React, { useEffect, useState } from 'react';
import { Platform, SafeAreaView, ScrollView, StatusBar, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Avatar, Button, Chip, Text } from 'react-native-paper';
import { colors } from '../../theme/tokens';
import { translateTitle, useAppLang } from '../../theme/i18n';
import { useAppTheme } from '../../context/ThemeContext';
import { apiClient, getEmployeeCode } from '../../config/api';

const quickLinks: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  target: string;
  bg: string;
  fg: string;
}[] = [
    { label: 'Check In / Out', icon: 'time-outline', target: 'Check In / Out', bg: '#EFF6FF', fg: '#2563EB' },
    { label: 'Apply Leave', icon: 'airplane-outline', target: 'Apply Leave', bg: '#ECFDF5', fg: '#059669' },
    { label: 'Meetings', icon: 'videocam-outline', target: 'Meetings', bg: '#F5F3FF', fg: '#7C3AED' },
    { label: 'My Projects', icon: 'folder-open-outline', target: 'My Projects', bg: '#EFF6FF', fg: '#2563EB' },
    { label: 'My Tasks', icon: 'checkbox-outline', target: 'My Tasks', bg: '#F5F3FF', fg: '#7C3AED' },
    { label: 'Timesheet', icon: 'timer-outline', target: 'Timesheet', bg: '#ECFDF5', fg: '#059669' },
    { label: 'My Salary', icon: 'wallet-outline', target: 'My Salary', bg: '#FFFBEB', fg: '#D97706' },
    { label: 'Expenses', icon: 'card-outline', target: 'Expense Claims', bg: '#FEF2F2', fg: '#DC2626' },
    { label: 'HR Requests', icon: 'document-attach-outline', target: 'HR Requests', bg: '#E0F2FE', fg: '#0284C7' },
    { label: 'My Career', icon: 'trending-up-outline', target: 'My Career', bg: '#ECFDF5', fg: '#059669' },
    { label: 'Helpdesk', icon: 'headset-outline', target: 'Helpdesk', bg: '#FFFBEB', fg: '#D97706' },
    { label: 'Exit & Resign', icon: 'exit-outline', target: 'Exit & Resignation', bg: '#FEF2F2', fg: '#DC2626' },
    { label: 'My Shift', icon: 'time-outline', target: 'My Shift', bg: '#EFF6FF', fg: '#2563EB' },
    { label: 'My Travel', icon: 'airplane-outline', target: 'My Travel', bg: '#ECFDF5', fg: '#059669' },
    { label: 'My Loans', icon: 'cash-outline', target: 'My Loans', bg: '#FFFBEB', fg: '#D97706' },
    { label: 'AI Assistant', icon: 'sparkles-outline', target: 'AI Assistant', bg: '#F5F3FF', fg: '#7C3AED' },
    { label: 'Digital ID', icon: 'id-card-outline', target: 'Digital Wallet', bg: '#E0F2FE', fg: '#0284C7' },
    { label: 'Rewards', icon: 'trophy-outline', target: 'Rewards & Engagement', bg: '#FEF2F2', fg: '#DC2626' },
    { label: 'Settings', icon: 'settings-outline', target: 'Settings', bg: '#F1F5F9', fg: '#475569' },
  ];

function getGreeting() {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good Morning,';
  if (hr < 17) return 'Good Afternoon,';
  return 'Good Evening,';
}

export default function HomeDashboardScreen({ onNavigate }: { onNavigate?: (s: string) => void }) {
  const lang = useAppLang();
  const { isDark } = useAppTheme();
  const empCode = getEmployeeCode();
  const [user, setUser] = useState<any>(null);
  const [nextMeeting, setNextMeeting] = useState<any>(null);
  const [todayAttendance, setTodayAttendance] = useState<any>(null);
  const [defaultShift, setDefaultShift] = useState<string>('');
  const [dynamicQuickLinks, setDynamicQuickLinks] = useState(quickLinks);
  const [daysPresent, setDaysPresent] = useState<number>(0);
  const [leaveBalance, setLeaveBalance] = useState<number>(0);
  const [openTasks, setOpenTasks] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    const profileReq = apiClient
      .get(`/account/employee-profile?employeeCode=${encodeURIComponent(empCode)}`)
      .then((r) => r.data)
      .then((data) => {
        if (active && data?.success && data.user) setUser(data.user);
      })
      .catch(() => { });

    const meetingsReq = apiClient
      .get('/meetings')
      .then((r) => r.data)
      .then((data) => {
        if (active && data?.success && Array.isArray(data.data)) {
          const upcoming = data.data.find(
            (m: any) => m.status === 'Scheduled' || m.status === 'In Progress'
          );
          if (upcoming) setNextMeeting(upcoming);
        }
      })
      .catch(() => { });

    const attendanceReq = apiClient
      .get(`/attendance/my-records?employeeId=${encodeURIComponent(empCode)}`)
      .then((r) => r.data)
      .then((data) => {
        if (active && data?.success) {
          if (Array.isArray(data.records)) {
            const d = new Date();
            const todayStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            const todayRec = data.records.find((r: any) => r.attendance_date === todayStr) || null;
            setTodayAttendance(todayRec);
          }
          if (typeof data.summary?.presentDays === 'number') {
            setDaysPresent(data.summary.presentDays);
          }
        }
      })
      .catch(() => { });

    const tasksReq = apiClient
      .get('/tasks')
      .then((r) => r.data)
      .then((data) => {
        const list = Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data?.tasks)
            ? data.tasks
            : Array.isArray(data)
              ? data
              : [];
        if (active) {
          const openCount = list.filter(
            (t: any) => t.status !== 'Done' && t.status !== 'Completed'
          ).length;
          setOpenTasks(openCount);
        }
      })
      .catch(() => { });

    const leavesReq = apiClient
      .get('/leaves/policies')
      .then((r) => r.data)
      .then((data) => {
        const list = Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data?.policies)
            ? data.policies
            : Array.isArray(data)
              ? data
              : [];
        if (active) {
          const total = list.reduce(
            (sum: number, p: any) =>
              sum + Number(p.days_per_year ?? p.daysPerYear ?? p.annualQuota ?? 0),
            0
          );
          setLeaveBalance(total);
        }
      })
      .catch(() => { });

    const shiftsReq = apiClient
      .get('/shifts')
      .then((r) => r.data)
      .then((data) => {
        const list = Array.isArray(data?.data) ? data.data : Array.isArray(data?.shifts) ? data.shifts : [];
        if (active && list.length > 0) {
          const s = list[0];
          const fmt = (t: string) => {
            const [hh, mm] = String(t).split(':');
            const h = Number(hh);
            if (Number.isNaN(h)) return t;
            const ampm = h >= 12 ? 'PM' : 'AM';
            const h12 = h % 12 || 12;
            return `${String(h12).padStart(2, '0')}:${(mm || '00').slice(0, 2)} ${ampm}`;
          };
          const label = s.startTime && s.endTime ? `${fmt(s.startTime)} - ${fmt(s.endTime)}` : s.shiftName || s.name || '';
          if (label) setDefaultShift(label);
        }
      })
      .catch(() => { });

    apiClient
      .get('/app-config')
      .then((res) => {
        const cfg = res.data?.data || res.data || {};
        if (Array.isArray(cfg?.quickLinks) && cfg.quickLinks.length > 0) {
          setDynamicQuickLinks(cfg.quickLinks);
        }
      })
      .catch(() => {});

    Promise.allSettled([profileReq, meetingsReq, attendanceReq, tasksReq, leavesReq, shiftsReq]).finally(() => {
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

  const stats = [
    { value: daysPresent, label: 'Days Present', icon: 'checkmark-circle-outline' as const, color: '#2563EB', bg: '#EFF6FF' },
    { value: leaveBalance, label: 'Leave Balance', icon: 'calendar-outline' as const, color: '#059669', bg: '#ECFDF5' },
    { value: openTasks, label: 'Open Tasks', icon: 'checkbox-outline' as const, color: '#D97706', bg: '#FFFBEB' },
  ];

  return (
    <SafeAreaView style={[styles.safe, isDark && { backgroundColor: '#020617' }]}>
      <StatusBar barStyle="light-content" />
      {loading ? (
        <View style={[styles.loadingBox, isDark && { backgroundColor: '#020617' }]}>
          <ActivityIndicator size="large" color={isDark ? '#60A5FA' : '#2563EB'} />
          <Text style={[styles.loadingText, isDark && { color: '#94A3B8' }]}>Loading dashboard...</Text>
        </View>
      ) : (
        <>
          {/* Hero header — fixed */}
          <View style={styles.hero}>
            <View style={styles.heroGlowLg} pointerEvents="none" />
            <View style={styles.heroGlowSm} pointerEvents="none" />
            <View style={styles.heroTop}>
              <View style={styles.userRow}>
                {user?.avatarUrl ? (
                  <Avatar.Image size={48} source={{ uri: user.avatarUrl }} style={styles.avatar} />
                ) : (
                  <Avatar.Text
                    size={48}
                    label={initials}
                    style={styles.avatar}
                    labelStyle={styles.avatarLabel}
                  />
                )}
                <View style={styles.userText}>
                  <Text style={styles.greeting}>{getGreeting()}</Text>
                  <Text style={styles.name}>{fullName}</Text>
                  <Text style={styles.role}>
                    {user?.designation || 'Employee'} • {user?.employeeCode || empCode}
                  </Text>
                </View>
              </View>
              <View style={styles.headerActions}>
                <TouchableOpacity
                  style={styles.iconBtn}
                  onPress={() => onNavigate?.('Notifications')}
                  activeOpacity={0.8}
                >
                  <Ionicons name="notifications-outline" size={19} color="#FFFFFF" />
                  <View style={styles.dot} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.iconBtn}
                  onPress={() => onNavigate?.('Announcements')}
                  activeOpacity={0.8}
                >
                  <Ionicons name="megaphone-outline" size={19} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Floating shift card */}
          <View style={styles.shiftWrap}>
            <View style={[styles.shiftCard, isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
              <View style={[styles.shiftIcon, isDark && { backgroundColor: '#1E3A8A' }]}>
                <Ionicons name="time-outline" size={20} color={isDark ? '#93C5FD' : '#2563EB'} />
              </View>
              <View style={styles.shiftText}>
                <Text style={[styles.shiftLabel, isDark && { color: '#60A5FA' }]}>
                  TODAY&apos;S SHIFT ({user?.profileData?.workShift || defaultShift || 'Not Assigned'})
                </Text>
                <Text style={[styles.shiftTime, isDark && { color: '#F1F5F9' }]} numberOfLines={1}>
                  {todayAttendance?.check_in && !todayAttendance?.check_out
                    ? `Checked in at ${todayAttendance.check_in}`
                    : todayAttendance?.check_in && todayAttendance?.check_out
                      ? `Checked out at ${todayAttendance.check_out}`
                      : 'Not checked in today'}
                </Text>
              </View>
              <Button
                mode="contained"
                compact
                onPress={() => onNavigate?.('Check In / Out')}
                style={styles.punchBtn}
                labelStyle={styles.punchLabel}
              >
                {todayAttendance?.check_in && !todayAttendance?.check_out ? 'Punch Out' : 'Punch In'}
              </Button>
            </View>
          </View>

          {/* Scrollable body */}
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            <View style={styles.body}>
              {/* Stats */}
              <View style={styles.statsRow}>
                {stats.map((s) => (
                  <View key={s.label} style={[styles.statCard, isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
                    <View style={[styles.statIcon, { backgroundColor: isDark ? '#1E293B' : s.bg }]}>
                      <Ionicons name={s.icon} size={17} color={s.color} />
                    </View>
                    <Text style={[styles.statVal, { color: s.color }]}>{s.value}</Text>
                    <Text style={[styles.statLabel, isDark && { color: '#94A3B8' }]} numberOfLines={1}>{s.label}</Text>
                  </View>
                ))}
              </View>

              {/* Quick Actions */}
              <View style={styles.sectionRow}>
                <View style={styles.sectionLeft}>
                  <View style={[styles.sectionBar, isDark && { backgroundColor: '#60A5FA' }]} />
                  <Text style={[styles.sectionTitle, isDark && { color: '#E5E7EB' }]}>Quick Actions</Text>
                </View>
                <Text style={[styles.sectionCount, isDark && { color: '#9CA3AF' }]}>{quickLinks.length} services</Text>
              </View>
              <View style={styles.grid}>
                {dynamicQuickLinks.map((item) => (
                  <TouchableOpacity
                    key={item.label}
                    style={styles.gridItem}
                    onPress={() => onNavigate?.(item.target)}
                    activeOpacity={0.75}
                  >
                    <View style={[styles.gridSurface, isDark && { backgroundColor: '#020617', borderColor: '#1E293B' }]}>
                      <View style={[styles.gridIcon, { backgroundColor: isDark ? '#0F172A' : item.bg }]}>
                        <Ionicons name={item.icon} size={19} color={item.fg} />
                      </View>
                      <Text style={[styles.gridLabel, isDark && { color: '#E5E7EB' }]} numberOfLines={2}>
                        {translateTitle(item.label, lang)}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Upcoming */}
              <View style={styles.sectionRow}>
                <View style={styles.sectionLeft}>
                  <View style={[styles.sectionBar, isDark && { backgroundColor: '#60A5FA' }]} />
                  <Text style={[styles.sectionTitle, isDark && { color: '#E5E7EB' }]}>Upcoming</Text>
                </View>
                <TouchableOpacity
                  onPress={() => onNavigate?.('Meetings')}
                  activeOpacity={0.7}
                  style={styles.viewAllRow}
                >
                  <Text style={[styles.viewAllText, isDark && { color: '#60A5FA' }]}>View All</Text>
                  <Ionicons name="arrow-forward" size={13} color={isDark ? '#60A5FA' : '#2563EB'} />
                </TouchableOpacity>
              </View>
              <View style={[styles.upcomingCard, isDark && { backgroundColor: '#020617', borderColor: '#1E293B' }]}>
                <View style={styles.upcomingRow}>
                  <View style={[styles.upcomingIcon, isDark && { backgroundColor: '#0F172A' }]}>
                    <Ionicons name="videocam-outline" size={20} color="#7C3AED" />
                  </View>
                  <View style={styles.upcomingText}>
                    <Text style={[styles.upcomingTitle, isDark && { color: '#E5E7EB' }]} numberOfLines={1}>
                      {nextMeeting ? nextMeeting.title : 'Check Meetings for schedule'}
                    </Text>
                    <Text style={[styles.upcomingMeta, isDark && { color: '#9CA3AF' }]} numberOfLines={2}>
                      {nextMeeting
                        ? `${nextMeeting.location} • Host: ${nextMeeting.organizerName}`
                        : 'Tap View All to see all scheduled meetings'}
                    </Text>
                  </View>
                </View>
                <View style={styles.chipRow}>
                  <Chip compact style={[styles.chip, isDark && { backgroundColor: '#1E293B' }]} textStyle={[styles.chipText, isDark && { color: '#60A5FA' }]}>
                    {nextMeeting
                      ? `${nextMeeting.meetingDate} • ${nextMeeting.startTime}`
                      : 'No Upcoming Meetings'}
                  </Chip>
                </View>
              </View>
            </View>
          </ScrollView>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 0) : 0,
  },
  loadingBox: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, backgroundColor: '#F8FAFC' },
  loadingText: { color: '#64748B', fontSize: 14, fontWeight: '600' },
  hero: {
    backgroundColor: '#1D4ED8',
    paddingHorizontal: 18,
    paddingTop: Platform.OS === 'android' ? 16 : 18,
    paddingBottom: 46,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
  },
  heroGlowLg: {
    position: 'absolute',
    top: -70,
    right: -50,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(255,255,255,0.09)',
  },
  heroGlowSm: {
    position: 'absolute',
    top: 30,
    right: 70,
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  heroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  avatar: { backgroundColor: '#3B82F6', borderWidth: 2, borderColor: 'rgba(255,255,255,0.55)' },
  avatarLabel: { fontWeight: '800', fontSize: 16, color: '#FFFFFF' },
  userText: { flex: 1 },
  greeting: { color: 'rgba(255,255,255,0.78)', fontWeight: '600', fontSize: 11 },
  name: { color: '#FFFFFF', fontWeight: '900', letterSpacing: -0.4, fontSize: 21, marginTop: 2 },
  role: { color: 'rgba(255,255,255,0.68)', fontWeight: '500', fontSize: 10, marginTop: 3 },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#EF4444',
    borderWidth: 1.5,
    borderColor: '#1D4ED8',
  },
  shiftWrap: { marginHorizontal: 16, marginTop: -30, zIndex: 2 },
  shiftCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 20,
    gap: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOpacity: 0.1,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  shiftIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shiftText: { flex: 1 },
  shiftLabel: { color: '#2563EB', fontWeight: '800', letterSpacing: 0.4, fontSize: 9 },
  shiftTime: { color: '#0F172A', fontWeight: '700', marginTop: 4, fontSize: 12 },
  punchBtn: { borderRadius: 10 },
  punchLabel: { fontSize: 11, fontWeight: '800' },
  scroll: { paddingBottom: 24 },
  body: { padding: 16, paddingTop: 18, gap: 18 },
  statsRow: { flexDirection: 'row', gap: 10 },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 6,
    gap: 5,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  statIcon: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  statVal: { fontWeight: '900', fontSize: 22, lineHeight: 26 },
  statLabel: { color: '#64748B', fontWeight: '600', textAlign: 'center', fontSize: 10 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionBar: { width: 4, height: 16, borderRadius: 2, backgroundColor: '#2563EB' },
  sectionTitle: { color: '#0F172A', fontSize: 16, fontWeight: '800', letterSpacing: -0.2 },
  sectionCount: { color: '#94A3B8', fontSize: 10, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  gridItem: { width: '31.2%' },
  gridSurface: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  gridIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  gridLabel: {
    color: '#334155',
    fontWeight: '600',
    textAlign: 'center',
    fontSize: 10,
    lineHeight: 13,
    minHeight: 26,
  },
  viewAllRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  viewAllText: { color: '#2563EB', fontWeight: '800', fontSize: 11 },
  upcomingCard: {
    backgroundColor: '#FFFFFF',
    gap: 12,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  upcomingRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  upcomingIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#F5F3FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  upcomingText: { flex: 1 },
  upcomingTitle: { color: '#0F172A', fontWeight: '800', fontSize: 14 },
  upcomingMeta: { color: '#64748B', fontSize: 11, lineHeight: 16, marginTop: 3 },
  chipRow: { flexDirection: 'row' },
  chip: { backgroundColor: '#EFF6FF', alignSelf: 'flex-start' },
  chipText: { fontSize: 10, fontWeight: '700', color: '#2563EB' },
});
