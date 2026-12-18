import React, { useCallback, useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Chip, IconButton, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { apiClient } from '../../config/api';
import { colors, radius } from '../../theme/tokens';
import { useDarkOverrides } from '../../theme/darkStyles';
import { API_BASE as BASE_URL, getEmployeeCode } from '../../config/api';

const QUICK_SUGGESTIONS = [
  'My Attendance',
  'Apply Leave',
  'My Payroll',
  'My Tasks',
  'Company Policies',
  'My Meetings',
  'My Training',
  'My Performance',
];

export default function AiAssistantScreen({ onBack }: { onBack?: () => void }) {
  const empCode = getEmployeeCode();
  const dk = useDarkOverrides();
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [messages, setMessages] = useState<any[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "Hello! I'm your AI Work Assistant. How can I help you today?",
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [historyModal, setHistoryModal] = useState(false);
  const [conversations, setConversations] = useState<any[]>([]);
  const [feedbackMap, setFeedbackMap] = useState<Record<string, string>>({});
  const chatScrollRef = useRef<any>(null);

  useEffect(() => {
    setTimeout(() => chatScrollRef.current?.scrollToEnd({ animated: true }), 100);
  }, [messages, sending]);

  const loadConversations = useCallback(() => {
    fetch(`${BASE_URL}/ai-assistant/conversations?employeeId=${encodeURIComponent(empCode)}`)
      .then((r) => r.json())
      .then((json) => {
        if (json?.success && Array.isArray(json.data)) {
          setConversations(json.data);
        }
      })
      .catch(() => { });
  }, [empCode]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const startNewChat = () => {
    setConversationId(null);
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: "Hello! I'm your AI Work Assistant. How can I help you today?",
      },
    ]);
  };

  const openConversation = async (convId: number) => {
    setHistoryModal(false);
    setConversationId(convId);
    try {
      const res = await fetch(
        `${BASE_URL}/ai-assistant/messages/${convId}?employeeId=${encodeURIComponent(empCode)}`
      );
      const json = await res.json();
      if (json?.success && Array.isArray(json.data) && json.data.length > 0) {
        setMessages(json.data);
      }
    } catch {
      // ignore
    }
  };

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || sending) return;
    if (!textOverride) setInput('');

    const tempId = `temp-${Date.now()}`;
    setMessages((prev) => [...prev, { id: tempId, role: 'user', content: text }]);
    setSending(true);

    try {
      const res = await fetch(`${BASE_URL}/ai-assistant/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeId: empCode,
          conversationId,
          message: text,
        }),
      });
      const json = await res.json();
      if (json?.success && json?.data) {
        setConversationId(json.data.conversationId);
        setMessages((prev) => [
          ...prev.filter((m) => m.id !== tempId),
          json.data.userMessage,
          json.data.assistantMessage,
        ]);
        loadConversations();
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: `err-${Date.now()}`, role: 'assistant', content: 'Unable to reach AI Assistant right now.' },
      ]);
    } finally {
      setSending(false);
    }
  };

  const sendFeedback = async (messageId: any, rating: 'helpful' | 'not_helpful') => {
    if (!messageId || typeof messageId !== 'number') return;
    setFeedbackMap((prev) => ({ ...prev, [String(messageId)]: rating }));
    try {
      await fetch(`${BASE_URL}/ai-assistant/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messageId, employeeId: empCode, rating }),
      });
    } catch {
      // ignore
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
    >
      <ScreenShell title="AI Work Assistant" subtitle="Authorized HR, Attendance & Task Help" onBack={onBack}>
        <View style={styles.heroCard}>
          <View style={styles.heroGlow} pointerEvents="none" />
          <View style={styles.heroTop}>
            <View style={styles.heroIcon}>
              <Ionicons name="sparkles" size={24} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroEyebrow}>EMS AI ASSISTANT</Text>
              <Text style={styles.heroTitle}>EMS AI Copilot</Text>
              <Text style={styles.heroSub}>Instant help for leaves, payslips, attendance &amp; tasks</Text>
            </View>
          </View>
          <View style={styles.heroBadgeRow}>
            <View style={styles.heroBadge}>
              <View style={styles.onlineDot} />
              <Text style={styles.heroBadgeText}>Online • Ready to help</Text>
            </View>
          </View>
        </View>
        <View style={styles.topActions}>
          <Button mode="contained" buttonColor="#4F46E5" compact icon="plus" onPress={startNewChat} style={{ flex: 1, borderRadius: 12 }}>
            New Chat
          </Button>
          <Button
            mode="contained-tonal"
            buttonColor="#EEF2FF"
            textColor="#4F46E5"
            compact
            icon="history"
            onPress={() => {
              loadConversations();
              setHistoryModal(true);
            }}
            style={{ flex: 1, borderRadius: radius.md }}
          >
            Chat History
          </Button>
        </View>

        <View style={styles.suggestHead}>
          <Ionicons name="flash-outline" size={14} color={dk.primary ? '#93C5FD' : colors.primary} />
          <Text style={[styles.suggestTitle, dk.primary]}>Try asking</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.suggestRow}>
          {QUICK_SUGGESTIONS.map((s) => (
            <TouchableOpacity
              key={s}
              activeOpacity={0.8}
              onPress={() => sendMessage(s)}
              style={[styles.suggestChip, dk.soft]}
            >
              <Ionicons name="sparkles-outline" size={12} color={dk.primary ? '#93C5FD' : colors.primary} />
              <Text style={[{ fontSize: 12, color: '#4F46E5', fontWeight: '700' }, dk.primary]}>
                {s}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <ScrollView
          ref={chatScrollRef}
          style={[styles.chatScroll, dk.soft && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}
          contentContainerStyle={styles.chatArea}
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled
        >
          {messages.map((m) => {
            const isUser = m.role === 'user';
            const fb = feedbackMap[String(m.id)];
            return (
              <View key={m.id} style={[styles.msgWrap, isUser ? styles.msgUserWrap : styles.msgAiWrap]}>
                {!isUser ? (
                  <View style={[styles.aiAvatar, dk.soft && { backgroundColor: '#1E3A8A' }]}>
                    <Ionicons name="sparkles-outline" size={15} color="#FFFFFF" />
                  </View>
                ) : null}
                <Card style={(isUser ? styles.userBubble : [styles.aiBubble, dk.card]) as any}>
                  {!isUser ? (
                    <View style={styles.aiHeader}>
                      <Ionicons name="sparkles" size={14} color={dk.primary ? '#93C5FD' : colors.primary} />
                      <Text variant="labelSmall" style={[styles.aiTag, dk.primary]}>
                        AI Assistant
                      </Text>
                    </View>
                  ) : null}
                  <Text style={isUser ? styles.userText : [styles.aiText, dk.text]}>{m.content}</Text>
                  {!isUser && typeof m.id === 'number' ? (
                    <View style={styles.fbRow}>
                      <Text style={[styles.fbLabel, dk.muted]}>Helpful?</Text>
                      <TouchableOpacity onPress={() => sendFeedback(m.id, 'helpful')} style={styles.fbBtn}>
                        <Ionicons
                          name={fb === 'helpful' ? 'thumbs-up' : 'thumbs-up-outline'}
                          size={14}
                          color={fb === 'helpful' ? (dk.success ? '#6EE7B7' : colors.success) : colors.textMuted}
                        />
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => sendFeedback(m.id, 'not_helpful')} style={styles.fbBtn}>
                        <Ionicons
                          name={fb === 'not_helpful' ? 'thumbs-down' : 'thumbs-down-outline'}
                          size={14}
                          color={fb === 'not_helpful' ? (dk.danger ? '#FCA5A5' : colors.danger) : colors.textMuted}
                        />
                      </TouchableOpacity>
                    </View>
                  ) : null}
                </Card>
              </View>
            );
          })}
          {sending ? (
            <View style={styles.typingRow}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text variant="bodySmall" style={[styles.muted, dk.muted]}>
                Thinking...
              </Text>
            </View>
          ) : null}
        </ScrollView>

        <View style={styles.dockSpacer} />

        <Modal visible={historyModal} transparent animationType="slide" onRequestClose={() => setHistoryModal(false)}>
          <View style={styles.modalBackdrop}>
            <View style={[styles.modalBox, dk.soft && { backgroundColor: '#0F172A' }]}>
              <View style={styles.rowBetween}>
                <View style={styles.modalHeadLeft}>
                  <View style={[styles.modalIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
                    <Ionicons name="time-outline" size={18} color={dk.primary ? '#93C5FD' : colors.primary} />
                  </View>
                  <Text variant="titleMedium" style={[{ fontWeight: '700', color: colors.navy }, dk.text]}>
                    Chat History
                  </Text>
                </View>
                <Button compact onPress={() => setHistoryModal(false)}>
                  Close
                </Button>
              </View>
              <ScrollView style={{ maxHeight: 300 }}>
                {conversations.length === 0 ? (
                  <View style={styles.emptyHist}>
                    <Ionicons name="chatbubbles-outline" size={26} color={dk.primary ? '#93C5FD' : colors.textMuted} />
                    <Text style={[styles.muted, dk.muted]}>No previous conversations yet.</Text>
                  </View>
                ) : (
                  conversations.map((c) => (
                    <View key={c.id} style={[styles.histItem, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }]}>
                      <TouchableOpacity style={styles.histMain} onPress={() => openConversation(c.id)}>
                        <View style={[styles.histIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
                          <Ionicons name="chatbubble-outline" size={15} color={dk.primary ? '#93C5FD' : colors.primary} />
                        </View>
                        <View style={{ flex: 1, gap: 2 }}>
                          <Text variant="titleSmall" style={[{ color: colors.navy, fontWeight: '600' }, dk.text]} numberOfLines={1}>
                            {c.title}
                          </Text>
                          <Text variant="labelSmall" style={[styles.muted, dk.muted]}>
                            {String(c.updated_at || c.created_at || '').slice(0, 10)}
                          </Text>
                        </View>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => {
                          setConversations((prev) => prev.filter((item) => item.id !== c.id));
                          apiClient.delete(`/ai-assistant/conversations/${c.id}`).catch(() => { });
                        }}
                        style={{ padding: 6, borderRadius: 8, backgroundColor: '#FEE2E2' }}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="trash-outline" size={16} color="#DC2626" />
                      </TouchableOpacity>
                    </View>
                  ))
                )}
              </ScrollView>
            </View>
          </View>
        </Modal>
      </ScreenShell>

      <View style={[styles.inputDock, { backgroundColor: dk.soft ? '#020617' : colors.bg }]}>
        <View style={[styles.inputBar, dk.soft && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
          <View style={[styles.inputIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
            <Ionicons name="sparkles-outline" size={16} color={dk.primary ? '#93C5FD' : colors.primary} />
          </View>
          <TextInput
            mode="outlined"
            placeholder="Ask me anything..."
            value={input}
            onChangeText={setInput}
            onSubmitEditing={() => sendMessage()}
            style={[styles.input, dk.input]}
            dense
          />
          <IconButton
            icon="send"
            mode="contained"
            containerColor={colors.primary}
            iconColor="#fff"
            disabled={sending || !input.trim()}
            onPress={() => sendMessage()}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: '#4F46E5',
    borderRadius: 22,
    padding: 18,
    gap: 14,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#4F46E5',
    shadowOpacity: 0.28,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5,
  },
  heroGlow: {
    position: 'absolute',
    top: -50,
    right: -20,
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroIcon: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroEyebrow: { color: 'rgba(255,255,255,0.72)', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  heroTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '900', marginTop: 3, letterSpacing: -0.3 },
  heroSub: { color: 'rgba(255,255,255,0.82)', fontSize: 12, marginTop: 4, lineHeight: 17 },
  heroBadgeRow: { flexDirection: 'row' },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  onlineDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#6EE7B7' },
  heroBadgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },

  topActions: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  suggestHead: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  suggestTitle: { color: colors.primary, fontSize: 12, fontWeight: '900' },
  suggestRow: { gap: 8, paddingVertical: 4 },
  suggestChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#C7D2FE',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chatScroll: {
    maxHeight: 420,
    backgroundColor: 'rgba(248,250,252,0.75)',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingTop: 12,
  },
  chatArea: { gap: 12, minHeight: 220, paddingBottom: 12 },
  msgWrap: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  msgUserWrap: { justifyContent: 'flex-end' },
  msgAiWrap: { justifyContent: 'flex-start' },
  userBubble: {
    backgroundColor: '#4F46E5',
    borderRadius: 18,
    borderBottomRightRadius: 4,
    padding: 14,
    maxWidth: '84%',
    shadowColor: '#4F46E5',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  aiBubble: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderBottomLeftRadius: 4,
    padding: 14,
    maxWidth: '88%',
    gap: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  aiAvatar: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: '#4F46E5',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  aiHeader: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  aiTag: { color: colors.primary, fontWeight: '700', fontSize: 11 },
  userText: { color: '#FFFFFF', fontSize: 13, lineHeight: 19 },
  aiText: { color: colors.text, fontSize: 13, lineHeight: 19 },
  fbRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 },
  fbLabel: { color: colors.textMuted, fontSize: 11, fontWeight: '700' },
  fbBtn: {
    padding: 5,
    borderRadius: 8,
    backgroundColor: 'rgba(148,163,184,0.12)',
  },
  typingRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
  dockSpacer: { height: 84 },
  inputDock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
    zIndex: 20,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 0,
    marginBottom: 0,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  inputIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: { flex: 1, backgroundColor: 'transparent', fontSize: 13 },
  muted: { color: colors.textMuted },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 20 },
  modalBox: { backgroundColor: '#fff', borderRadius: radius.lg, padding: 16, gap: 14 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalHeadLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  modalIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyHist: { alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 28 },
  histItem: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border, gap: 2 },
  histMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  histIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
