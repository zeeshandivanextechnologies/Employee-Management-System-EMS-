import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Image, Linking, Modal, Platform, Share, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { API_BASE as BASE_URL, getEmployeeCode } from '../../config/api';

export default function EmployeeDigitalIDScreen({ onBack }: { onBack?: () => void }) {
  const empCode = getEmployeeCode();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [reqModal, setReqModal] = useState(false);
  const [qrZoom, setQrZoom] = useState(false);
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
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={styles.loadingText}>Loading digital ID...</Text>
        </View>
      ) : (
        <>
          {/* Card side toggle */}
          <View style={styles.toggleWrap}>
            <TouchableOpacity
              style={[styles.toggleBtn, cardSide === 'front' && styles.toggleBtnActive]}
              onPress={() => setCardSide('front')}
              activeOpacity={0.8}
            >
              <Ionicons name="card-outline" size={18} color={cardSide === 'front' ? '#FFFFFF' : '#64748B'} />
              <Text style={[styles.toggleText, cardSide === 'front' && styles.toggleTextActive]}>Front Side</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleBtn, cardSide === 'back' && styles.toggleBtnActive]}
              onPress={() => setCardSide('back')}
              activeOpacity={0.8}
            >
              <Ionicons name="qr-code-outline" size={18} color={cardSide === 'back' ? '#FFFFFF' : '#64748B'} />
              <Text style={[styles.toggleText, cardSide === 'back' && styles.toggleTextActive]}>Back Side</Text>
            </TouchableOpacity>
          </View>

          {cardSide === 'front' ? (
            <View style={styles.idCard}>
              <View style={styles.cardBanner}>
                <View style={styles.lanyardSlot} />
                <View style={styles.bannerGlow} pointerEvents="none" />
                <View style={styles.bannerTop}>
                  <View style={styles.companyRow}>
                    <Ionicons name="shield-checkmark" size={16} color="#93C5FD" />
                    <Text style={styles.companyTag}>OFFICIAL EMPLOYEE ID</Text>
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
                    <Text style={styles.avatarText}>{initials || 'EM'}</Text>
                  )}
                </View>
              </View>

              <View style={styles.identityCenter}>
                <Text style={styles.empName}>{fullName}</Text>
                <Text style={styles.empRole}>{emp.designation || 'Employee'}</Text>
                <View style={styles.empCodePill}>
                  <Text style={styles.empCodeText}>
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
                    <Text style={styles.detailLabel}>{item.label}</Text>
                    <Text style={styles.detailVal} numberOfLines={1}>
                      {item.value}
                    </Text>
                  </View>
                ))}
              </View>

              <Text style={styles.footerNote}>This digital card is company property • Official EMS ID</Text>
            </View>
          ) : (
            <View style={styles.idCard}>
              <View style={styles.backBanner}>
                <View style={styles.lanyardSlot} />
                <View style={styles.bannerGlow} pointerEvents="none" />
                <View style={styles.bannerTop}>
                  <Text style={styles.companyTag}>EMERGENCY & CARD INFO</Text>
                  <Text style={styles.cardNumTag}>{card.card_number || empCode}</Text>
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
                    <Text style={styles.detailLabel}>{item.label}</Text>
                    <Text style={styles.detailVal} numberOfLines={1}>
                      {item.value}
                    </Text>
                  </View>
                ))}
              </View>

              <View style={styles.qrCard}>
                <TouchableOpacity onPress={() => card.qr_token && setQrZoom(true)} activeOpacity={0.8} style={styles.qrFrame}>
                  {card.qr_token ? (
                    <Image
                      source={{
                        uri: `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
                          `${(BASE_URL.includes('localhost') || BASE_URL.includes('127.0.0.1') ? 'http://192.168.1.2:5000/api/v1' : BASE_URL)}/digital-id/verify/${card.qr_token}`
                        )}`,
                      }}
                      style={styles.qrImage}
                    />
                  ) : (
                    <Ionicons name="qr-code-outline" size={44} color={colors.navy} />
                  )}
                </TouchableOpacity>
                <View style={styles.qrTextWrap}>
                  <View style={styles.qrBadgeRow}>
                    <Ionicons name="shield-checkmark" size={14} color={colors.success} />
                    <Text style={styles.qrBadgeText}>VERIFIED DIGITAL PASS</Text>
                  </View>
                  <Text style={styles.qrDesc}>Scan at reception or security gates for instant verification.</Text>
                  <Text style={styles.qrToken} numberOfLines={1}>
                    {card.card_number || empCode}
                  </Text>
                </View>
              </View>

              <View style={styles.signStrip}>
                <View>
                  <Text style={styles.signLabel}>ISSUED BY</Text>
                  <Text style={styles.signValue}>HR & Administration</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.signLabel}>AUTHORIZED</Text>
                  <Text style={styles.signValueBlue}>EMS Digital Sign</Text>
                </View>
              </View>
            </View>
          )}

          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.primaryAction} onPress={handleDownload} activeOpacity={0.85}>
              <Ionicons name="download-outline" size={20} color="#FFFFFF" />
              <Text style={styles.primaryActionText}>Download ID</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryAction} onPress={handleShare} activeOpacity={0.85}>
              <Ionicons name="share-social-outline" size={20} color="#2563EB" />
              <Text style={styles.secondaryActionText}>Share ID</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.reportLink} onPress={() => setReqModal(true)} activeOpacity={0.7}>
            <Ionicons name="alert-circle-outline" size={18} color="#DC2626" />
            <Text style={styles.reportLinkText}>Report Lost / Request Replacement</Text>
          </TouchableOpacity>

          <View style={styles.sectionHead}>
            <View style={styles.sectionBar} />
            <Text style={styles.sectionTitle}>ID Card History</Text>
          </View>
          {history.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="time-outline" size={28} color="#94A3B8" />
              <Text style={styles.emptyText}>No ID history recorded yet.</Text>
            </View>
          ) : (
            history.map((h) => (
              <View key={h.id} style={styles.historyCard}>
                <View style={styles.rowBetween}>
                  <Text style={styles.historyTitle}>{h.action}</Text>
                  <Text style={styles.historyDate}>{String(h.created_at || '').slice(0, 10)}</Text>
                </View>
                {h.details ? <Text style={styles.historyDetails}>{h.details}</Text> : null}
              </View>
            ))
          )}
        </>
      )}

      <Modal visible={reqModal} transparent animationType="slide" onRequestClose={() => setReqModal(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Request ID Replacement</Text>
            <TextInput
              label="Reason (Lost / Damaged / Update)"
              mode="outlined"
              multiline
              numberOfLines={3}
              value={reason}
              onChangeText={setReason}
              outlineColor="#E2E8F0"
              activeOutlineColor="#2563EB"
            />
            <View style={styles.modalActions}>
              <Button mode="outlined" onPress={() => setReqModal(false)} style={{ flex: 1 }}>
                Cancel
              </Button>
              <Button
                mode="contained"
                loading={submitting}
                disabled={submitting || !reason.trim()}
                onPress={handleRequestReplacement}
                buttonColor="#2563EB"
                style={{ flex: 1 }}
              >
                Submit
              </Button>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={qrZoom} transparent animationType="fade" onRequestClose={() => setQrZoom(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalBox, { alignItems: 'center' }]}>
            <Text style={styles.modalTitle}>Scan Digital ID QR</Text>
            {card.qr_token ? (
              <Image
                source={{
                  uri: `https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=${encodeURIComponent(
                    `${(BASE_URL.includes('localhost') || BASE_URL.includes('127.0.0.1') ? 'http://192.168.1.2:5000/api/v1' : BASE_URL)}/digital-id/verify/${card.qr_token}`
                  )}`,
                }}
                style={{ width: 220, height: 220 }}
              />
            ) : null}
            <Text style={styles.muted}>{card.card_number || empCode}</Text>
            <Button mode="contained" onPress={() => setQrZoom(false)} style={{ width: '100%' }} buttonColor="#2563EB">
              Close
            </Button>
          </View>
        </View>
      </Modal>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  center: { paddingVertical: 48, alignItems: 'center', gap: 12 },
  loadingText: { color: '#64748B', fontWeight: '600', fontSize: 13 },
  toggleWrap: { flexDirection: 'row', gap: 10, marginBottom: 4 },
  toggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  toggleBtnActive: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  toggleText: { color: '#64748B', fontWeight: '700', fontSize: 13 },
  toggleTextActive: { color: '#FFFFFF' },
  idCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOpacity: 0.1,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
    paddingBottom: 20,
    gap: 14,
  },
  cardBanner: {
    backgroundColor: '#1E3A8A',
    paddingTop: 14,
    paddingBottom: 48,
    paddingHorizontal: 18,
    gap: 12,
    overflow: 'hidden',
  },
  backBanner: {
    backgroundColor: '#1E3A8A',
    paddingTop: 14,
    paddingBottom: 18,
    paddingHorizontal: 18,
    gap: 12,
    overflow: 'hidden',
  },
  lanyardSlot: {
    alignSelf: 'center',
    width: 48,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  bannerGlow: {
    position: 'absolute',
    top: -30,
    right: -30,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  bannerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 1 },
  companyRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  companyTag: { color: '#FFFFFF', fontWeight: '800', letterSpacing: 0.8, fontSize: 11 },
  cardNumTag: { color: '#BFDBFE', fontWeight: '700', fontSize: 11, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' },
  avatarWrap: { alignItems: 'center', marginTop: -44 },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 5,
    overflow: 'hidden',
  },
  avatarText: { color: '#FFFFFF', fontWeight: '800', fontSize: 28 },
  avatarImg: { width: '100%', height: '100%', borderRadius: 44 },
  identityCenter: { alignItems: 'center', paddingHorizontal: 16, gap: 4 },
  empName: { color: '#0F172A', fontWeight: '900', fontSize: 22, textAlign: 'center', letterSpacing: -0.3 },
  empRole: { color: '#64748B', fontWeight: '600', textAlign: 'center', fontSize: 14 },
  empCodePill: {
    marginTop: 6,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  empCodeText: { color: '#2563EB', fontWeight: '700', fontSize: 11 },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  detailsList: { marginHorizontal: 18, paddingVertical: 2 },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    gap: 12,
  },
  detailLabel: { color: '#64748B', fontWeight: '600', flex: 1, fontSize: 13 },
  detailVal: { color: '#0F172A', fontWeight: '700', textAlign: 'right', flex: 1.2, fontSize: 13 },
  qrCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginHorizontal: 16,
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  qrFrame: {
    width: 76,
    height: 76,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    padding: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrImage: { width: '100%', height: '100%' },
  qrTextWrap: { flex: 1, gap: 4 },
  qrBadgeRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  qrBadgeText: { color: '#059669', fontWeight: '800', letterSpacing: 0.6, fontSize: 10 },
  qrDesc: { color: '#64748B', fontSize: 11, lineHeight: 15 },
  qrToken: { color: '#0F172A', fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace', fontSize: 11, fontWeight: '700' },
  signStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  signLabel: { color: '#94A3B8', fontWeight: '600', fontSize: 10, letterSpacing: 0.5 },
  signValue: { color: '#334155', fontWeight: '700', marginTop: 2 },
  signValueBlue: { color: '#2563EB', fontWeight: '800', marginTop: 2 },
  footerNote: { color: '#94A3B8', textAlign: 'center', paddingHorizontal: 16, fontSize: 10, marginTop: 4 },
  actionRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  primaryAction: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#2563EB',
    paddingVertical: 14,
    borderRadius: 14,
  },
  primaryActionText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
  secondaryAction: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#2563EB',
  },
  secondaryActionText: { color: '#2563EB', fontWeight: '800', fontSize: 14 },
  reportLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12 },
  reportLinkText: { color: '#DC2626', fontWeight: '700', fontSize: 13 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  sectionBar: { width: 4, height: 18, borderRadius: 2, backgroundColor: '#2563EB' },
  sectionTitle: { fontWeight: '800', color: '#0F172A', fontSize: 17, letterSpacing: -0.3 },
  emptyCard: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 28,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
  },
  emptyText: { color: '#94A3B8', fontWeight: '600' },
  historyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    gap: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  historyTitle: { color: '#0F172A', fontWeight: '700', fontSize: 14 },
  historyDate: { color: '#94A3B8', fontSize: 11, fontWeight: '600' },
  historyDetails: { color: '#64748B', fontSize: 13, lineHeight: 18 },
  muted: { color: '#64748B' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'center', padding: 20 },
  modalBox: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, gap: 16 },
  modalTitle: { fontWeight: '900', color: '#0F172A', fontSize: 18, letterSpacing: -0.3 },
  modalActions: { flexDirection: 'row', gap: 10 },
});