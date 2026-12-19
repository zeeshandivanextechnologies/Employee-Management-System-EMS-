import React, { useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import { Animated, Platform, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PaperProvider } from 'react-native-paper';
import { colors, fonts, radius } from './src/theme/tokens';
import { t, useAppLang } from './src/theme/i18n';
import { darkPaperTheme, paperTheme } from './src/theme/paperTheme';
import { ThemeProvider, useAppTheme } from './src/context/ThemeContext';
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

type TabItem = (typeof tabs)[number];

function BottomNavTab({
  item,
  active,
  isDark,
  lang,
  onPress,
}: {
  item: TabItem;
  active: boolean;
  isDark: boolean;
  lang: ReturnType<typeof useAppLang>;
  onPress: () => void;
}) {
  const progress = useRef(new Animated.Value(active ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: active ? 1 : 0,
      duration: 240,
      useNativeDriver: false,
    }).start();
  }, [active, progress]);

  const pillOpacity = progress;
  const pillScale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.82, 1] });
  const barOpacity = progress;
  const labelColor = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [
      'rgba(148,163,184,1)',
      isDark ? 'rgba(147,197,253,1)' : 'rgba(79,70,229,1)',
    ],
  });

  return (
    <TouchableOpacity style={styles.tabItem} onPress={onPress} activeOpacity={0.85}>
      <Animated.View
        style={[styles.activeBar, isDark && { backgroundColor: '#60A5FA' }, { opacity: barOpacity }]}
        pointerEvents="none"
      />
      <View style={styles.tabIconWrap}>
        <Animated.View
          style={[
            styles.tabIconPill,
            {
              backgroundColor: isDark ? '#1D4ED8' : colors.primary,
              opacity: pillOpacity,
              transform: [{ scale: pillScale }],
            },
          ]}
          pointerEvents="none"
        />
        <Ionicons
          name={active ? item.activeIcon : item.icon}
          size={19}
          color={active ? '#FFFFFF' : isDark ? '#94A3B8' : colors.textMuted}
        />
      </View>
      <Animated.Text
        style={[styles.tabText, active && styles.tabTextActive, { color: labelColor }]}
        numberOfLines={1}
      >
        {t(item.label.toLowerCase(), lang)}
      </Animated.Text>
    </TouchableOpacity>
  );
}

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
        return <MyCareerScreen onBack={goBack} onNavigate={navigate} />;
      case 'Exit & Resignation':
        return <ExitResignationScreen onBack={goBack} />;
      default:
        return <HomeDashboardScreen onNavigate={navigate} />;
    }
  };

  const { scaleFactor } = useLanguage();
  const { isDark } = useAppTheme();
  const [isAppLocked, setIsAppLocked] = React.useState<boolean>(() => {
    try {
      if ((globalThis as any).__emsBiometricLock === true) return true;
      return typeof localStorage !== 'undefined' && localStorage.getItem('ems_biometric_lock_enabled') === 'true';
    } catch {
      return false;
    }
  });

  React.useEffect(() => {
    if (Platform.OS === 'web') return;
    AsyncStorage.getItem('ems_employee_code')
      .then((savedCode) => {
        if (savedCode) {
          (globalThis as any).__emsEmployeeCode = savedCode;
          setCurrent((prev) =>
            prev === 'Splash' || prev === 'Onboarding' || prev === 'Login' ? 'Home Dashboard' : prev
          );
        }
      })
      .catch(() => {});
  }, []);

  React.useEffect(() => {
    if (authScreens.has(current)) return;
    import('./src/config/api').then(({ apiClient }) => {
      apiClient
        .get('/account/settings')
        .then((res) => {
          const s = res.data?.settings || res.data?.data || res.data || {};
          if (s.biometric === true) {
            (globalThis as any).__emsBiometricLock = true;
            setIsAppLocked(true);
          }
        })
        .catch(() => { });
    });
  }, []);

  const handleBiometricUnlock = React.useCallback(async () => {
    if (Platform.OS === 'web') {
      setIsAppLocked(false);
      return;
    }
    try {
      const res = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Unlock Employee App',
        fallbackLabel: 'Use Passcode',
        biometricsSecurityLevel: 'weak',
      } as any);
      if (res.success) {
        setIsAppLocked(false);
      }
    } catch { }
  }, []);

  React.useEffect(() => {
    if (isAppLocked && !authScreens.has(current) && Platform.OS !== 'web') {
      handleBiometricUnlock();
    }
  }, [isAppLocked, current, handleBiometricUnlock]);
  const scaledTheme = React.useMemo(() => {
    const baseTheme = isDark ? darkPaperTheme : paperTheme;
    const fontsMap: any = {};
    for (const [k, v] of Object.entries(baseTheme.fonts || {})) {
      const item: any = v;
      fontsMap[k] = item?.fontSize ? { ...item, fontSize: Math.round(item.fontSize * scaleFactor) } : item;
    }
    return { ...baseTheme, fonts: fontsMap };
  }, [scaleFactor, isDark]);

  return (
    <PaperProvider theme={scaledTheme}>
      <View style={[styles.root, isDark && { backgroundColor: '#0B1120' }]}>
        {isAppLocked && !authScreens.has(current) ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 }}>
            <View style={{ width: 76, height: 76, borderRadius: 38, backgroundColor: '#EEF2FF', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="finger-print" size={40} color={colors.primary} />
            </View>
            <Text style={{ fontSize: 20, fontWeight: '800', color: isDark ? '#F8FAFC' : colors.navy }}>
              App Locked
            </Text>
            <Text style={{ fontSize: 13, color: isDark ? '#94A3B8' : colors.textSecondary, textAlign: 'center' }}>
              Verify your Fingerprint to continue
            </Text>
            <TouchableOpacity
              onPress={handleBiometricUnlock}
              style={{ backgroundColor: colors.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, marginTop: 8 }}
              activeOpacity={0.85}
            >
              <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 14 }}>
                Unlock with Biometrics
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={styles.screen}>{renderScreen()}</View>
            {!authScreens.has(current) && (
              <SafeAreaView style={styles.tabSafe}>
                <View
                  style={[
                    styles.tabFloat,
                    isDark
                      ? {
                        backgroundColor: '#0F172A',
                        borderColor: '#1E293B',
                        shadowColor: '#000000',
                      }
                      : {
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E2E8F0',
                        shadowColor: '#0F172A',
                      },
                  ]}
                >
                  <View style={styles.tabBar}>
                    {tabs.map((tabItem) => (
                      <BottomNavTab
                        key={tabItem.target}
                        item={tabItem}
                        active={current === tabItem.target}
                        isDark={isDark}
                        lang={lang}
                        onPress={() => navigate(tabItem.target)}
                      />
                    ))}
                  </View>
                </View>
              </SafeAreaView>
            )}
          </>
        )}
      </View>
    </PaperProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AppContent />
      </LanguageProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  screen: { flex: 1 },
  tabSafe: {
    backgroundColor: 'transparent',
    paddingBottom: Platform.OS === 'android' ? 38 : 10,
    paddingTop: 0,
  },
  tabFloat: {
    borderRadius: 22,
    marginHorizontal: 14,
    marginBottom: 4,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderWidth: 1,
    overflow: 'hidden',
    shadowOpacity: 0.14,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: 'transparent',
    alignItems: 'center',
    gap: 4,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
    gap: 5,
    position: 'relative',
  },
  activeBar: {
    position: 'absolute',
    top: -4,
    width: 22,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.primary,
  },
  tabIconWrap: {
    width: 48,
    height: 34,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  tabIconPill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 14,
    shadowColor: colors.primary,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  tabText: {
    fontFamily: fonts.sans,
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  tabTextActive: { fontFamily: fonts.sans, color: colors.primary, fontWeight: '900' },
});
