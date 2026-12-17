import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, SafeAreaView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ProgressBar, Text } from 'react-native-paper';
import { colors, radius } from '../../theme/tokens';
import { apiClient } from '../../config/api';

export default function SplashScreen({ onNavigate }: { onNavigate?: (s: string) => void }) {
  const [brandName, setBrandName] = useState('EMS');
  const [subBrand, setSubBrand] = useState('Employee Workspace');
  const [versionText, setVersionText] = useState('v2.4.0 • Enterprise Edition');
  const [maintenance, setMaintenance] = useState(false);
  const [updateMsg, setUpdateMsg] = useState('');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.88)).current;
  const slideAnim = useRef(new Animated.Value(18)).current;
  const maintenanceRef = useRef(false);

  useEffect(() => {
    let active = true;

    apiClient
      .get('/super-admin/settings')
      .then((res) => {
        const json = res.data;
        if (!active) return;
        const cfg = json?.data || json?.settings || json;
        if (cfg?.companyName || cfg?.appName) {
          setBrandName(cfg.companyName || cfg.appName);
        }
        if (cfg?.tagline || cfg?.workspaceName) {
          setSubBrand(cfg.tagline || cfg.workspaceName);
        }
        if (cfg?.version) {
          setVersionText(`v${String(cfg.version).replace(/^v/i, '')} • Enterprise Edition`);
        }
        if (cfg?.maintenanceMode === true) {
          setMaintenance(true);
          maintenanceRef.current = true;
        }
        if (cfg?.minVersion && String(cfg.minVersion) > '2.4.0') {
          setUpdateMsg(`New version ${cfg.minVersion} is available.`);
        }
      })
      .catch(() => { });

    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 650, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 8, tension: 40, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 650, useNativeDriver: true }),
    ]).start();

    const t = setTimeout(() => {
      if (maintenanceRef.current) return;
      try {
        if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
          const savedCode = localStorage.getItem('ems_employee_code');
          if (savedCode) {
            (globalThis as any).__emsEmployeeCode = savedCode;
            onNavigate?.('Home Dashboard');
            return;
          }
          if (localStorage.getItem('@ems_onboarding_done') === '1') {
            onNavigate?.('Login');
            return;
          }
        }
      } catch {
        // ignore
      }
      onNavigate?.('Onboarding');
    }, 1900);

    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [fadeAnim, scaleAnim, slideAnim, onNavigate]);

  return (
    <SafeAreaView style={styles.container}>
      {/* Soft ambient glows */}
      <View style={styles.glowTop} />
      <View style={styles.glowBottom} />
      <View style={styles.ringOutline} />

      <View style={styles.spacerTop} />

      {/* Center */}
      <Animated.View
        style={[
          styles.center,
          { opacity: fadeAnim, transform: [{ scale: scaleAnim }, { translateY: slideAnim }] },
        ]}
      >
        <View style={styles.logoOuterRing}>
          <View style={styles.logoShadow}>
            <View style={styles.logoBox}>
              <Ionicons name="layers" size={40} color={colors.white} />
            </View>
          </View>
        </View>

        <Text variant="displaySmall" style={styles.brand} numberOfLines={1}>
          {brandName}
        </Text>
        <Text variant="titleMedium" style={styles.subBrand} numberOfLines={1}>
          {subBrand}
        </Text>

        <View style={styles.divider} />

        <Text variant="labelMedium" style={styles.tagline}>
          ATTENDANCE  •  TASKS  •  PAYROLL  •  MEETINGS
        </Text>
      </Animated.View>

      {/* Footer */}
      <Animated.View style={[styles.footer, { opacity: fadeAnim }]}>
        <Text style={styles.loaderLabel}>Preparing your workspace</Text>
        <View style={styles.progressWrap}>
          <ProgressBar indeterminate color={colors.primary} style={styles.progress} />
        </View>

        {maintenance ? (
          <View style={styles.statusCardDanger}>
            <Ionicons name="construct-outline" size={18} color="#B91C1C" />
            <Text style={styles.statusTextDanger}>App under maintenance. Please try again shortly.</Text>
          </View>
        ) : updateMsg ? (
          <View style={styles.statusCardInfo}>
            <Ionicons name="arrow-up-circle-outline" size={18} color="#1D4ED8" />
            <Text style={styles.statusTextInfo}>{updateMsg}</Text>
          </View>
        ) : null}

        <Text variant="labelSmall" style={styles.version}>
          {versionText}
        </Text>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    justifyContent: 'space-between',
    paddingHorizontal: 28,
    paddingTop: 12,
    paddingBottom: 8,
    overflow: 'hidden',
  },
  glowTop: {
    position: 'absolute',
    top: -140,
    right: -120,
    width: 380,
    height: 380,
    borderRadius: 190,
    backgroundColor: '#DBEAFE',
    opacity: 0.55,
  },
  glowBottom: {
    position: 'absolute',
    bottom: -120,
    left: -100,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: '#E0F2FE',
    opacity: 0.5,
  },
  ringOutline: {
    position: 'absolute',
    top: '18%',
    right: -60,
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 1,
    borderColor: 'rgba(37, 99, 235, 0.12)',
  },
  spacerTop: { height: 32 },
  center: { alignItems: 'center', justifyContent: 'center' },
  logoOuterRing: {
    padding: 6,
    borderRadius: 34,
    borderWidth: 2,
    borderColor: '#DBEAFE',
    marginBottom: 22,
  },
  logoShadow: {
    width: 92,
    height: 92,
    borderRadius: 28,
    backgroundColor: '#DBEAFE',
    padding: 6,
    shadowColor: '#2563EB',
    shadowOpacity: 0.28,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 12 },
    elevation: 10,
  },
  logoBox: {
    flex: 1,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: -1,
    textAlign: 'center',
  },
  subBrand: {
    fontWeight: '700',
    color: '#2563EB',
    marginTop: 4,
    textAlign: 'center',
  },
  divider: {
    width: 28,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#2563EB',
    marginTop: 14,
    marginBottom: 14,
    opacity: 0.9,
  },
  tagline: {
    color: '#64748B',
    letterSpacing: 1.2,
    fontWeight: '600',
    textAlign: 'center',
  },
  footer: {
    alignItems: 'center',
    paddingBottom: Platform.OS === 'web' ? 24 : 28,
    gap: 12,
  },
  loaderLabel: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  progressWrap: {
    width: 180,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  progress: {
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: '#DBEAFE',
  },
  statusCardDanger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    maxWidth: 320,
  },
  statusTextDanger: {
    flex: 1,
    color: '#B91C1C',
    fontWeight: '700',
    fontSize: 12,
    lineHeight: 16,
  },
  statusCardInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    maxWidth: 320,
  },
  statusTextInfo: {
    flex: 1,
    color: '#1D4ED8',
    fontWeight: '700',
    fontSize: 12,
    lineHeight: 16,
  },
  version: {
    color: '#94A3B8',
    fontWeight: '600',
    marginTop: 2,
  },
});