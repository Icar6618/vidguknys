import React, { ComponentRef, useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { COLORS, CompanionProfile, IntentOption } from '../theme';
import { useTheme } from '../ThemeContext';

interface Message {
  id: string;
  sender: 'me' | 'peer' | 'system';
  text: string;
  time: string;
}

interface PermissionsState {
  photo: boolean;
  video: boolean;
  audio: boolean;
  voice: boolean;
  gps: boolean;
}

interface ChatScreenProps {
  intent: IntentOption;
  companion: CompanionProfile;
  onEndChat: () => void;
}

const getTime = () => {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`;
};

export const ChatScreen: React.FC<ChatScreenProps> = ({
  intent,
  companion,
  onEndChat,
}) => {
  const { theme } = useTheme();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      sender: 'peer',
      text: companion.openingMessage,
      time: getTime(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [meetModalVisible, setMeetModalVisible] = useState(false);
  const [meetRequested, setMeetRequested] = useState(false);
  const [attachMenuOpen, setAttachMenuOpen] = useState(false);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [permissions, setPermissions] = useState<PermissionsState>({
    photo: true,
    video: true,
    audio: true,
    voice: true,
    gps: true,
  });
  const replyIndexRef = useRef(0);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [messages, isTyping]);

  const sendMessage = (textToSend?: string) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed) return;

    const myMsg: Message = {
      id: `me-${Date.now()}`,
      sender: 'me',
      text: trimmed,
      time: getTime(),
    };

    setMessages((prev) => [...prev, myMsg]);
    if (!textToSend) setInput('');

    setIsTyping(true);
    const delay = 1100 + Math.floor(Math.random() * 900);
    setTimeout(() => {
      const replyText =
        companion.replies[replyIndexRef.current % companion.replies.length];
      replyIndexRef.current += 1;

      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `peer-${Date.now()}`,
          sender: 'peer',
          text: replyText,
          time: getTime(),
        },
      ]);
    }, delay);
  };

  const togglePermission = (key: keyof PermissionsState) => {
    setPermissions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const confirmMeetRequest = () => {
    setMeetModalVisible(false);
    setMeetRequested(true);
  };

  const handleSendAttachment = (type: 'photo' | 'video' | 'gps') => {
    setAttachMenuOpen(false);

    if (type === 'photo') {
      sendMessage('📷 [Фото надіслано]');
      return;
    }
    if (type === 'video') {
      sendMessage('🎥 [Відео надіслано]');
      return;
    }
    if (type === 'gps') {
      if (typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const lat = pos.coords.latitude.toFixed(5);
            const lng = pos.coords.longitude.toFixed(5);
            sendMessage(`📍 Мої координати: ${lat}, ${lng}`);
          },
          () => {
            sendMessage('📍 Мої координати: 50.45010, 30.52340');
          }
        );
      } else {
        sendMessage('📍 Мої координати: 50.45010, 30.52340');
      }
    }
  };

  const handleVoicePress = () => {
    if (!isRecordingVoice) {
      setIsRecordingVoice(true);
    } else {
      setIsRecordingVoice(false);
      sendMessage('🎙 [Голосове повідомлення · 0:04]');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <View style={styles.headerLeft}>
          <Text style={[styles.peerMeta, { color: intent.accent }]}>
            {intent.symbol} {companion.distance}
          </Text>
          {companion.inRelationship && (
            <View
              style={[
                styles.relationBadge,
                { backgroundColor: theme.bgCard, borderColor: theme.borderStrong },
              ]}
            >
              <Text style={[styles.relationText, { color: theme.textMuted }]}>
                ♡ Вже у стосунках · не шукає романтики
              </Text>
            </View>
          )}
        </View>
        <View style={styles.headerActions}>
          <Pressable
            onPress={() => setMeetModalVisible(true)}
            style={[
              styles.meetBtn,
              {
                borderColor: intent.accent,
                backgroundColor: meetRequested ? intent.accentSoft : 'transparent',
              },
            ]}
            hitSlop={8}
          >
            <Text style={[styles.meetBtnText, { color: intent.accent }]}>
              {meetRequested ? 'Зустріч ✓' : 'Зустрітись'}
            </Text>
          </Pressable>
          <Pressable
            onPress={onEndChat}
            style={[styles.endBtn, { borderColor: theme.border }]}
            hitSlop={8}
          >
            <Text style={[styles.endBtnText, { color: theme.textMuted }]}>
              Завершити
            </Text>
          </Pressable>
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.messages}
        contentContainerStyle={styles.messagesContent}
      >
        <Text style={[styles.sessionNote, { color: theme.textDim }]}>
          Анонімна розмова · зникне після завершення
        </Text>

        {messages.map((msg) =>
          msg.sender === 'system' ? (
            <View
              key={msg.id}
              style={[
                styles.systemBubble,
                { backgroundColor: theme.bgElevated, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.systemText, { color: intent.accent }]}>
                {msg.text}
              </Text>
            </View>
          ) : (
            <View
              key={msg.id}
              style={[
                styles.bubble,
                msg.sender === 'me'
                  ? [
                      styles.myBubble,
                      {
                        backgroundColor: theme.bgElevated,
                        borderColor: intent.accent,
                      },
                    ]
                  : [
                      styles.peerBubble,
                      {
                        backgroundColor: theme.bgCard,
                        borderColor: theme.border,
                      },
                    ],
              ]}
            >
              <Text style={[styles.bubbleText, { color: theme.text }]}>
                {msg.text}
              </Text>
              <Text style={[styles.bubbleTime, { color: theme.textDim }]}>
                {msg.time}
              </Text>
            </View>
          )
        )}

        {isTyping && (
          <View
            style={[
              styles.bubble,
              styles.peerBubble,
              styles.typingBubble,
              { backgroundColor: theme.bgCard, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.typingText, { color: theme.textMuted }]}>
              друкує…
            </Text>
          </View>
        )}
      </ScrollView>

      {messages.length <= 2 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={[styles.icebreakers, { borderTopColor: theme.border }]}
          contentContainerStyle={styles.icebreakersContent}
        >
          {intent.icebreakers.map((line) => (
            <Pressable
              key={line}
              onPress={() => sendMessage(line)}
              style={[
                styles.icebreakerChip,
                { backgroundColor: theme.bgCard, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.icebreakerText, { color: theme.textMuted }]}>
                {line}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      )}

      {attachMenuOpen && meetRequested && (
        <View
          style={[
            styles.attachMenu,
            { backgroundColor: theme.bgCard, borderColor: theme.borderStrong },
          ]}
        >
          {permissions.photo && (
            <Pressable
              onPress={() => handleSendAttachment('photo')}
              style={styles.attachItem}
            >
              <Text style={styles.attachEmoji}>📷</Text>
              <Text style={[styles.attachLabel, { color: theme.text }]}>Фото</Text>
            </Pressable>
          )}
          {permissions.video && (
            <Pressable
              onPress={() => handleSendAttachment('video')}
              style={styles.attachItem}
            >
              <Text style={styles.attachEmoji}>🎥</Text>
              <Text style={[styles.attachLabel, { color: theme.text }]}>Відео</Text>
            </Pressable>
          )}
          {permissions.gps && (
            <Pressable
              onPress={() => handleSendAttachment('gps')}
              style={styles.attachItem}
            >
              <Text style={styles.attachEmoji}>📍</Text>
              <Text style={[styles.attachLabel, { color: theme.text }]}>
                Координати
              </Text>
            </Pressable>
          )}
        </View>
      )}

      <View
        style={[
          styles.inputBar,
          { borderTopColor: theme.border, backgroundColor: theme.bg },
        ]}
      >
        {meetRequested && (
          <Pressable
            onPress={() => setAttachMenuOpen((v) => !v)}
            style={styles.iconBtn}
            hitSlop={8}
            accessibilityLabel="Прикріпити медіа"
          >
            <Text
              style={[
                styles.iconText,
                { color: attachMenuOpen ? intent.accent : theme.textMuted },
              ]}
            >
              📎
            </Text>
          </Pressable>
        )}

        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder={
            isRecordingVoice ? 'Запис голосового… натисни 🎙 щоб надіслати' : 'Повідомлення…'
          }
          placeholderTextColor={isRecordingVoice ? intent.accent : theme.textDim}
          style={[
            styles.input,
            {
              backgroundColor: theme.bgCard,
              borderColor: theme.border,
              color: theme.text,
            },
          ]}
          onSubmitEditing={() => sendMessage()}
          returnKeyType="send"
        />

        {meetRequested && !input.trim() && permissions.voice ? (
          <Pressable
            onPress={handleVoicePress}
            style={[
              styles.iconBtn,
              isRecordingVoice && {
                backgroundColor: intent.accentSoft,
                borderRadius: 20,
              },
            ]}
            hitSlop={8}
            accessibilityLabel="Голосове повідомлення"
          >
            <Text
              style={[
                styles.iconText,
                { color: isRecordingVoice ? intent.accent : theme.textMuted },
              ]}
            >
              🎙
            </Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={() => sendMessage()}
            style={({ pressed }) => [
              styles.sendBtn,
              { backgroundColor: intent.accent },
              pressed && { opacity: 0.8 },
            ]}
          >
            <Text style={styles.sendBtnText}>↑</Text>
          </Pressable>
        )}
      </View>

      {meetModalVisible && (
        <View style={[styles.modalOverlay, { backgroundColor: theme.bg }]}>
          <View
            style={[
              styles.modalCard,
              {
                backgroundColor: theme.bgCard,
                borderColor: theme.borderStrong,
              },
            ]}
          >
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              Запит на зустріч
            </Text>
            <Text style={[styles.modalSubtitle, { color: theme.textMuted }]}>
              Щоб безпечно домовитись і зустрітись із людиною, дозволь доступ до:
            </Text>

            <View style={styles.permList}>
              {(
                [
                  ['photo', 'Фото', 'Обмін живими фото'],
                  ['video', 'Відео', 'Коротке відео-підтвердження'],
                  ['audio', 'Аудіо', 'Аудіодзвінок перед зустріччю'],
                  ['voice', 'Голосове повідомлення', 'Швидкі голосові в чаті'],
                  ['gps', 'GPS (координати)', 'Відправити свої координати для зустрічі'],
                ] as const
              ).map(([key, label, desc]) => {
                const active = permissions[key];
                return (
                  <Pressable
                    key={key}
                    onPress={() => togglePermission(key)}
                    style={[
                      styles.permRow,
                      {
                        backgroundColor: theme.bgElevated,
                        borderColor: active ? intent.accent : theme.border,
                      },
                    ]}
                  >
                    <View style={styles.permInfo}>
                      <Text style={[styles.permLabel, { color: theme.text }]}>
                        {label}
                      </Text>
                      <Text style={[styles.permDesc, { color: theme.textMuted }]}>
                        {desc}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.permCheck,
                        { borderColor: theme.borderStrong },
                        active && {
                          backgroundColor: intent.accent,
                          borderColor: intent.accent,
                        },
                      ]}
                    >
                      {active && <Text style={styles.permCheckMark}>✓</Text>}
                    </View>
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              onPress={confirmMeetRequest}
              style={[styles.confirmBtn, { backgroundColor: intent.accent }]}
            >
              <Text style={styles.confirmBtnText}>
                Надати доступи і зустрітись
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setMeetModalVisible(false)}
              style={styles.cancelModalBtn}
            >
              <Text style={[styles.cancelModalText, { color: theme.textMuted }]}>
                Скасувати
              </Text>
            </Pressable>
          </View>
        </View>
      )}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  peerName: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '400',
    letterSpacing: 0.3,
  },
  peerMeta: {
    fontSize: 12,
    marginTop: 2,
    opacity: 0.9,
  },
  headerLeft: {
    flex: 1,
    alignItems: 'flex-start',
  },
  relationBadge: {
    marginTop: 6,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  relationText: {
    fontSize: 11,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  meetBtn: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  meetBtnText: {
    fontSize: 12,
    fontWeight: '500',
  },
  endBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  endBtnText: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
  messages: {
    flex: 1,
  },
  messagesContent: {
    padding: 20,
    gap: 12,
  },
  sessionNote: {
    color: COLORS.textDim,
    fontSize: 11,
    letterSpacing: 0.8,
    textAlign: 'center',
    marginBottom: 8,
  },
  bubble: {
    maxWidth: '82%',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 16,
    borderWidth: 1,
  },
  peerBubble: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.bgCard,
    borderColor: COLORS.border,
    borderBottomLeftRadius: 4,
  },
  myBubble: {
    alignSelf: 'flex-end',
    backgroundColor: COLORS.bgElevated,
    borderBottomRightRadius: 4,
  },
  bubbleText: {
    color: COLORS.text,
    fontSize: 14,
    lineHeight: 20,
  },
  bubbleTime: {
    color: COLORS.textDim,
    fontSize: 10,
    marginTop: 5,
    alignSelf: 'flex-end',
  },
  typingBubble: {
    paddingVertical: 8,
  },
  typingText: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontStyle: 'italic',
  },
  icebreakers: {
    maxHeight: 48,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  icebreakersContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
    alignItems: 'center',
  },
  icebreakerChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  icebreakerText: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.bg,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 11,
    color: COLORS.text,
    fontSize: 14,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnText: {
    color: '#0B0D12',
    fontSize: 18,
    fontWeight: '700',
  },
  iconBtn: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 19,
  },
  attachMenu: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 16,
    borderWidth: 1,
  },
  attachItem: {
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
  },
  attachEmoji: {
    fontSize: 20,
  },
  attachLabel: {
    fontSize: 11,
  },
  systemBubble: {
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: COLORS.bgElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginVertical: 4,
  },
  systemText: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(6, 7, 10, 0.82)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    zIndex: 20,
  },
  modalCard: {
    width: '100%',
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: 22,
    padding: 22,
    gap: 12,
  },
  modalTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '400',
    textAlign: 'center',
  },
  modalSubtitle: {
    color: COLORS.textMuted,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  permList: {
    gap: 8,
    marginVertical: 6,
  },
  permRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
    backgroundColor: COLORS.bgElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  permInfo: {
    flex: 1,
    gap: 2,
  },
  permLabel: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '400',
  },
  permDesc: {
    color: COLORS.textMuted,
    fontSize: 11,
  },
  permCheck: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  permCheckMark: {
    color: '#0B0D12',
    fontSize: 12,
    fontWeight: '700',
  },
  confirmBtn: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  confirmBtnText: {
    color: '#0B0D12',
    fontSize: 14,
    fontWeight: '600',
  },
  cancelModalBtn: {
    paddingVertical: 8,
    alignItems: 'center',
  },
  cancelModalText: {
    color: COLORS.textMuted,
    fontSize: 13,
  },
});
