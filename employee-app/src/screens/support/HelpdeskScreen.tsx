import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Chip, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';

const TICKETS = [
  { id: 'IT-409', title: 'VPN Access for Staging Server', dept: 'IT Support', status: 'Open' },
  { id: 'HR-212', title: 'Update Emergency Contact', dept: 'HR Desk', status: 'Resolved' },
];

export default function HelpdeskScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  return (
    <ScreenShell title="Helpdesk & Support" subtitle="IT tickets, HR queries & FAQs" onBack={onBack}>
      <Button
        mode="contained"
        icon="plus"
        onPress={() => onNavigate?.('Raise Ticket')}
        style={styles.btn}
        contentStyle={styles.btnContent}
      >
        Raise Support Ticket
      </Button>

      {TICKETS.map((t) => {
        const isOpen = t.status === 'Open';
        return (
          <Card key={t.id} style={styles.card}>
            <View style={styles.row}>
              <Text variant="labelSmall" style={styles.id}>
                {t.id} • {t.dept}
              </Text>
              <Chip
                compact
                style={{ backgroundColor: isOpen ? colors.warningLight : colors.successLight }}
                textStyle={{
                  fontSize: 11,
                  fontWeight: '700',
                  color: isOpen ? colors.warning : colors.success,
                }}
              >
                {t.status}
              </Chip>
            </View>
            <Text variant="titleSmall" style={styles.title}>
              {t.title}
            </Text>
          </Card>
        );
      })}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  btn: { borderRadius: radius.md },
  btnContent: { height: 48 },
  card: { gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  id: { color: colors.textMuted, fontWeight: '700' },
  title: { fontWeight: '800', color: colors.navy },
});
