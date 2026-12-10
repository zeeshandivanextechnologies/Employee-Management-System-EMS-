import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, SafeAreaView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Surface, Text } from 'react-native-paper';
import { colors, radius } from '../../theme/tokens';
import { apiClient } from '../../config/api';

const SLIDES = [
  {
    badge: 'ATTENDANCE & SHIFTS',
    icon: 'time-outline' as const,
    accent: '#3B82F6',
    title: 'Smart Attendance\n& Shift Roster',
    desc: 'Mark daily check-in/out in one tap, monitor working hours, and stay synced with your shift schedule.',
    highlights: ['1-Tap Punch', 'Live Hours', 'Shift Roster'],
  },
  {
    badge: 'WORK & DELIVERY',
    icon: 'rocket-outline' as const,
    accent: '#8B5CF6',
    title: 'Projects, Tasks\n& Timesheets',
    desc: 'Track sprint deliverables, submit work for review, and log billable hours effortlessly.',
    highlights: ['Sprint Tasks', 'PR Reviews', 'Work Logs'],
  },
  {
    badge: 'PAYROLL & SUPPORT',
    icon: 'shield-checkmark-outline' as const,
    accent: '#10B981',
    title: 'Payslips, Leaves\n& HR Support',
    desc: 'Download monthly payslips, apply for leaves, submit expense claims, and get instant IT/HR help.',
    highlights: ['Payslip PDF', 'Quick Leaves', '24x7 Helpdesk'],
  },
];

export default function OnboardingScreen({ onNavigate }: { onNavigate?: (s: string) => void }) {
  const [idx, setIdx] = useState(0);
  const [slides, setSlides] = useState(SLIDES);
  const [brandLabel, setBrandLabel] = useState('EMS Workspace');
  const [continueText, setContinueText] = useState('Continue');
  const [startText, setStartText] = useState('Get Started');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slide = slides[idx] || SLIDES[0];

  useEffect(() => {
    let active = true;
    apiClient
      .get('/super-admin/settings/public-onboarding')
      .then((res) => {
        const json = res.data;
        if (!active) return;
        const cfg = json?.data || json?.settings || json;
        if (cfg?.companyName || cfg?.appName) {
          setBrandLabel(cfg.companyName || cfg.appName);
        }
        if (Array.isArray(cfg?.onboardingSlides) && cfg.onboardingSlides.length > 0) {
          setSlides(cfg.onboardingSlides);
        }
        if (cfg?.onboardingButtonText) setContinueText(cfg.onboardingButtonText);
        if (cfg?.onboardingStartText) setStartText(cfg.onboardingStartText);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 320,
      useNativeDriver: true,
    }).start();
  }, [idx, fadeAnim]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.ringTop} />
      <View style={styles.ringBottom} />

      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.brandPill}>
          <Ionicons name="layers" size={14} color="#93C5FD" />
          <Text style={styles.brandText}>{brandLabel}</Text>
        </View>
        {idx < SLIDES.length - 1 ? (
          <TouchableOpacity onPress={() => onNavigate?.('Login')} activeOpacity={0.75}>
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Center Feature Card */}
      <Animated.View style={[styles.centerWrap, { opacity: fadeAnim }]}>
        <View style={[styles.iconGlow, { borderColor: `${slide.accent}44` }]}>
          <View style={[styles.iconCircle, { backgroundColor: slide.accent }]}>
            <Ionicons name={slide.icon} size={42} color="#FFFFFF" />
          </View>
        </View>

        <Text style={[styles.badgeText, { color: slide.accent }]}>{slide.badge}</Text>
        <Text variant="headlineMedium" style={styles.title}>
          {slide.title}
        </Text>
        <Text variant="bodyMedium" style={styles.desc}>
          {slide.desc}
        </Text>

        <Surface elevation={1} style={styles.highlightsCard}>
          {slide.highlights.map((h) => (
            <View key={h} style={styles.highlightPill}>
              <Ionicons name="checkmark-circle" size={14} color={slide.accent} />
              <Text style={styles.highlightText}>{h}</Text>
            </View>
          ))}
        </Surface>
      </Animated.View>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.dots}>
          {slides.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i === idx && [styles.dotActive, { backgroundColor: slide.accent }],
              ]}
            />
          ))}
        </View>

        <Button
          mode="contained"
          buttonColor={slide.accent}
          contentStyle={styles.ctaContent}
          labelStyle={styles.ctaLabel}
          style={styles.ctaBtn}
          onPress={() => {
            if (idx < slides.length - 1) setIdx((i) => i + 1);
            else onNavigate?.('Login');
          }}
        >
          {(slide as any).buttonText || (idx < slides.length - 1 ? continueText : startText)}
        </Button>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.navy,
    justifyContent: 'space-between',
    padding: 24,
    overflow: 'hidden',
  },
  ringTop: {
    position: 'absolute',
    top: -110,
    right: -90,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(59, 130, 246, 0.12)',
  },
  ringBottom: {
    position: 'absolute',
    bottom: -120,
    left: -100,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
  },
  brandPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  brandText: {
    color: '#E2E8F0',
    fontSize: 12,
    fontWeight: '600',
  },
  skipText: {
    color: '#94A3B8',
    fontSize: 14,
    fontWeight: '600',
  },
  centerWrap: {
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 8,
  },
  iconGlow: {
    width: 112,
    height: 112,
    borderRadius: 36,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)',
    marginBottom: 6,
  },
  iconCircle: {
    width: 82,
    height: 82,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  title: {
    color: '#FFFFFF',
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 34,
  },
  desc: {
    color: '#CBD5E1',
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 310,
  },
  highlightsCard: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.06)',
    padding: 12,
    borderRadius: radius.lg,
    marginTop: 6,
  },
  highlightPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  highlightText: {
    color: '#F1F5F9',
    fontSize: 12,
    fontWeight: '600',
  },
  footer: {
    gap: 18,
    paddingBottom: 30,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  dotActive: {
    width: 26,
  },
  ctaBtn: {
    borderRadius: radius.lg,
  },
  ctaContent: {
    height: 50,
  },
  ctaLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
