import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Chip, ProgressBar, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useDarkOverrides } from '../../theme/darkStyles';
import { useAppTheme } from '../../context/ThemeContext';
import { apiClient, getEmployeeCode } from '../../config/api';

interface ReviewItem {
  id: string;
  cycle_name: string;
  employee_id: string;
  employee_name: string;
  department: string;
  reviewer_name: string;
  overall_rating: string | number;
  status: string;
}

export default function PerformanceReviewsScreen({ onBack }: { onBack?: () => void }) {
  const dk = useDarkOverrides();
  const { isDark } = useAppTheme();
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const code = getEmployeeCode();
    apiClient
      .get('/performance/reviews')
      .then((res) => {
        const list: ReviewItem[] = Array.isArray(res.data?.reviews) ? res.data.reviews : [];
        const mine = list.filter((r) => !code || r.employee_id === code);
        setReviews(mine.length > 0 ? mine : list);
      })
      .catch(() => {
        setReviews([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const latest = reviews[0];
  const avgRating =
    reviews.length > 0
      ? (
          reviews.reduce((sum, r) => sum + Number(r.overall_rating || 0), 0) / reviews.length
        ).toFixed(1)
      : '—';

  return (
    <ScreenShell title="Performance & Goals" subtitle="KPIs, KRAs & appraisal cycles" onBack={onBack}>
      <Card
        style={{
          ...styles.summaryCard,
          ...(isDark ? { backgroundColor: '#1E293B' } : {}),
        }}
      >
        <Text variant="labelSmall" style={[styles.label, dk.primary]}>
          {latest?.cycle_name ? latest.cycle_name.toUpperCase() : 'APPRAISAL CYCLE'}
        </Text>
        <Text variant="headlineSmall" style={[styles.rating, dk.text]}>
          {loading
            ? 'Loading...'
            : latest
            ? `${avgRating} / 5.0 • ${latest.status}`
            : 'No reviews yet'}
        </Text>
      </Card>

      {loading ? (
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : reviews.length === 0 ? (
        <Card style={styles.card}>
          <Text style={styles.emptyText}>No performance reviews found.</Text>
        </Card>
      ) : (
        reviews.map((r) => {
          const rating = Number(r.overall_rating || 0);
          const progress = Math.max(0, Math.min(1, rating / 5));
          return (
            <Card key={r.id} style={styles.card}>
              <View style={styles.row}>
                <Text variant="titleSmall" style={[styles.title, dk.text]}>
                  {r.cycle_name || 'Performance Review'}
                </Text>
                <Chip compact style={[styles.chip, dk.soft]} textStyle={[styles.chipText, dk.success]}>
                  {r.status || 'Pending'}
                </Chip>
              </View>
              <Text variant="bodySmall" style={[styles.meta, dk.text]}>
                Reviewer: {r.reviewer_name || '—'} • Rating: {rating ? `${rating} / 5` : '—'}
              </Text>
              <ProgressBar
                progress={progress}
                color={isDark ? '#93C5FD' : colors.primary}
                style={[styles.progress, dk.track]}
              />
            </Card>
          );
        })
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  summaryCard: { backgroundColor: colors.primaryLight, gap: 4 },
  label: { color: colors.primary, fontWeight: '800' },
  rating: { color: colors.navy, fontWeight: '900' },
  loaderWrap: { paddingVertical: 40, alignItems: 'center' },
  emptyText: { color: colors.textMuted, textAlign: 'center', fontSize: 13 },
  card: { gap: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { fontWeight: '800', color: colors.navy, flex: 1 },
  meta: { color: colors.textSecondary, fontSize: 12 },
  chip: { backgroundColor: colors.successLight },
  chipText: { fontSize: 11, fontWeight: '700', color: colors.success },
  progress: { height: 6, borderRadius: radius.pill, backgroundColor: colors.surfaceAlt },
});
