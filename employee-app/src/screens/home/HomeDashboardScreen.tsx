import React, { useEffect, useState } from 'react';
import { Platform, SafeAreaView, ScrollView, StatusBar, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Avatar, Button, Chip, Surface, Text } from 'react-native-paper';
import { Card, SectionTitle } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { t, translateTitle, useAppLang } from '../../theme/i18n';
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
  const empCode = getEmployeeCode();
  const [user, setUser] = useState<any>(null);
  const [nextMeeting, setNextMeeting] = useState<any>(null);
  const [todayAttendance, setTodayAttendance] = useState<any>(null);
  const [defaultShift, setDefaultShift] = useState<string>('');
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
          const label = s.startTime && s.endTime ? `${s.startTime} - ${s.endTime}` : s.shiftName || s.name || '';
          if (label) setDefaultShift(label);
        }
      })
      .catch(() => { });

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

  return (
    <SafeAreaView style={styles.safe}>
      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 10 }}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={{ color: colors.textMuted }}>Loading dashboard...</Text>
        </View>
      ) : (
        <>
          {/* Fixed Top Bar (Does not scroll) */}
          <Surface elevation={1} style={styles.header}>
            <View style={styles.headerTop}>
              <View style={styles.userRow}>
                {user?.avatarUrl ? (
                  <Avatar.Image size={46} source={{ uri: user.avatarUrl }} style={styles.avatar} />
                ) : (
                  <Avatar.Text
                    size={46}
                    label={initials}
                    style={styles.avatar}
                    labelStyle={styles.avatarLabel}
                  />
                )}
                <View>
                  <Text variant="labelMedium" style={styles.greeting}>
                    {getGreeting()}
                  </Text>
                  <Text variant="titleLarge" style={styles.name}>
                    {fullName}
                  </Text>
                  <Text variant="labelSmall" style={styles.role}>
                    {user?.designation || 'Employee'} • {user?.employeeCode || empCode}
                  </Text>
                </View>
              </View>
              <View style={styles.headerActions}>
                <TouchableOpacity
                  style={styles.iconBtn}
                  onPress={() => onNavigate?.('Notifications')}
                >
                  <Ionicons name="notifications-outline" size={20} color={colors.navy} />
                  <View style={styles.dot} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.iconBtn}
                  onPress={() => onNavigate?.('Announcements')}
                >
                  <Ionicons name="megaphone-outline" size={20} color={colors.navy} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Shift Banner */}
            <View style={styles.shiftCard}>
              <View style={{ flex: 1 }}>
                <Text variant="labelSmall" style={styles.shiftLabel}>
                  TODAY&apos;S SHIFT ({user?.profileData?.workShift || defaultShift || 'Not Assigned'})
                </Text>
                <Text variant="titleSmall" style={styles.shiftTime}>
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
          </Surface>

          {/* Scrollable Body */}
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            <View style={styles.body}>
              {/* Stats */}
              <View style={styles.statsRow}>
                <Card style={styles.statCard}>
                  <Text variant="headlineSmall" style={[styles.statVal, { color: colors.primary }]}>
                    {daysPresent}
                  </Text>
                  <Text variant="labelSmall" style={styles.statLabel}>
                    Days Present
                  </Text>
                </Card>
                <Card style={styles.statCard}>
                  <Text variant="headlineSmall" style={[styles.statVal, { color: colors.success }]}>
                    {leaveBalance}
                  </Text>
                  <Text variant="labelSmall" style={styles.statLabel}>
                    Leave Balance
                  </Text>
                </Card>
                <Card style={styles.statCard}>
                  <Text variant="headlineSmall" style={[styles.statVal, { color: colors.warning }]}>
                    {openTasks}
                  </Text>
                  <Text variant="labelSmall" style={styles.statLabel}>
                    Open Tasks
                  </Text>
                </Card>
              </View>

              {/* Quick Actions */}
              <SectionTitle title="Quick Actions" />
              <View style={styles.grid}>
                {quickLinks.map((item) => (
                  <TouchableOpacity
                    key={item.label}
                    style={styles.gridItem}
                    onPress={() => onNavigate?.(item.target)}
                    activeOpacity={0.75}
                  >
                    <Surface elevation={1} style={styles.gridSurface}>
                      <View style={[styles.gridIcon, { backgroundColor: item.bg }]}>
                        <Ionicons name={item.icon} size={20} color={item.fg} />
                      </View>
                      <Text variant="labelSmall" style={styles.gridLabel} numberOfLines={1}>
                        {translateTitle(item.label, lang)}
                      </Text>
                    </Surface>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Upcoming */}
              <SectionTitle title="Upcoming" />
              <Card style={styles.upcomingCard}>
                <View style={styles.upcomingRow}>
                  <Chip compact style={styles.chip} textStyle={styles.chipText}>
                    {nextMeeting
                      ? `${nextMeeting.meetingDate} • ${nextMeeting.startTime}`
                      : 'No Upcoming Meetings'}
                  </Chip>
                  <Text
                    variant="labelSmall"
                    style={styles.viewAll}
                    onPress={() => onNavigate?.('Meetings')}
                  >
                    View All →
                  </Text>
                </View>
                <Text variant="titleSmall" style={styles.upcomingTitle}>
                  {nextMeeting ? nextMeeting.title : 'Check Meetings for schedule'}
                </Text>
                <Text variant="bodySmall" style={styles.upcomingMeta}>
                  {nextMeeting
                    ? `${nextMeeting.location} • Host: ${nextMeeting.organizerName}`
                    : 'Tap View All to see all scheduled meetings'}
                </Text>
              </Card>
            </View>
          </ScrollView>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingBottom: 24 },
  header: {
    backgroundColor: colors.surface,
    paddingHorizontal: 18,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) + 12 : 14,
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 16,
    zIndex: 10,
  },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { backgroundColor: colors.primary },
  avatarLabel: { fontWeight: '800', fontSize: 16 },
  greeting: { color: colors.textSecondary, fontWeight: '600' },
  name: { color: colors.navy, fontWeight: '900', letterSpacing: -0.4 },
  role: { color: colors.textMuted, fontWeight: '600' },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    position: 'absolute',
    top: 9,
    right: 9,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.danger,
  },
  shiftCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    padding: 14,
    borderRadius: radius.lg,
    gap: 12,
  },
  shiftLabel: { color: colors.primary, fontWeight: '800', letterSpacing: 0.4, fontSize: 10 },
  shiftTime: { color: colors.navy, fontWeight: '800', marginTop: 2 },
  punchBtn: { borderRadius: radius.sm },
  punchLabel: { fontSize: 12, fontWeight: '800' },
  body: { padding: 16, gap: 14 },
  statsRow: { flexDirection: 'row', gap: 10 },
  statCard: { flex: 1, alignItems: 'center', paddingVertical: 14, gap: 2 },
  statVal: { fontWeight: '900' },
  statLabel: { color: colors.textSecondary, fontWeight: '700', textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  gridItem: { width: '31.2%' },
  gridSurface: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  gridIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridLabel: { color: colors.navy, fontWeight: '700', textAlign: 'center' },
  upcomingCard: { gap: 6 },
  upcomingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chip: { backgroundColor: colors.primaryLight },
  chipText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  viewAll: { color: colors.primary, fontWeight: '700' },
  upcomingTitle: { fontWeight: '800', color: colors.navy },
  upcomingMeta: { color: colors.textSecondary },
});
