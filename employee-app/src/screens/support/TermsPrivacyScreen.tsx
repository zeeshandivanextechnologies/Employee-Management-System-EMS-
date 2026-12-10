import React from 'react';
import { StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';

export default function TermsPrivacyScreen({ onBack }: { onBack?: () => void }) {
  return (
    <ScreenShell title="Terms & Privacy" subtitle="Usage terms & data protection" onBack={onBack}>
      <Card style={styles.card}>
        <Text variant="titleMedium" style={styles.heading}>
          Terms of Use
        </Text>
        <Text variant="bodyMedium" style={styles.body}>
          This Employee Self-Service application is authorized for company employees to manage
          attendance, leaves, tasks, payroll, and HR requests. Keep your login credentials and
          2FA codes confidential.
        </Text>
      </Card>
      <Card style={styles.card}>
        <Text variant="titleMedium" style={styles.heading}>
          Privacy Policy
        </Text>
        <Text variant="bodyMedium" style={styles.body}>
          Employee profile, attendance, and payroll records are encrypted and accessible only to
          authorized HR, Manager, and Accounts personnel in accordance with company policy.
        </Text>
      </Card>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 12, borderRadius: radius.lg, padding: 16 },
  heading: { color: colors.text, fontWeight: '700', marginBottom: 6 },
  body: { color: colors.textMuted, lineHeight: 20 },
});
