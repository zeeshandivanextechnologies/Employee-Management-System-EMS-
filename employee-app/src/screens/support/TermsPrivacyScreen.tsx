import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ActivityIndicator, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useDarkOverrides } from '../../theme/darkStyles';
import { apiClient } from '../../config/api';

interface LegalSection {
  id: string;
  title: string;
  content: string;
}

export default function TermsPrivacyScreen({ onBack }: { onBack?: () => void }) {
  const dk = useDarkOverrides();
  const [sections, setSections] = useState<LegalSection[]>([
    {
      id: 'terms',
      title: 'Terms of Use',
      content:
        'This Employee Self-Service application is authorized for company employees to manage attendance, leaves, tasks, payroll, and HR requests. Keep your login credentials and 2FA codes confidential.',
    },
    {
      id: 'privacy',
      title: 'Privacy Policy',
      content:
        'Employee profile, attendance, and payroll records are encrypted and accessible only to authorized HR, Manager, and Accounts personnel in accordance with company policy.',
    },
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiClient
      .get('/super-admin/settings/public-legal')
      .then((res) => {
        if (!active) return;
        const d = res.data?.data;
        if (Array.isArray(d?.sections) && d.sections.length > 0) {
          setSections(d.sections);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <ScreenShell title="Terms & Privacy" subtitle="Usage terms & data protection" onBack={onBack}>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="small" color={dk.primary ? '#93C5FD' : colors.primary} />
        </View>
      ) : (
        sections.map((sec) => (
          <Card key={sec.id} style={styles.card}>
            <Text variant="titleMedium" style={[styles.heading, dk.text]}>
              {sec.title}
            </Text>
            <Text variant="bodyMedium" style={[styles.body, dk.muted]}>
              {sec.content}
            </Text>
          </Card>
        ))
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  center: { paddingVertical: 32, alignItems: 'center' },
  card: { marginBottom: 12, borderRadius: radius.lg, padding: 16 },
  heading: { color: colors.text, fontWeight: '700', marginBottom: 6 },
  body: { color: colors.textMuted, lineHeight: 20 },
});
