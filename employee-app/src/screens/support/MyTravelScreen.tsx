import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Chip, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useDarkOverrides } from '../../theme/darkStyles';

const BASE_URL =
  Platform.OS === 'web' ? 'http://localhost:5000/api/v1' : 'http://192.168.1.8:5000/api/v1';

export default function MyTravelScreen({ onBack }: { onBack?: () => void }) {
  const empCode = (globalThis as any).__emsEmployeeCode || 'EMP001';
  const dk = useDarkOverrides();
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [destination, setDestination] = useState('');
  const [purpose, setPurpose] = useState('');
  const [budget, setBudget] = useState('');

  const loadTrips = () => {
    fetch(`${BASE_URL}/operations/travel`)
      .then((r) => r.json())
      .then((json) => {
        const list = Array.isArray(json?.data) ? json.data : Array.isArray(json?.travel) ? json.travel : [];
        setTrips(list);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTrips();
  }, []);

  const handleSubmit = async () => {
    if (!destination.trim() || !purpose.trim()) return;
    const res = await fetch(`${BASE_URL}/operations/travel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        employeeCode: empCode,
        destination: destination.trim(),
        purpose: purpose.trim(),
        estimatedBudget: Number(budget || 0),
        status: 'Pending',
      }),
    });
    if (res.ok) {
      setDestination('');
      setPurpose('');
      setBudget('');
      loadTrips();
    }
  };

  return (
    <ScreenShell title="My Travel & Trips" subtitle="Official travel requests & approvals" onBack={onBack}>
      <Card style={styles.card}>
        <Text variant="titleSmall" style={[styles.title, dk.text]}>
          New Travel Request
        </Text>
        <TextInput mode="outlined" dense label="Destination" value={destination} onChangeText={setDestination} outlineStyle={{ borderColor: dk.soft ? '#334155' : undefined }} style={[styles.input, dk.input]} />
        <TextInput mode="outlined" dense label="Purpose" value={purpose} onChangeText={setPurpose} outlineStyle={{ borderColor: dk.soft ? '#334155' : undefined }} style={[styles.input, dk.input]} />
        <TextInput mode="outlined" dense label="Estimated Budget (INR)" keyboardType="numeric" value={budget} onChangeText={setBudget} outlineStyle={{ borderColor: dk.soft ? '#334155' : undefined }} style={[styles.input, dk.input]} />
        <Button mode="contained" onPress={handleSubmit} disabled={!destination.trim() || !purpose.trim()}>
          Submit Travel Request
        </Button>
      </Card>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={dk.primary ? '#93C5FD' : colors.primary} />
        </View>
      ) : trips.length === 0 ? (
        <Card style={styles.card}>
          <Text style={[styles.muted, dk.muted]}>No travel requests found.</Text>
        </Card>
      ) : (
        trips.map((t, i) => (
          <Card key={t.id || i} style={styles.card}>
            <View style={styles.row}>
              <Text variant="titleSmall" style={[styles.title, dk.text]}>{t.destination}</Text>
              <Chip compact style={[styles.chip, dk.soft]} textStyle={dk.primary}>{t.status || 'Pending'}</Chip>
            </View>
            <Text style={[styles.muted, dk.muted]}>{t.purpose}</Text>
          </Card>
        ))
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  center: { paddingVertical: 32, alignItems: 'center' },
  card: { marginBottom: 12, borderRadius: radius.lg, padding: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  title: { color: colors.text, fontWeight: '700' },
  chip: { backgroundColor: '#EFF6FF' },
  input: { marginVertical: 6, backgroundColor: '#FFFFFF' },
  muted: { color: colors.textMuted },
});
