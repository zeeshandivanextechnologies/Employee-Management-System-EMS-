import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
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

function sectionIcon(id: string, title: string) {
  const key = `${id} ${title}`.toLowerCase();
  if (key.includes('privacy')) return 'shield-checkmark-outline';
  if (key.includes('term')) return 'document-text-outline';
  if (key.includes('cookie')) return 'ellipse-outline';
  if (key.includes('security')) return 'lock-closed-outline';
  return 'information-circle-outline';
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
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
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
        if (d?.updatedAt) {
          setUpdatedAt(String(d.updatedAt));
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
      <View style={[styles.heroPanel, dk.soft && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
        <View style={styles.heroTop}>
          <View style={[styles.heroIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
            <Ionicons name="shield-checkmark-outline" size={22} color={dk.primary ? '#93C5FD' : colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroEyebrow, dk.primary]}>LEGAL & PRIVACY</Text>
            <Text style={[styles.heroTitle, dk.text]}>Terms & Privacy</Text>
            <Text style={[styles.heroSub, dk.muted]}>Company usage terms and how your data is protected.</Text>
          </View>
        </View>
        <View style={styles.heroMetaRow}>
          <View style={[styles.metaPill, dk.soft && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Ionicons name="layers-outline" size={13} color={dk.primary ? '#93C5FD' : colors.primary} />
            <Text style={[styles.metaPillText, dk.muted]}>{sections.length} {sections.length === 1 ? 'section' : 'sections'}</Text>
          </View>
          {updatedAt ? (
            <View style={[styles.metaPill, dk.soft && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
              <Ionicons name="time-outline" size={13} color={dk.primary ? '#93C5FD' : colors.primary} />
              <Text style={[styles.metaPillText, dk.muted]}>Updated {new Date(updatedAt).toLocaleDateString()}</Text>
            </View>
          ) : null}
        </View>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="small" color={dk.primary ? '#93C5FD' : colors.primary} />
          <Text style={[styles.loadingText, dk.muted]}>Loading latest policy...</Text>
        </View>
      ) : sections.length === 0 ? (
        <Card style={styles.emptyCard}>
          <View style={[styles.emptyIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
            <Ionicons name="document-text-outline" size={24} color={dk.primary ? '#93C5FD' : colors.primary} />
          </View>
          <Text style={[styles.heading, dk.text]}>No legal content available</Text>
          <Text style={[styles.body, dk.muted]}>Please check back later.</Text>
        </Card>
      ) : (
        sections.map((sec, index) => (
          <Card key={sec.id || String(index)} style={styles.card}>
            <View style={styles.sectionHead}>
              <View style={[styles.sectionIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
                <Ionicons name={sectionIcon(sec.id || '', sec.title || '') as any} size={18} color={dk.primary ? '#93C5FD' : colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text variant="titleMedium" style={[styles.heading, dk.text]}>
                  {sec.title}
                </Text>
                <Text style={[styles.sectionTag, dk.muted]}>Section {index + 1}</Text>
              </View>
            </View>
            <View style={[styles.divider, dk.soft && { backgroundColor: '#1E293B' }]} />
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
  heroPanel: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 22,
    padding: 16,
    gap: 14,
    marginBottom: 12,
  },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroEyebrow: { color: colors.primary, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  heroTitle: { color: colors.navy, fontSize: 18, fontWeight: '900', marginTop: 3, letterSpacing: -0.2 },
  heroSub: { color: colors.textSecondary, fontSize: 12, marginTop: 4, lineHeight: 17 },
  heroMetaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  metaPillText: { color: colors.textMuted, fontSize: 11, fontWeight: '700' },

  center: { paddingVertical: 32, alignItems: 'center', gap: 10 },
  loadingText: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  emptyCard: { alignItems: 'center', paddingVertical: 28, gap: 8, borderRadius: 18 },
  emptyIcon: { width: 46, height: 46, borderRadius: 14, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },

  card: { marginBottom: 12, borderRadius: 18, padding: 16, gap: 10 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  sectionIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  sectionTag: { color: colors.textMuted, fontSize: 11, fontWeight: '700', marginTop: 2 },
  divider: { height: 1, backgroundColor: '#E2E8F0' },
  heading: { color: colors.text, fontWeight: '800' },
  body: { color: colors.textMuted, lineHeight: 22 },
});
