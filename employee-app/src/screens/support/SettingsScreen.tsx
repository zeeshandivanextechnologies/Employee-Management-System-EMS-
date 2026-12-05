import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Chip, Divider, Switch, Text } from 'react-native-paper';
import { Card, ScreenShell, SectionTitle } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';

export default function SettingsScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  const [push, setPush] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [twoFa, setTwoFa] = useState(true);
  const [biometric, setBiometric] = useState(false);

  const navRow = (
    icon: keyof typeof Ionicons.glyphMap,
    title: string,
    subtitle: string,
    target: string
  ) => (
    <TouchableOpacity
      key={title}
      style={styles.navRow}
      onPress={() => onNavigate?.(target)}
      activeOpacity={0.75}
    >
      <View style={styles.iconBox}>
        <Ionicons name={icon} size={18} color={colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="titleSmall" style={styles.title}>
          {title}
        </Text>
        <Text variant="bodySmall" style={styles.meta}>
          {subtitle}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </TouchableOpacity>
  );

  return (
    <ScreenShell
      title="Settings"
      subtitle="Account, security, preferences & app shortcuts"
      onBack={onBack}
    >
      <SectionTitle title="Account & Profile" />
      <Card style={styles.card}>
        {navRow('person-outline', 'My Profile', 'View personal & employment details', 'My Profile')}
        <Divider />
        {navRow('create-outline', 'Edit Profile', 'Update phone, address & emergency contact', 'Edit Profile')}
        <Divider />
        {navRow('key-outline', 'Change Password', 'Update your login password', 'Change Password')}
      </Card>

      <SectionTitle title="Security & Privacy" />
      <Card style={styles.card}>
        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text variant="titleSmall" style={styles.title}>
              Two-Factor Authentication (2FA)
            </Text>
            <Text variant="bodySmall" style={styles.meta}>
              Extra security for employee login
            </Text>
          </View>
          <Switch value={twoFa} onValueChange={setTwoFa} color={colors.primary} />
        </View>
        <Divider />
        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text variant="titleSmall" style={styles.title}>
              Biometric / App Lock
            </Text>
            <Text variant="bodySmall" style={styles.meta}>
              Require fingerprint or Face ID
            </Text>
          </View>
          <Switch value={biometric} onValueChange={setBiometric} color={colors.primary} />
        </View>
        <Divider />
        <View style={styles.infoRow}>
          <View style={{ flex: 1 }}>
            <Text variant="titleSmall" style={styles.title}>
              Active Sessions &amp; Login History
            </Text>
            <Text variant="bodySmall" style={styles.meta}>
              Last login: Today, 09:28 AM • Bengaluru
            </Text>
          </View>
          <Chip compact style={styles.chip} textStyle={styles.chipText}>
            2 Devices
          </Chip>
        </View>
      </Card>

      <SectionTitle title="Notifications & Preferences" />
      <Card style={styles.card}>
        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text variant="titleSmall" style={styles.title}>
              Push Notifications
            </Text>
            <Text variant="bodySmall" style={styles.meta}>
              Attendance, leave, task &amp; meeting alerts
            </Text>
          </View>
          <Switch value={push} onValueChange={setPush} color={colors.primary} />
        </View>
        <Divider />
        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text variant="titleSmall" style={styles.title}>
              Email Digests
            </Text>
            <Text variant="bodySmall" style={styles.meta}>
              Payslips, approvals &amp; HR announcements
            </Text>
          </View>
          <Switch value={emailAlerts} onValueChange={setEmailAlerts} color={colors.primary} />
        </View>
        <Divider />
        <View style={styles.infoRow}>
          <View style={{ flex: 1 }}>
            <Text variant="titleSmall" style={styles.title}>
              Language
            </Text>
            <Text variant="bodySmall" style={styles.meta}>
              App display language
            </Text>
          </View>
          <Chip compact style={styles.chip} textStyle={styles.chipText}>
            English (IN)
          </Chip>
        </View>
      </Card>

      <SectionTitle title="Quick Access" />
      <Card style={styles.card}>
        {navRow('calendar-outline', 'Leave Balance', 'Check CL, SL, EL & WFH quota', 'Leave Balance')}
        <Divider />
        {navRow('receipt-outline', 'Salary Slips', 'Download monthly payslips', 'Salary Slips')}
        <Divider />
        {navRow('folder-outline', 'My Documents', 'Offer letter, NDA & tax docs', 'My Documents')}
        <Divider />
        {navRow('laptop-outline', 'My Assets', 'Assigned laptop & software licenses', 'My Assets')}
        <Divider />
        {navRow('book-outline', 'Company Policies', 'Handbook, WFH & IT policies', 'Company Policies')}
        <Divider />
        {navRow('headset-outline', 'Helpdesk & Support', 'Raise IT or HR tickets', 'Helpdesk')}
      </Card>

      <Button
        mode="contained"
        buttonColor={colors.danger}
        icon="logout"
        onPress={() => onNavigate?.('Logout')}
        style={styles.logoutBtn}
        contentStyle={styles.logoutContent}
      >
        Sign Out
      </Button>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  card: { gap: 4, paddingVertical: 8 },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  title: { fontWeight: '800', color: colors.navy },
  meta: { color: colors.textSecondary },
  chip: { backgroundColor: colors.primaryLight },
  chipText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  logoutBtn: { borderRadius: radius.md, marginTop: 6 },
  logoutContent: { height: 48 },
});
