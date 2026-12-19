import React, { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform, SafeAreaView, StatusBar, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Text } from 'react-native-paper';
import { apiClient } from '../../config/api';

export default function LogoutScreen({ onNavigate }: { onBack?: () => void; onNavigate?: (s: string) => void }) {
  const [loggingOut, setLoggingOut] = useState(true);

  useEffect(() => {
    const empCode = (globalThis as any).__emsEmployeeCode || '';
    (globalThis as any).__emsEmployeeCode = undefined;
    (globalThis as any).__emsResetEmail = undefined;
    try {
      if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
        localStorage.removeItem('ems_employee_code');
      } else {
        AsyncStorage.removeItem('ems_employee_code').catch(() => {});
      }
    } catch {
      // ignore
    }

    apiClient
      .post('/auth/logout', { employeeCode: empCode })
      .catch(() => { })
      .finally(() => setLoggingOut(false));
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.card}>
          <View style={styles.iconWrap}>
            {loggingOut ? (
              <ActivityIndicator size="small" color="#DC2626" />
            ) : (
              <Ionicons name="log-out-outline" size={36} color="#DC2626" />
            )}
          </View>
          <Text style={styles.title}>{loggingOut ? 'Signing you out…' : 'Signed out'}</Text>
          <Text style={styles.subtitle}>
            {loggingOut
              ? 'Please wait while we clear your session.'
              : 'You’ve been logged out safely. Sign in again to continue.'}
          </Text>
          <Button
            mode="contained"
            disabled={loggingOut}
            onPress={() => onNavigate?.('Login')}
            buttonColor="#2563EB"
            style={styles.btn}
            contentStyle={styles.btnContent}
            labelStyle={styles.btnLabel}
          >
            Sign in again
          </Button>
        </View>
        <Text style={styles.footerNote}>EMS Employee Workspace</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 0) : 0,
  },
  container: { flex: 1, justifyContent: 'center', padding: 24 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOpacity: 0.08,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 6,
  },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: { fontSize: 24, fontWeight: '900', color: '#0F172A', letterSpacing: -0.5, textAlign: 'center' },
  subtitle: { fontSize: 15, lineHeight: 24, color: '#64748B', textAlign: 'center', marginTop: 10, marginBottom: 24 },
  btn: { width: '100%', borderRadius: 14 },
  btnContent: { height: 52 },
  btnLabel: { fontSize: 16, fontWeight: '800' },
  footerNote: { textAlign: 'center', marginTop: 24, fontSize: 12, color: '#94A3B8', fontWeight: '500' },
});