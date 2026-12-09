import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, SafeAreaView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ProgressBar, Text } from 'react-native-paper';
import { colors, radius } from '../../theme/tokens';

const BASE_URL =
  Platform.OS === 'web' ? 'http://localhost:5000/api/v1' : 'http://192.168.1.8:5000/api/v1';

export default function SplashScreen({ onNavigate }: { onNavigate?: (s: string) => void }) {
  const [brandName, setBrandName] = useState('EMS');
  const [subBrand, setSubBrand] = useState('Employee Workspace');
  const [versionText, setVersionText] = useState('v2.4.0 • Enterprise Edition');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.88)).current;
  const slideAnim = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    let active = true;

    fetch(`${BASE_URL}/super-admin/settings`)
      .then((r) => r.json())
      .then((json) => {
        if (!active) return;
        const cfg = json?.data || json?.settings || json;
        if (cfg?.companyName || cfg?.appName) {
          setBrandName(cfg.companyName || cfg.appName);
        }
        if (cfg?.tagline || cfg?.workspaceName) {
          setSubBrand(cfg.tagline || cfg.workspaceName);
        }
        if (cfg?.version) {
          setVersionText(cfg.version);
        }
      })
      .catch(() => {});

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 550,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 7,
        tension: 45,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 550,
        useNativeDriver: true,
      }),
    ]).start();

    const t = setTimeout(() => onNavigate?.('Login'), 1800);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [fadeAnim, scaleAnim, slideAnim, onNavigate]);

  return (
    <SafeAreaView style={styles.container}>
      {/* Subtle ambient background rings */}
      <View style={styles.ringLarge} />
      <View style={styles.ringSmall} />

      <View style={styles.spacer} />

      {/* Center Brand */}
      <Animated.View
        style={[
          styles.center,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }, { translateY: slideAnim }],
          },
        ]}
      >
        <View style={styles.logoShadow}>
          <View style={styles.logoBox}>
            <Ionicons name="layers" size={38} color={colors.white} />
          </View>
        </View>

        <Text variant="displaySmall" style={styles.brand}>
          {brandName}
        </Text>
        <Text variant="titleMedium" style={styles.subBrand}>
          {subBrand}
        </Text>
        <Text variant="bodySmall" style={styles.tagline}>
          Attendance • Tasks • Payroll • Meetings
        </Text>
      </Animated.View>

      {/* Sleek Footer */}
      <Animated.View style={[styles.footer, { opacity: fadeAnim }]}>
        <View style={styles.progressWrap}>
          <ProgressBar
            indeterminate
            color={colors.primary}
            style={styles.progress}
          />
        </View>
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
    backgroundColor: colors.surface,
    justifyContent: 'space-between',
    padding: 28,
    overflow: 'hidden',
  },
  ringLarge: {
    position: 'absolute',
    top: -120,
    right: -100,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: colors.primaryLight,
    opacity: 0.75,
  },
  ringSmall: {
    position: 'absolute',
    bottom: -90,
    left: -90,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: '#E0F2FE',
    opacity: 0.65,
  },
  spacer: {
    height: 24,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoShadow: {
    width: 88,
    height: 88,
    borderRadius: 26,
    backgroundColor: colors.primaryLight,
    padding: 6,
    marginBottom: 20,
    shadowColor: colors.primary,
    shadowOpacity: 0.22,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  logoBox: {
    flex: 1,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    fontWeight: '900',
    color: colors.navy,
    letterSpacing: -1,
  },
  subBrand: {
    fontWeight: '700',
    color: colors.primary,
    marginTop: 2,
  },
  tagline: {
    color: colors.textSecondary,
    marginTop: 8,
    fontWeight: '500',
  },
  footer: {
    alignItems: 'center',
    gap: 14,
    paddingBottom: 12,
  },
  progressWrap: {
    width: 140,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  progress: {
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryLight,
  },
  version: {
    color: colors.textMuted,
    fontWeight: '600',
  },
});
