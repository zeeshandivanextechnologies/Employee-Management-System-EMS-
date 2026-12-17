import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAppTheme } from '../context/ThemeContext';

interface MobileScreenProps {
  title: string;
  subtitle: string;
  items?: { label: string; value: string; badge?: string }[];
  actionLabel?: string;
  onAction?: () => void;
  onBack?: () => void;
}

export default function MobileScreen({
  title,
  subtitle,
  items = [],
  actionLabel,
  onAction,
  onBack,
}: MobileScreenProps) {
  const { isDark } = useAppTheme();
  return (
    <SafeAreaView style={[styles.safe, isDark && { backgroundColor: '#020617' }]}>
      <View style={[styles.header, isDark && { backgroundColor: '#0F172A' }]}>
        {onBack && (
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <Text style={[styles.backText, isDark && { color: '#60A5FA' }]}>← Back</Text>
          </TouchableOpacity>
        )}
        <Text style={[styles.title, isDark && { color: '#F8FAFC' }]}>{title}</Text>
        <Text style={[styles.subtitle, isDark && { color: '#94A3B8' }]}>{subtitle}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        {items.map((item, idx) => (
          <View key={idx} style={[styles.card, isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardLabel, isDark && { color: '#94A3B8' }]}>{item.label}</Text>
              <Text style={[styles.cardValue, isDark && { color: '#F1F5F9' }]}>{item.value}</Text>
            </View>
            {item.badge && (
              <View style={[styles.badge, isDark && { backgroundColor: '#1E3A8A' }]}>
                <Text style={[styles.badgeText, isDark && { color: '#BFDBFE' }]}>{item.badge}</Text>
              </View>
            )}
          </View>
        ))}

        {actionLabel && (
          <TouchableOpacity onPress={onAction} style={styles.primaryBtn}>
            <Text style={styles.primaryBtnText}>{actionLabel}</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f8fafc' },
  header: { backgroundColor: '#020617', padding: 20, paddingTop: 16 },
  backBtn: { marginBottom: 8 },
  backText: { color: '#38bdf8', fontSize: 13, fontWeight: '600' },
  title: { color: '#ffffff', fontSize: 22, fontWeight: '700' },
  subtitle: { color: '#94a3b8', fontSize: 13, marginTop: 4 },
  body: { padding: 16, gap: 12 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardLabel: { color: '#64748b', fontSize: 12, fontWeight: '600' },
  cardValue: { color: '#0f172a', fontSize: 15, fontWeight: '700', marginTop: 2 },
  badge: { backgroundColor: '#e0f2fe', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeText: { color: '#0284c7', fontSize: 11, fontWeight: '700' },
  primaryBtn: {
    backgroundColor: '#0284c7',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  primaryBtnText: { color: '#ffffff', fontSize: 15, fontWeight: '700' },
});
