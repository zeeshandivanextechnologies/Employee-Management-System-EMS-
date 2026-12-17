import React, { useCallback, useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Chip, IconButton, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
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
      .catch(() => {});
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
      <View style={styles.topActions}>
        <Button mode="outlined" compact icon="plus" onPress={startNewChat} style={{ flex: 1, borderRadius: radius.md }}>
          New Chat
        </Button>
        <Button
          mode="outlined"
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

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.suggestRow}>
        {QUICK_SUGGESTIONS.map((s) => (
          <Chip key={s} compact style={[styles.suggestChip, dk.soft]} textStyle={[{ fontSize: 11, color: colors.primary, fontWeight: '600' }, dk.primary]} onPress={() => sendMessage(s)}>
            {s}
          </Chip>
        ))}
      </ScrollView>

      <ScrollView
        ref={chatScrollRef}
        style={styles.chatScroll}
        contentContainerStyle={styles.chatArea}
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled
      >
        {messages.map((m) => {
          const isUser = m.role === 'user';
          const fb = feedbackMap[String(m.id)];
          return (
            <View key={m.id} style={[styles.msgWrap, isUser ? styles.msgUserWrap : styles.msgAiWrap]}>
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

      <View style={styles.inputBar}>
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

      <Modal visible={historyModal} transparent animationType="slide" onRequestClose={() => setHistoryModal(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalBox, dk.soft && { backgroundColor: '#0F172A' }]}>
            <View style={styles.rowBetween}>
              <Text variant="titleMedium" style={[{ fontWeight: '700', color: colors.navy }, dk.text]}>
                Chat History
              </Text>
              <Button compact onPress={() => setHistoryModal(false)}>
                Close
              </Button>
            </View>
            <ScrollView style={{ maxHeight: 300 }}>
              {conversations.length === 0 ? (
                <Text style={[styles.muted, dk.muted]}>No previous conversations yet.</Text>
              ) : (
                conversations.map((c) => (
                  <TouchableOpacity key={c.id} style={styles.histItem} onPress={() => openConversation(c.id)}>
                    <Text variant="titleSmall" style={[{ color: colors.navy, fontWeight: '600' }, dk.text]} numberOfLines={1}>
                      {c.title}
                    </Text>
                    <Text variant="labelSmall" style={[styles.muted, dk.muted]}>
                      {String(c.updated_at || c.created_at || '').slice(0, 10)}
                    </Text>
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScreenShell>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  topActions: { flexDirection: 'row', gap: 10 },
  suggestRow: { gap: 8, paddingVertical: 4 },
  suggestChip: { backgroundColor: colors.primaryLight },
  chatScroll: { maxHeight: 420 },
  chatArea: { gap: 10, minHeight: 220, paddingBottom: 8 },
  msgWrap: { flexDirection: 'row' },
  msgUserWrap: { justifyContent: 'flex-end' },
  msgAiWrap: { justifyContent: 'flex-start' },
  userBubble: { backgroundColor: colors.primary, borderRadius: radius.lg, padding: 12, maxWidth: '84%' },
  aiBubble: { backgroundColor: '#FFFFFF', borderRadius: radius.lg, padding: 12, maxWidth: '88%', gap: 4 },
  aiHeader: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  aiTag: { color: colors.primary, fontWeight: '700', fontSize: 11 },
  userText: { color: '#FFFFFF', fontSize: 13, lineHeight: 19 },
  aiText: { color: colors.text, fontSize: 13, lineHeight: 19 },
  fbRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  fbBtn: { padding: 2 },
  typingRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
  inputBar: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6, paddingBottom: 12 },
  input: { flex: 1, backgroundColor: '#FFFFFF' },
  muted: { color: colors.textMuted },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 20 },
  modalBox: { backgroundColor: '#fff', borderRadius: radius.lg, padding: 16, gap: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  histItem: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border, gap: 2 },
});
