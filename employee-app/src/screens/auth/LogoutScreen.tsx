import React, { useEffect, useState } from 'react';
import { Platform, SafeAreaView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Surface, Text } from 'react-native-paper';
import { colors, radius } from '../../theme/tokens';

const API_BASE =
  Platform.OS === 'web' ? 'http://localhost:5000/api/v1' : 'http://192.168.1.8:5000/api/v1';

export default function LogoutScreen({ onNavigate }: { onBack?: () => void; onNavigate?: (s: string) => void }) {
  const [loggingOut, setLoggingOut] = useState(true);

  useEffect(() => {
    const empCode = (globalThis as any).__emsEmployeeCode || '';
    (globalThis as any).__emsEmployeeCode = undefined;
    (globalThis as any).__emsResetEmail = undefined;

    fetch(`${API_BASE}/auth/logout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ employeeCode: empCode }),
    })
      .catch(() => {})
      .finally(() => setLoggingOut(false));
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.ringLarge} />
      <View style={styles.ringSmall} />

      <View style={styles.container}>
        <Surface elevation={2} style={styles.card}>
          <View style={styles.iconRing}>
            {loggingOut ? (
              <ActivityIndicator size="small" color={colors.danger} />
            ) : (
              <Ionicons name="log-out-outline" size={32} color={colors.danger} />
            )}
          </View>
          <Text variant="headlineSmall" style={styles.title}>
            {loggingOut ? 'Signing Out...' : 'Signed Out'}
          </Text>
          <Text variant="bodyMedium" style={styles.subtitle}>
            {loggingOut
              ? 'Clearing your active session...'
              : 'You have been safely logged out of your EMS Employee Workspace.'}
          </Text>
          <Button
            mode="contained"
            disabled={loggingOut}
            onPress={() => onNavigate?.('Login')}
            style={styles.btn}
            contentStyle={styles.btnContent}
            labelStyle={styles.btnLabel}
          >
            Sign In Again
          </Button>
        </Surface>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg, justifyContent: 'center', padding: 20, overflow: 'hidden' },
  ringLarge: {
    position: 'absolute',
    top: -120,
    right: -100,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: colors.primaryLight,
    opacity: 0.75,
  },
  ringSmall: {
    position: 'absolute',
    bottom: -90,
    left: -90,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: '#E0F2FE',
    opacity: 0.65,
  },
  container: { width: '100%' },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: 26,
    alignItems: 'center',
    gap: 12,
  },
  iconRing: {
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: colors.dangerLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: { fontWeight: '900', color: colors.navy },
  subtitle: { color: colors.textSecondary, textAlign: 'center', marginBottom: 6 },
  btn: { width: '100%', borderRadius: radius.md },
  btnContent: { height: 50 },
  btnLabel: { fontSize: 15, fontWeight: '800' },
});
