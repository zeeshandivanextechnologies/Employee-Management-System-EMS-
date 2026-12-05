import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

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
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        {onBack && (
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
        )}
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        {items.map((item, idx) => (
          <View key={idx} style={styles.card}>
            <View>
              <Text style={styles.cardLabel}>{item.label}</Text>
              <Text style={styles.cardValue}>{item.value}</Text>
            </View>
            {item.badge && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{item.badge}</Text>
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
