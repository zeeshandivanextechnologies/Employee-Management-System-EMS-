import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Image, Linking, Modal, Platform, Share, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Chip, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { API_BASE as BASE_URL, getEmployeeCode } from '../../config/api';

export default function EmployeeDigitalIDScreen({ onBack }: { onBack?: () => void }) {
  const empCode = getEmployeeCode();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [reqModal, setReqModal] = useState(false);
  const [cardSide, setCardSide] = useState<'front' | 'back'>('front');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadId = useCallback(() => {
    setLoading(true);
    fetch(`${BASE_URL}/digital-id/my-id?employeeId=${encodeURIComponent(empCode)}`)
      .then((r) => r.json())
      .then((json) => {
        if (json?.success && json?.data) {
          setData(json.data);
        }
      })
      .catch(() => { })
      .finally(() => setLoading(false));
  }, [empCode]);

  useEffect(() => {
    loadId();
  }, [loadId]);

  const card = data?.card || {};
  const emp = data?.employee || {};
  const history: any[] = data?.history || [];
  const fullName = emp.full_name || emp.profile_data?.fullName || empCode;
  const photoUri = emp.profile_photo || emp.avatar || emp.profile_data?.profilePhoto || '';
  const employmentType = emp.employment_type || emp.profile_data?.employeeType || 'Full-Time';
  const workLocation = emp.work_location || emp.profile_data?.branch || card.location || 'Head Office';
  const bloodGroup = card.blood_group || emp.profile_data?.bloodGroup || '—';
  const joiningDate = emp.joining_date
    ? String(emp.joining_date).slice(0, 10)
    : emp.profile_data?.joiningDate || '—';
  const reportingManager = emp.reporting_manager || emp.profile_data?.reportingManager || '—';
  const dob = emp.dob || emp.profile_data?.dob || '—';
  const gender = emp.gender || emp.profile_data?.gender || '—';
  const mobile = emp.mobile || emp.phone || emp.profile_data?.mobile || '—';
  const email = emp.email || emp.profile_data?.email || '—';
  const workShift = emp.profile_data?.workShift || 'General';
  const empStatus = emp.status || emp.profile_data?.status || 'Active';
  const initials = String(fullName)
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((s: string) => s[0]?.toUpperCase() || '')
    .join('');

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Employee Digital ID: ${fullName} (${empCode}) • Card: ${card.card_number || 'N/A'} • Token: ${card.qr_token || ''}`,
      });
    } catch {
      // ignore
    }
  };

  const handleDownload = async () => {
    const printUrl = `${BASE_URL}/digital-id/print/${encodeURIComponent(empCode)}`;
    try {
      if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof document !== 'undefined') {
        const w = window as any;
        if (!w.html2pdf) {
          await new Promise<void>((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
            script.onload = () => resolve();
            script.onerror = () => reject(new Error('Failed to load PDF generator'));
            document.head.appendChild(script);
          });
        }
        const htmlRes = await fetch(`${printUrl}?noPrint=1`);
        const htmlText = await htmlRes.text();
        const bodyMatch = htmlText.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
        const styleMatch = htmlText.match(/<style[^>]*>([\s\S]*?)<\/style>/i);
        const wrapper = document.createElement('div');
        wrapper.innerHTML = `<style>${styleMatch ? styleMatch[1] : ''}</style><div style="display:flex;gap:24px;justify-content:center;padding:16px;background:#fff;">${bodyMatch ? bodyMatch[1] : htmlText}</div>`;
        await w
          .html2pdf()
          .set({
            margin: 8,
            filename: `Digital-ID-${empCode}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' },
          })
          .from(wrapper)
          .save();
      } else {
        await Linking.openURL(printUrl);
      }
    } catch {
      Alert.alert('Digital ID', 'Unable to download PDF.');
    }
  };

  const handleRequestReplacement = async () => {
    if (!reason.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch(`${BASE_URL}/digital-id/replacement-request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId: empCode, reason: reason.trim() }),
      });
      const json = await res.json();
      if (json?.success) {
        setReqModal(false);
        setReason('');
        loadId();
      }
    } catch {
      // ignore
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenShell title="My Digital ID" subtitle="Official employee identity card" onBack={onBack}>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <>
          <View style={styles.flipRow}>
            <Button
              mode={cardSide === 'front' ? 'contained' : 'outlined'}
              compact
              icon="card-account-details-outline"
              style={{ flex: 1, borderRadius: radius.md }}
              onPress={() => setCardSide('front')}
            >
              Front Side
            </Button>
            <Button
              mode={cardSide === 'back' ? 'contained' : 'outlined'}
              compact
              icon="flip-horizontal"
              style={{ flex: 1, borderRadius: radius.md }}
              onPress={() => setCardSide('back')}
            >
              Back Side
            </Button>
          </View>

          {cardSide === 'front' ? (
            <View style={styles.idCard}>
              <View style={styles.cardBanner}>
                <View style={styles.lanyardSlot} />
                <View style={styles.bannerTop}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
                    <Ionicons name="shield-checkmark" size={14} color="#60A5FA" />
                    <Text variant="labelSmall" style={styles.companyTag} numberOfLines={1}>
                      OFFICIAL EMPLOYEE ID
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.statusPill,
                      { backgroundColor: card.card_status === 'Active' ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)' },
                    ]}
                  >
                    <View
                      style={[
                        styles.statusDot,
                        { backgroundColor: card.card_status === 'Active' ? '#34D399' : '#F87171' },
                      ]}
                    />
                    <Text
                      style={{
                        color: card.card_status === 'Active' ? '#6EE7B7' : '#FCA5A5',
                        fontSize: 11,
                        fontWeight: '700',
                      }}
                    >
                      {card.card_status || 'Active'}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.avatarWrap}>
                <View style={styles.avatar}>
                  {photoUri ? (
                    <Image source={{ uri: photoUri }} style={styles.avatarImg} />
                  ) : (
                    <Text variant="headlineMedium" style={styles.avatarText}>
                      {initials || 'EM'}
                    </Text>
                  )}
                </View>
              </View>

              <View style={styles.identityCenter}>
                <Text variant="titleLarge" style={styles.empName}>
                  {fullName}
                </Text>
                <Text variant="bodyMedium" style={styles.empRole}>
                  {emp.designation || 'Employee'}
                </Text>
                <View style={styles.empCodePill}>
                  <Text variant="labelSmall" style={styles.empCodeText}>
                    {emp.employee_code || empCode} • {employmentType}
                  </Text>
                </View>
              </View>

              <View style={styles.detailsList}>
                {[
                  { label: 'Department', value: emp.department || '—' },
                  { label: 'Joining Date', value: joiningDate },
                  { label: 'Location', value: workLocation },
                  { label: 'Blood Group', value: bloodGroup },
                  { label: 'Mobile Number', value: mobile },
                  { label: 'Valid Until', value: card.valid_until ? String(card.valid_until).slice(0, 10) : '—' },
                ].map((item) => (
                  <View key={item.label} style={styles.detailRow}>
                    <Text variant="bodySmall" style={styles.detailLabel}>
                      {item.label}
                    </Text>
                    <Text variant="bodySmall" style={styles.detailVal} numberOfLines={1}>
                      {item.value}
                    </Text>
                  </View>
                ))}
              </View>

              <Text variant="labelSmall" style={styles.footerNote}>
                This digital card is company property • Official EMS ID
              </Text>
            </View>
          ) : (
            <View style={styles.idCard}>
              <View style={styles.backBanner}>
                <View style={styles.lanyardSlot} />
                <View style={styles.bannerTop}>
                  <Text variant="labelSmall" style={styles.companyTag}>
                    EMERGENCY & CARD INFO
                  </Text>
                  <Text variant="labelSmall" style={styles.companyTag}>
                    {card.card_number || empCode}
                  </Text>
                </View>
              </View>

              <View style={styles.detailsList}>
                {[
                  { label: 'Date of Birth', value: dob },
                  { label: 'Gender', value: gender },
                  { label: 'Email Address', value: email },
                  { label: 'Reporting Manager', value: reportingManager },
                  { label: 'Work Shift', value: workShift },
                  { label: 'Employee Status', value: empStatus },
                ].map((item) => (
                  <View key={item.label} style={styles.detailRow}>
                    <Text variant="bodySmall" style={styles.detailLabel}>
                      {item.label}
                    </Text>
                    <Text variant="bodySmall" style={styles.detailVal} numberOfLines={1}>
                      {item.value}
                    </Text>
                  </View>
                ))}
              </View>

              <View style={styles.qrCard}>
                <View style={styles.qrFrame}>
                  {card.qr_token ? (
                    <Image
                      source={{
                        uri: `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
                          `${BASE_URL}/digital-id/verify/${card.qr_token}`
                        )}`,
                      }}
                      style={styles.qrImage}
                    />
                  ) : (
                    <Ionicons name="qr-code-outline" size={44} color={colors.navy} />
                  )}
                </View>
                <View style={{ flex: 1, gap: 3 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                    <Ionicons name="shield-checkmark" size={14} color={colors.success} />
                    <Text variant="labelSmall" style={styles.qrBadgeText}>
                      VERIFIED DIGITAL PASS
                    </Text>
                  </View>
                  <Text variant="bodySmall" style={styles.qrDesc}>
                    Scan at reception or security gates for instant verification.
                  </Text>
                  <Text variant="labelSmall" style={styles.qrToken} numberOfLines={1}>
                    {card.card_number || empCode}
                  </Text>
                </View>
              </View>

              {/* <View style={styles.termsBox}>
              <Text variant="labelSmall" style={styles.termsTitle}>
                TERMS
              </Text>
              <Text variant="bodySmall" style={styles.termsText}>
                Non-transferable company property. If found, return to HR Desk.
              </Text>
            </View> */}

              <View style={styles.signStrip}>
                <View>
                  <Text variant="labelSmall" style={styles.detailLabel}>
                    ISSUED BY
                  </Text>
                  <Text variant="bodySmall" style={{ color: colors.navy, fontWeight: '700' }}>
                    HR & Administration
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text variant="labelSmall" style={styles.detailLabel}>
                    AUTHORIZED
                  </Text>
                  <Text variant="bodySmall" style={{ color: colors.primary, fontWeight: '800' }}>
                    EMS Digital Sign
                  </Text>
                </View>
              </View>
            </View>
          )}

          <View style={styles.actionRow}>
            <Button mode="contained" icon="download-outline" style={{ flex: 1, borderRadius: radius.md }} onPress={handleDownload}>
              Download ID
            </Button>
            <Button mode="outlined" icon="share-variant-outline" style={{ flex: 1, borderRadius: radius.md }} onPress={handleShare}>
              Share ID
            </Button>
          </View>

          <Button mode="text" icon="alert-circle-outline" textColor={colors.danger} onPress={() => setReqModal(true)}>
            Report Lost / Request Replacement
          </Button>

          <Text variant="titleSmall" style={styles.sectionTitle}>
            ID Card History
          </Text>
          {history.length === 0 ? (
            <Card style={styles.card}>
              <Text style={styles.muted}>No ID history recorded yet.</Text>
            </Card>
          ) : (
            history.map((h) => (
              <Card key={h.id} style={styles.card}>
                <View style={styles.rowBetween}>
                  <Text variant="titleSmall" style={styles.title}>
                    {h.action}
                  </Text>
                  <Text variant="labelSmall" style={styles.muted}>
                    {String(h.created_at || '').slice(0, 10)}
                  </Text>
                </View>
                {h.details ? (
                  <Text variant="bodySmall" style={styles.muted}>
                    {h.details}
                  </Text>
                ) : null}
              </Card>
            ))
          )}
        </>
      )}

      <Modal visible={reqModal} transparent animationType="slide" onRequestClose={() => setReqModal(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <Text variant="titleMedium" style={styles.title}>
              Request ID Replacement
            </Text>
            <TextInput
              label="Reason (Lost / Damaged / Update)"
              mode="outlined"
              multiline
              numberOfLines={3}
              value={reason}
              onChangeText={setReason}
            />
            <View style={styles.rowBetween}>
              <Button mode="outlined" onPress={() => setReqModal(false)}>
                Cancel
              </Button>
              <Button mode="contained" loading={submitting} disabled={submitting || !reason.trim()} onPress={handleRequestReplacement}>
                Submit Request
              </Button>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  center: { paddingVertical: 40, alignItems: 'center' },
  flipRow: { flexDirection: 'row', gap: 10 },
  backBanner: {
    backgroundColor: colors.navy,
    paddingTop: 12,
    paddingBottom: 16,
    paddingHorizontal: 16,
    gap: 10,
  },
  termsBox: {
    marginHorizontal: 16,
    backgroundColor: '#FFFBEB',
    borderRadius: radius.md,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
    gap: 4,
  },
  termsTitle: { color: '#B45309', fontWeight: '800', letterSpacing: 0.5, fontSize: 10 },
  termsText: { color: '#78350F', fontSize: 11, lineHeight: 16 },
  signStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  idCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 5,
    paddingBottom: 16,
    gap: 12,
  },
  cardBanner: {
    backgroundColor: colors.navy,
    paddingTop: 12,
    paddingBottom: 46,
    paddingHorizontal: 16,
    gap: 10,
  },
  lanyardSlot: {
    alignSelf: 'center',
    width: 44,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  bannerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  companyTag: { color: '#FFFFFF', fontWeight: '800', letterSpacing: 0.8, fontSize: 11 },
  avatarWrap: { alignItems: 'center', marginTop: -44 },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  avatarText: { color: '#fff', fontWeight: '800' },
  avatarImg: { width: '100%', height: '100%', borderRadius: 42 },
  identityCenter: { alignItems: 'center', paddingHorizontal: 16, gap: 2 },
  empName: { color: colors.navy, fontWeight: '800', textAlign: 'center' },
  empRole: { color: colors.textMuted, fontWeight: '600', textAlign: 'center' },
  empCodePill: {
    marginTop: 6,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  empCodeText: { color: colors.primary, fontWeight: '700', fontSize: 11 },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  detailsList: {
    marginHorizontal: 18,
    paddingVertical: 2,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    gap: 12,
  },
  detailLabel: { color: colors.textMuted, fontWeight: '600', flex: 1 },
  detailVal: { color: colors.navy, fontWeight: '700', textAlign: 'right', flex: 1.2 },
  qrCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 16,
    backgroundColor: '#F8FAFC',
    borderRadius: radius.lg,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  qrFrame: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
    backgroundColor: '#FFFFFF',
    padding: 4,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrImage: { width: '100%', height: '100%' },
  qrBadgeText: { color: colors.success, fontWeight: '800', letterSpacing: 0.6, fontSize: 10 },
  qrDesc: { color: colors.textMuted, fontSize: 11, lineHeight: 15 },
  qrToken: { color: colors.navy, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace', fontSize: 11, fontWeight: '700' },
  footerNote: { color: colors.textMuted, textAlign: 'center', paddingHorizontal: 16, fontSize: 10 },
  actionRow: { flexDirection: 'row', gap: 10 },
  sectionTitle: { fontWeight: '700', color: colors.navy, marginTop: 4 },
  card: { borderRadius: radius.lg, padding: 14, gap: 4 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { color: colors.text, fontWeight: '700' },
  muted: { color: colors.textMuted },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 20 },
  modalBox: { backgroundColor: '#fff', borderRadius: radius.lg, padding: 16, gap: 12 },
});
