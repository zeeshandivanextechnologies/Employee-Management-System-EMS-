import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, SafeAreaView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Text } from 'react-native-paper';
import { apiClient } from '../../config/api';

const SLIDES = [
  {
    badge: 'ATTENDANCE',
    icon: 'time-outline' as const,
    accent: '#2563EB',
    accentSoft: '#DBEAFE',
    title: 'Check in smarter',
    desc: 'One tap punch, live hours, and shift clarity so you always know where you stand.',
    points: ['Quick punch', 'Live hours', 'Shift roster'],
  },
  {
    badge: 'DELIVERY',
    icon: 'rocket-outline' as const,
    accent: '#7C3AED',
    accentSoft: '#EDE9FE',
    title: 'Work that flows',
    desc: 'Tasks, projects, and timesheets in one place — built for daily execution.',
    points: ['Sprint tasks', 'Reviews', 'Work logs'],
  },
  {
    badge: 'PEOPLE & PAY',
    icon: 'shield-checkmark-outline' as const,
    accent: '#059669',
    accentSoft: '#D1FAE5',
    title: 'Support when you need',
    desc: 'Payslips, leaves, expenses, and helpdesk — all tied to your profile.',
    points: ['Payslips', 'Leaves', 'Helpdesk'],
  },
];

export default function OnboardingScreen({ onNavigate }: { onNavigate?: (s: string) => void }) {
  const [idx, setIdx] = useState(0);
  const [slides, setSlides] = useState(SLIDES);
  const [brandLabel, setBrandLabel] = useState('EMS Workspace');
  const [continueText, setContinueText] = useState('Next');
  const [startText, setStartText] = useState('Get started');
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
        if (cfg?.companyName || cfg?.appName) setBrandLabel(cfg.companyName || cfg.appName);
        if (Array.isArray(cfg?.onboardingSlides) && cfg.onboardingSlides.length > 0) setSlides(cfg.onboardingSlides);
        if (cfg?.onboardingButtonText) setContinueText(cfg.onboardingButtonText);
        if (cfg?.onboardingStartText) setStartText(cfg.onboardingStartText);
      })
      .catch(() => { });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, { toValue: 1, duration: 280, useNativeDriver: true }).start();
  }, [idx, fadeAnim]);

  const finishOnboarding = () => {
    try {
      if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
        localStorage.setItem('@ems_onboarding_done', '1');
      }
    } catch { }
    onNavigate?.('Login');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Top row */}
        <View style={styles.topRow}>
          <View style={styles.brandRow}>
            <View style={styles.brandDot} />
            <Text style={styles.brandText} numberOfLines={1}>{brandLabel}</Text>
          </View>
          {idx < slides.length - 1 ? (
            <TouchableOpacity onPress={finishOnboarding} hitSlop={12} activeOpacity={0.7}>
              <Text style={styles.skipText}>Skip</Text>
            </TouchableOpacity>
          ) : (
            <View style={{ width: 48 }} />
          )}
        </View>

        {/* Step indicator */}
        <View style={styles.stepRow}>
          {slides.map((_, i) => (
            <View key={i} style={[styles.stepBar, i <= idx && styles.stepBarActive]} />
          ))}
        </View>
        <Text style={styles.stepLabel}>Step {idx + 1} of {slides.length}</Text>

        {/* Visual block */}
        <Animated.View style={[styles.visualWrap, { opacity: fadeAnim }]}>
          <View style={[styles.visualCard, { backgroundColor: slide.accentSoft || '#EFF6FF' }]}>
            <View style={[styles.visualIconRing, { borderColor: slide.accent }]}>
              <View style={[styles.visualIcon, { backgroundColor: slide.accent }]}>
                <Ionicons name={slide.icon} size={44} color="#FFFFFF" />
              </View>
            </View>
            <View style={[styles.badgePill, { backgroundColor: '#FFFFFF' }]}>
              <Text style={[styles.badgeText, { color: slide.accent }]}>{slide.badge}</Text>
            </View>
          </View>
        </Animated.View>

        {/* Content block */}
        <Animated.View style={[styles.contentBlock, { opacity: fadeAnim }]}>
          <Text style={styles.title}>{slide.title}</Text>
          <Text style={styles.desc}>{slide.desc}</Text>

          <View style={styles.pointsList}>
            {slide.points.map((p) => (
              <View key={p} style={styles.pointRow}>
                <View style={[styles.pointCheck, { backgroundColor: `${slide.accent}18` }]}>
                  <Ionicons name="checkmark" size={14} color={slide.accent} />
                </View>
                <Text style={styles.pointText}>{p}</Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Footer */}
        <View style={styles.footer}>
          <Button
            mode="contained"
            buttonColor={slide.accent}
            textColor="#FFFFFF"
            style={styles.cta}
            contentStyle={styles.ctaContent}
            labelStyle={styles.ctaLabel}
            onPress={() => {
              if (idx < slides.length - 1) setIdx((i) => i + 1);
              else finishOnboarding();
            }}
          >
            {idx < slides.length - 1 ? continueText : startText}
          </Button>
          {idx < slides.length - 1 ? (
            <TouchableOpacity onPress={() => setIdx((i) => Math.max(0, i - 1))} disabled={idx === 0} style={styles.backLink}>
              <Text style={[styles.backLinkText, idx === 0 && { opacity: 0.4 }]}>Back</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={finishOnboarding} style={styles.backLink}>
              <Text style={styles.backLinkText}>Back to start</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFFFF' },
  container: { flex: 1, paddingHorizontal: 16, paddingTop: 48, paddingBottom: 48 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  brandDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#2563EB' },
  brandText: { fontSize: 14, fontWeight: '700', color: '#0F172A', letterSpacing: -0.2 },
  skipText: { fontSize: 14, fontWeight: '600', color: '#64748B' },
  stepRow: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  stepBar: { flex: 1, height: 4, borderRadius: 2, backgroundColor: '#E2E8F0' },
  stepBarActive: { backgroundColor: '#2563EB' },
  stepLabel: { fontSize: 11, fontWeight: '600', color: '#94A3B8', letterSpacing: 0.5, marginBottom: 20 },
  visualWrap: { marginBottom: 24 },
  visualCard: {
    borderRadius: 24,
    paddingVertical: 36,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 220,
  },
  visualIconRing: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  visualIcon: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgePill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  badgeText: { fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  contentBlock: { flex: 1 },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '900', color: '#0F172A', letterSpacing: -0.8, marginBottom: 12 },
  desc: { fontSize: 15, lineHeight: 24, color: '#475569', marginBottom: 24 },
  pointsList: { gap: 14 },
  pointRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  pointCheck: { width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  pointText: { fontSize: 14, color: '#334155', fontWeight: '600', flex: 1 },
  footer: { marginTop: 24, gap: 14 },
  cta: { borderRadius: 14 },
  ctaContent: { height: 52 },
  ctaLabel: { fontSize: 16, fontWeight: '800' },
  backLink: { alignSelf: 'center', paddingVertical: 8 },
  backLinkText: { fontSize: 14, fontWeight: '600', color: '#64748B' },
});