import React, { useEffect, useState } from 'react';
import { Platform, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PaperProvider } from 'react-native-paper';
import { colors, fonts, radius } from './src/theme/tokens';
import { t, useAppLang } from './src/theme/i18n';
import { paperTheme } from './src/theme/paperTheme';
import { LanguageProvider, useLanguage } from './src/context/LanguageContext';
import SplashScreen from './src/screens/auth/SplashScreen';
import OnboardingScreen from './src/screens/auth/OnboardingScreen';
import TermsPrivacyScreen from './src/screens/support/TermsPrivacyScreen';
import MyShiftScreen from './src/screens/attendance/MyShiftScreen';
import MyTravelScreen from './src/screens/support/MyTravelScreen';
import MyLoansScreen from './src/screens/finance/MyLoansScreen';
import AiAssistantScreen from './src/screens/support/AiAssistantScreen';
import DigitalWalletScreen from './src/screens/home/DigitalWalletScreen';
import EmployeeDigitalIDScreen from './src/screens/profile/EmployeeDigitalIDScreen';
import RewardsEngagementScreen from './src/screens/support/RewardsEngagementScreen';
import LoginScreen from './src/screens/auth/LoginScreen';
import ForgotPasswordScreen from './src/screens/auth/ForgotPasswordScreen';
import OtpVerificationScreen from './src/screens/auth/OtpVerificationScreen';
import ResetPasswordScreen from './src/screens/auth/ResetPasswordScreen';
import LogoutScreen from './src/screens/auth/LogoutScreen';
import HomeDashboardScreen from './src/screens/home/HomeDashboardScreen';
import MyProfileScreen from './src/screens/home/MyProfileScreen';
import EditProfileScreen from './src/screens/home/EditProfileScreen';
import ChangePasswordScreen from './src/screens/home/ChangePasswordScreen';
import AttendanceScreen from './src/screens/attendance/AttendanceScreen';
import CheckInOutScreen from './src/screens/attendance/CheckInOutScreen';
import AttendanceHistoryScreen from './src/screens/attendance/AttendanceHistoryScreen';
import MonthlyAttendanceCalendarScreen from './src/screens/attendance/MonthlyAttendanceCalendarScreen';
import LeaveApplicationScreen from './src/screens/attendance/LeaveApplicationScreen';
import LeaveHistoryScreen from './src/screens/attendance/LeaveHistoryScreen';
import LeaveBalanceScreen from './src/screens/attendance/LeaveBalanceScreen';
import HolidayCalendarScreen from './src/screens/attendance/HolidayCalendarScreen';
import MyTasksScreen from './src/screens/work/MyTasksScreen';
import TaskDetailsScreen from './src/screens/work/TaskDetailsScreen';
import UpdateTaskStatusScreen from './src/screens/work/UpdateTaskStatusScreen';
import MyProjectsScreen from './src/screens/work/MyProjectsScreen';
import ProjectDetailsScreen from './src/screens/work/ProjectDetailsScreen';
import TimesheetScreen from './src/screens/work/TimesheetScreen';
import AddWorkLogScreen from './src/screens/work/AddWorkLogScreen';
import SalaryDetailsScreen from './src/screens/finance/SalaryDetailsScreen';
import PayslipsScreen from './src/screens/finance/PayslipsScreen';
import ExpenseClaimsScreen from './src/screens/finance/ExpenseClaimsScreen';
import ExpenseSubmissionScreen from './src/screens/finance/ExpenseSubmissionScreen';
import DocumentsScreen from './src/screens/support/DocumentsScreen';
import NotificationsScreen from './src/screens/support/NotificationsScreen';
import AnnouncementsScreen from './src/screens/support/AnnouncementsScreen';
import MeetingsScreen from './src/screens/support/MeetingsScreen';
import HelpdeskScreen from './src/screens/support/HelpdeskScreen';
import RaiseTicketScreen from './src/screens/support/RaiseTicketScreen';
import MyAssetsScreen from './src/screens/support/MyAssetsScreen';
import PerformanceReviewsScreen from './src/screens/support/PerformanceReviewsScreen';
import TrainingCoursesScreen from './src/screens/support/TrainingCoursesScreen';
import CompanyPoliciesScreen from './src/screens/support/CompanyPoliciesScreen';
import SettingsScreen from './src/screens/support/SettingsScreen';
import HRRequestsScreen from './src/screens/support/HRRequestsScreen';
import MyCareerScreen from './src/screens/support/MyCareerScreen';
import ExitResignationScreen from './src/screens/support/ExitResignationScreen';

const authScreens = new Set([
  'Splash Screen',
  'Onboarding',
  'Login',
  'Forgot Password',
  'OTP Verification',
  'Reset Password',
  'Logout',
]);

const tabs = [
  { label: 'Home', target: 'Home Dashboard', icon: 'home-outline' as const, activeIcon: 'home' as const },
  { label: 'Attendance', target: 'Attendance', icon: 'calendar-outline' as const, activeIcon: 'calendar' as const },
  { label: 'Tasks', target: 'My Tasks', icon: 'checkbox-outline' as const, activeIcon: 'checkbox' as const },
  { label: 'Profile', target: 'My Profile', icon: 'person-outline' as const, activeIcon: 'person' as const },
];

function AppContent() {
  const lang = useAppLang();
  const [history, setHistory] = useState<string[]>(['Splash Screen']);

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const id = 'poppins-inter-font';
      if (!document.getElementById(id)) {
        const link = document.createElement('link');
        link.id = id;
        link.rel = 'stylesheet';
        link.href =
          'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@500;600;700;800&display=swap';
        document.head.appendChild(link);
      }
      document.body.style.fontFamily = fonts.sans || '"Poppins", "Inter", sans-serif';
    }
  }, []);
  const current = history[history.length - 1] || 'Home Dashboard';

  const navigate = (screen: string) => {
    setHistory((prev) => {
      if (prev[prev.length - 1] === screen) return prev;
      return [...prev, screen];
    });
  };

  const goBack = () => {
    setHistory((prev) => {
      if (prev.length > 1) return prev.slice(0, -1);
      return ['Home Dashboard'];
    });
  };

  const renderScreen = () => {
    switch (current) {
      case 'Splash Screen':
        return <SplashScreen onNavigate={navigate} />;
      case 'Onboarding':
        return <OnboardingScreen onNavigate={navigate} />;
      case 'Terms & Privacy':
        return <TermsPrivacyScreen onBack={goBack} />;
      case 'My Shift':
        return <MyShiftScreen onBack={goBack} />;
      case 'My Travel':
        return <MyTravelScreen onBack={goBack} />;
      case 'My Loans':
        return <MyLoansScreen onBack={goBack} />;
      case 'AI Assistant':
        return <AiAssistantScreen onBack={goBack} />;
      case 'Digital Wallet':
        return <DigitalWalletScreen onBack={goBack} onNavigate={navigate} />;
      case 'Digital ID':
        return <EmployeeDigitalIDScreen onBack={goBack} />;
      case 'Rewards & Engagement':
        return <RewardsEngagementScreen onBack={goBack} />;
      case 'Login':
        return <LoginScreen onNavigate={navigate} />;
      case 'Forgot Password':
        return <ForgotPasswordScreen onBack={() => navigate('Login')} onNavigate={navigate} />;
      case 'OTP Verification':
        return <OtpVerificationScreen onBack={() => navigate('Forgot Password')} onNavigate={navigate} />;
      case 'Reset Password':
        return <ResetPasswordScreen onBack={() => navigate('OTP Verification')} onNavigate={navigate} />;
      case 'Logout':
        return <LogoutScreen onBack={goBack} onNavigate={navigate} />;
      case 'Home Dashboard':
        return <HomeDashboardScreen onNavigate={navigate} />;
      case 'My Profile':
        return <MyProfileScreen onBack={goBack} onNavigate={navigate} />;
      case 'Edit Profile':
        return <EditProfileScreen onBack={() => navigate('My Profile')} />;
      case 'Change Password':
        return <ChangePasswordScreen onBack={goBack} />;
      case 'Attendance':
        return <AttendanceScreen onBack={goBack} onNavigate={navigate} />;
      case 'Check In / Out':
      case 'Check In / Check Out':
        return <CheckInOutScreen onBack={goBack} />;
      case 'Attendance History':
        return <AttendanceHistoryScreen onBack={() => navigate('Attendance')} />;
      case 'Monthly Attendance Calendar':
        return <MonthlyAttendanceCalendarScreen onBack={() => navigate('Attendance')} />;
      case 'Leave Application':
      case 'Apply Leave':
        return <LeaveApplicationScreen onBack={goBack} />;
      case 'Leave History':
      case 'My Leave Requests':
        return <LeaveHistoryScreen onBack={goBack} />;
      case 'Leave Balance':
        return <LeaveBalanceScreen onBack={goBack} onNavigate={navigate} />;
      case 'Holiday Calendar':
      case 'Company Holidays':
        return <HolidayCalendarScreen onBack={goBack} />;
      case 'My Tasks':
        return <MyTasksScreen onBack={goBack} onNavigate={navigate} />;
      case 'Task Details':
        return <TaskDetailsScreen onBack={() => navigate('My Tasks')} onNavigate={navigate} />;
      case 'Update Task Status':
        return <UpdateTaskStatusScreen onBack={() => navigate('Task Details')} />;
      case 'My Projects':
        return <MyProjectsScreen onBack={goBack} onNavigate={navigate} />;
      case 'Project Details':
        return <ProjectDetailsScreen onBack={() => navigate('My Projects')} onNavigate={navigate} />;
      case 'Timesheet':
        return <TimesheetScreen onBack={goBack} onNavigate={navigate} />;
      case 'Add Work Log':
        return <AddWorkLogScreen onBack={() => navigate('Timesheet')} />;
      case 'Salary Details':
      case 'My Salary':
        return <SalaryDetailsScreen onBack={goBack} />;
      case 'Payslips':
      case 'Salary Slips':
        return <PayslipsScreen onBack={goBack} />;
      case 'Expense Claims':
        return <ExpenseClaimsScreen onBack={goBack} onNavigate={navigate} />;
      case 'Expense Submission':
      case 'Add Expense':
        return <ExpenseSubmissionScreen onBack={goBack} />;
      case 'Documents':
      case 'My Documents':
        return <DocumentsScreen onBack={goBack} />;
      case 'Notifications':
        return <NotificationsScreen onBack={goBack} />;
      case 'Announcements':
        return <AnnouncementsScreen onBack={goBack} />;
      case 'Meetings':
        return <MeetingsScreen onBack={goBack} />;
      case 'Helpdesk':
        return <HelpdeskScreen onBack={goBack} onNavigate={navigate} />;
      case 'Raise Ticket':
        return <RaiseTicketScreen onBack={() => navigate('Helpdesk')} />;
      case 'My Assets':
        return <MyAssetsScreen onBack={goBack} />;
      case 'Performance Reviews':
        return <PerformanceReviewsScreen onBack={goBack} />;
      case 'Training & Courses':
        return <TrainingCoursesScreen onBack={goBack} />;
      case 'Company Policies':
        return <CompanyPoliciesScreen onBack={goBack} />;
      case 'Settings':
        return <SettingsScreen onBack={goBack} onNavigate={navigate} />;
      case 'HR Requests':
        return <HRRequestsScreen onBack={goBack} />;
      case 'My Career':
        return <MyCareerScreen onBack={goBack} />;
      case 'Exit & Resignation':
        return <ExitResignationScreen onBack={goBack} />;
      default:
        return <HomeDashboardScreen onNavigate={navigate} />;
    }
  };

  const { scaleFactor } = useLanguage();
  const scaledTheme = React.useMemo(() => {
    const fontsMap: any = {};
    for (const [k, v] of Object.entries(paperTheme.fonts || {})) {
      const item: any = v;
      fontsMap[k] = item?.fontSize ? { ...item, fontSize: Math.round(item.fontSize * scaleFactor) } : item;
    }
    return { ...paperTheme, fonts: fontsMap };
  }, [scaleFactor]);

  return (
    <PaperProvider theme={scaledTheme}>
      <View style={styles.root}>
      <View style={styles.screen}>{renderScreen()}</View>
      {!authScreens.has(current) && (
        <SafeAreaView style={styles.tabSafe}>
          <View style={styles.tabBar}>
            {tabs.map((tabItem) => {
              const active = current === tabItem.target;
              return (
                <TouchableOpacity
                  key={tabItem.target}
                  style={[styles.tabItem, active && styles.tabItemActive]}
                  onPress={() => navigate(tabItem.target)}
                  activeOpacity={0.75}
                >
                  <Ionicons
                    name={active ? tabItem.activeIcon : tabItem.icon}
                    size={20}
                    color={active ? colors.primary : colors.textMuted}
                  />
                  <Text style={[styles.tabText, active && styles.tabTextActive]}>
                    {t(tabItem.label.toLowerCase(), lang)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </SafeAreaView>
      )}
      </View>
    </PaperProvider>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  screen: { flex: 1 },
  tabSafe: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingBottom: Platform.OS === 'android' ? 36 : 8,
    shadowColor: '#0F172A',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: -2 },
    elevation: 8,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    paddingVertical: 8,
    paddingHorizontal: 10,
    gap: 6,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    borderRadius: radius.md,
    gap: 3,
  },
  tabItemActive: {
    backgroundColor: colors.primaryLight,
  },
  tabText: { fontFamily: fonts.sans, color: colors.textMuted, fontSize: 11, fontWeight: '600' },
  tabTextActive: { fontFamily: fonts.sans, color: colors.primary, fontWeight: '800' },
});
