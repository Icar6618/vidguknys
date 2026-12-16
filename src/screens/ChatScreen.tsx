import React, { ComponentRef, useEffect, useRef, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Linking,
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
import { useSettings } from '../SettingsContext';
import { getWalkInfo, MapPreview } from '../components/MapPreview';
import {
  createTypingChannel,
  getOrCreateUserId,
  sendRoomMessage,
  subscribeRoomMessages,
} from '../services/realtime';
import { soundEngine } from '../utils/sound';
import { pulseVibration } from '../utils/vibration';

interface Message {
  id: string;
  sender: 'me' | 'peer' | 'system';
  text: string;
  time: string;
  kind?: 'text' | 'location' | 'voice' | 'photo';
  lat?: number;
  lng?: number;
  peerLat?: number;
  peerLng?: number;
  duration?: number;
}

const FALLBACK_COORDS = { lat: 50.4501, lng: 30.5234 };

const formatRecTime = (ms: number) => {
  const totalTenths = Math.floor(ms / 100);
  const mins = Math.floor(totalTenths / 600);
  const secs = Math.floor((totalTenths % 600) / 10);
  const tenths = totalTenths % 10;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')},${tenths}`;
};

const formatDuration = (sec: number) =>
  `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

const WAVE = [6, 10, 14, 9, 16, 12, 7, 13, 18, 11, 8, 15, 10, 6, 12, 9, 14, 7, 11, 8];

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
  roomId?: string;
  onEndChat: () => void;
  onPeerEnded: () => void;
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
  roomId,
  onEndChat,
  onPeerEnded,
}) => {
  const { theme } = useTheme();
  const { settings } = useSettings();
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const notifyIncoming = () => {
    const s = settingsRef.current;
    const isBg = typeof document !== 'undefined' && document.hidden;
    if (s.notifyOnlyBackground && !isBg) return;
    if (s.newMsgVibrate) pulseVibration(35);
    if (s.newMsgSound) soundEngine.playMessageSound();
  };

  useEffect(() => {
    if (settingsRef.current.chatOpenVibrate) pulseVibration(45);
    if (settingsRef.current.chatOpenSound) soundEngine.playChatOpenSound();
    return () => {
      if (settingsRef.current.chatOpenVibrate) pulseVibration(35);
      if (settingsRef.current.chatOpenSound) soundEngine.playChatCloseSound();
    };
  }, []);
  const [messages, setMessages] = useState<Message[]>(() =>
    roomId
      ? []
      : [
          {
            id: 'init',
            sender: 'peer',
            text: companion.openingMessage,
            time: getTime(),
          },
        ]
  );
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [meetModalVisible, setMeetModalVisible] = useState(false);
  const [myMeetConfirmed, setMyMeetConfirmed] = useState(false);
  const [peerMeetConfirmed, setPeerMeetConfirmed] = useState(false);
  const [incomingMeetInvite, setIncomingMeetInvite] = useState(false);
  const myMeetRef = useRef(false);
  myMeetRef.current = myMeetConfirmed;
  const meetRequested = myMeetConfirmed && peerMeetConfirmed;
  const meetWaiting = myMeetConfirmed && !peerMeetConfirmed;
  const [attachMenuOpen, setAttachMenuOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [locCoords, setLocCoords] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [mySentLoc, setMySentLoc] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [peerSentLoc, setPeerSentLoc] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [routeModalOpen, setRouteModalOpen] = useState(false);
  const [safetyModalOpen, setSafetyModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState<string | null>(null);
  const [closedByPeer, setClosedByPeer] = useState<'blocked' | 'ended' | null>(
    null
  );
  const [confirmEndOpen, setConfirmEndOpen] = useState(false);
  const [previewPhotoUri, setPreviewPhotoUri] = useState<string | null>(null);
  const [needLocationWarning, setNeedLocationWarning] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recElapsed, setRecElapsed] = useState(0);
  const [cancelArmed, setCancelArmed] = useState(false);
  const recStartRef = useRef(0);
  const recTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const touchStartRef = useRef({ x: 0, y: 0 });
  const cancelArmedRef = useRef(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const [playingMsgId, setPlayingMsgId] = useState<string | null>(null);
  const [permissions, setPermissions] = useState<PermissionsState>({
    photo: true,
    video: true,
    audio: true,
    voice: true,
    gps: true,
  });
  const replyIndexRef = useRef(0);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const typingSenderRef = useRef<(() => void) | null>(null);
  const lastTypingSentRef = useRef(0);
  const peerTypingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [messages, isTyping]);

  useEffect(() => {
    if (!roomId) return;
    const myId = getOrCreateUserId();

    const typing = createTypingChannel(roomId, () => {
      setIsTyping(true);
      if (peerTypingTimerRef.current) clearTimeout(peerTypingTimerRef.current);
      peerTypingTimerRef.current = setTimeout(() => setIsTyping(false), 2500);
    });
    typingSenderRef.current = typing.sendTyping;

    const unsubMsgs = subscribeRoomMessages(roomId, (incoming) => {
      if (incoming.sender_id === myId) return;
      if (peerTypingTimerRef.current) clearTimeout(peerTypingTimerRef.current);
      setIsTyping(false);
      if (incoming.text === '__CHAT_BLOCKED__') {
        setClosedByPeer('blocked');
        notifyIncoming();
        return;
      }
      if (incoming.text === '__CHAT_ENDED__') {
        setClosedByPeer('ended');
        notifyIncoming();
        return;
      }
      if (incoming.text === '__MEET_INVITE__' || incoming.text === '__MEET_OK__') {
        if (myMeetRef.current) {
          setPeerMeetConfirmed(true);
          setIncomingMeetInvite(false);
          sendRoomMessage(roomId, {
            kind: 'text',
            text: '__MEET_ACCEPT__',
          }).catch(() => {});
        } else {
          setIncomingMeetInvite(true);
        }
        notifyIncoming();
        return;
      }
      if (incoming.text === '__MEET_ACCEPT__') {
        setPeerMeetConfirmed(true);
        setIncomingMeetInvite(false);
        setMessages((prev) => [
          ...prev,
          {
            id: `sys-acc-${Date.now()}`,
            sender: 'system',
            text: '✦ Співрозмовник погодився(лась) на зустріч! Тепер доступні фото, голосові та карта.',
            time: getTime(),
          },
        ]);
        notifyIncoming();
        return;
      }
      if (incoming.text === '__MEET_DECLINE__') {
        setMyMeetConfirmed(false);
        setPeerMeetConfirmed(false);
        setMessages((prev) => [
          ...prev,
          {
            id: `sys-dec-${Date.now()}`,
            sender: 'system',
            text: 'Співрозмовник відмовився(лась) від зустрічі.',
            time: getTime(),
          },
        ]);
        notifyIncoming();
        return;
      }
      if (
        incoming.kind === 'location' &&
        incoming.lat !== undefined &&
        incoming.lng !== undefined
      ) {
        setPeerSentLoc({ lat: incoming.lat, lng: incoming.lng });
      }
      setMessages((prev) => [
        ...prev,
        {
          id: incoming.id,
          sender: 'peer',
          text: incoming.text,
          time: getTime(),
          kind: incoming.kind,
          lat: incoming.lat,
          lng: incoming.lng,
          duration: incoming.duration,
        },
      ]);
      notifyIncoming();
    });

    return () => {
      unsubMsgs();
      typing.unsubscribe();
      typingSenderRef.current = null;
      if (peerTypingTimerRef.current) clearTimeout(peerTypingTimerRef.current);
    };
  }, [roomId]);

  const sendMessage = (textToSend?: string, extra?: Partial<Message>) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed) return;

    const myMsg: Message = {
      id: `me-${Date.now()}`,
      sender: 'me',
      text: trimmed,
      time: getTime(),
      ...extra,
    };

    setMessages((prev) => [...prev, myMsg]);
    if (!textToSend) setInput('');

    if (roomId) {
      sendRoomMessage(roomId, {
        kind: extra?.kind ?? 'text',
        text: trimmed,
        lat: extra?.lat,
        lng: extra?.lng,
        duration: extra?.duration,
      }).catch(() => {});
      return;
    }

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
      notifyIncoming();
    }, delay);
  };

  const openInGoogleMaps = () => {
    if (!mySentLoc || !peerSentLoc) return;
    const url = `https://www.google.com/maps/dir/?api=1&origin=${mySentLoc.lat},${mySentLoc.lng}&destination=${peerSentLoc.lat},${peerSentLoc.lng}&travelmode=walking`;
    Linking.openURL(url).catch(() => {});
  };

  const handleEndChatByMe = () => {
    if (roomId) {
      sendRoomMessage(roomId, {
        kind: 'text',
        text: '__CHAT_ENDED__',
      }).catch(() => {});
    }
    onEndChat();
  };

  const handleReportOrBlock = (action: 'report' | 'block') => {
    if (roomId) {
      sendRoomMessage(roomId, {
        kind: 'text',
        text: '__CHAT_BLOCKED__',
      }).catch(() => {});
    }
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const key = 'vidguknys_blocked';
        const prev = JSON.parse(window.localStorage.getItem(key) || '[]');
        if (!prev.includes(companion.id)) {
          prev.push(companion.id);
          window.localStorage.setItem(key, JSON.stringify(prev));
        }
      } catch {
        // ignore storage errors
      }
    }
    setSafetyModalOpen(false);
    setReportReason(null);
    onPeerEnded();
  };

  const togglePermission = (key: keyof PermissionsState) => {
    setPermissions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const confirmMeetRequest = () => {
    setMeetModalVisible(false);
    setMyMeetConfirmed(true);

    if (roomId) {
      if (incomingMeetInvite) {
        setIncomingMeetInvite(false);
        setPeerMeetConfirmed(true);
        sendRoomMessage(roomId, {
          kind: 'text',
          text: '__MEET_ACCEPT__',
        }).catch(() => {});
      } else {
        sendRoomMessage(roomId, {
          kind: 'text',
          text: '__MEET_INVITE__',
        }).catch(() => {});
      }
      return;
    }

    // Demo mode: simulate mutual confirmation from companion after 1.8s
    if (!peerMeetConfirmed) {
      setTimeout(() => {
        setPeerMeetConfirmed(true);
      }, 1800);
    }
  };

  const handleDeclineMeetInvite = () => {
    setIncomingMeetInvite(false);
    if (roomId) {
      sendRoomMessage(roomId, {
        kind: 'text',
        text: '__MEET_DECLINE__',
      }).catch(() => {});
    }
  };

  const handleSendPhoto = () => {
    setAttachMenuOpen(false);
    if (typeof document === 'undefined') {
      sendMessage('Фото', { kind: 'photo' });
      return;
    }

    const inputEl = document.createElement('input');
    inputEl.type = 'file';
    inputEl.accept = 'image/*';
    inputEl.onchange = () => {
      const file = inputEl.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new window.Image();
        img.onload = () => {
          const maxDim = 720;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
            sendMessage(dataUrl, { kind: 'photo' });
          }
        };
        if (typeof reader.result === 'string') {
          img.src = reader.result;
        }
      };
      reader.readAsDataURL(file);
    };
    inputEl.click();
  };

  const openLocationPicker = () => {
    setAttachMenuOpen(false);
    setLocCoords(null);
    setLocationModalOpen(true);
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          setLocCoords({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          }),
        () => setLocCoords(FALLBACK_COORDS),
        { enableHighAccuracy: true, timeout: 8000 }
      );
    } else {
      setLocCoords(FALLBACK_COORDS);
    }
  };

  const sendLocation = () => {
    if (!locCoords) return;
    setLocationModalOpen(false);
    const sent = { lat: locCoords.lat, lng: locCoords.lng };
    setMySentLoc(sent);

    const myMsg: Message = {
      id: `me-loc-${Date.now()}`,
      sender: 'me',
      text: 'Місцезнаходження',
      time: getTime(),
      kind: 'location',
      lat: sent.lat,
      lng: sent.lng,
      peerLat: peerSentLoc?.lat,
      peerLng: peerSentLoc?.lng,
    };
    setMessages((prev) => [...prev, myMsg]);

    if (roomId) {
      sendRoomMessage(roomId, {
        kind: 'location',
        text: 'Місцезнаходження',
        lat: sent.lat,
        lng: sent.lng,
      }).catch(() => {});
      return;
    }

    // Simulate companion also sharing their coordinates nearby (~450–750m away)
    if (!peerSentLoc) {
      setIsTyping(true);
      setTimeout(() => {
        const peerLoc = {
          lat: sent.lat + 0.0042,
          lng: sent.lng + 0.0051,
        };
        setPeerSentLoc(peerLoc);
        setIsTyping(false);
        setMessages((prev) => [
          ...prev,
          {
            id: `peer-loc-${Date.now()}`,
            sender: 'peer',
            text: 'Місцезнаходження',
            time: getTime(),
            kind: 'location',
            lat: sent.lat,
            lng: sent.lng,
            peerLat: peerLoc.lat,
            peerLng: peerLoc.lng,
          },
        ]);
      }, 1500);
    }
  };

  const stopRecTimer = () => {
    if (recTimerRef.current) {
      clearInterval(recTimerRef.current);
      recTimerRef.current = null;
    }
  };

  useEffect(() => stopRecTimer, []);

  const startRecording = (x: number, y: number) => {
    touchStartRef.current = { x, y };
    cancelArmedRef.current = false;
    setCancelArmed(false);
    recStartRef.current = Date.now();
    setRecElapsed(0);
    setIsRecording(true);
    stopRecTimer();
    recTimerRef.current = setInterval(() => {
      setRecElapsed(Date.now() - recStartRef.current);
    }, 100);

    audioChunksRef.current = [];
    if (
      typeof navigator !== 'undefined' &&
      navigator.mediaDevices &&
      typeof MediaRecorder !== 'undefined'
    ) {
      navigator.mediaDevices
        .getUserMedia({ audio: true })
        .then((stream) => {
          mediaStreamRef.current = stream;
          const recorder = new MediaRecorder(stream);
          recorder.ondataavailable = (ev) => {
            if (ev.data && ev.data.size > 0) {
              audioChunksRef.current.push(ev.data);
            }
          };
          recorder.start();
          mediaRecorderRef.current = recorder;
        })
        .catch(() => {
          mediaRecorderRef.current = null;
        });
    }
  };

  const moveRecording = (x: number, y: number) => {
    const dist = Math.hypot(
      x - touchStartRef.current.x,
      y - touchStartRef.current.y
    );
    const armed = dist > 80;
    if (armed !== cancelArmedRef.current) {
      cancelArmedRef.current = armed;
      setCancelArmed(armed);
    }
  };

  const finishRecording = () => {
    stopRecTimer();
    const elapsed = Date.now() - recStartRef.current;
    const wasCancelled = cancelArmedRef.current || elapsed < 500;
    const durationSec = Math.max(1, Math.round(elapsed / 1000));
    setIsRecording(false);
    setCancelArmed(false);

    const recorder = mediaRecorderRef.current;
    const stream = mediaStreamRef.current;
    mediaRecorderRef.current = null;
    mediaStreamRef.current = null;

    if (recorder && recorder.state !== 'inactive') {
      recorder.onstop = () => {
        stream?.getTracks().forEach((t) => t.stop());
        if (wasCancelled) return;
        const blob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl =
            typeof reader.result === 'string'
              ? reader.result
              : 'Голосове повідомлення';
          sendMessage(dataUrl, {
            kind: 'voice',
            duration: durationSec,
          });
        };
        reader.readAsDataURL(blob);
      };
      recorder.stop();
      return;
    }

    stream?.getTracks().forEach((t) => t.stop());
    if (wasCancelled) return;
    sendMessage('Голосове повідомлення', {
      kind: 'voice',
      duration: durationSec,
    });
  };

  const togglePlayVoice = (msg: Message) => {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return;

    if (playingMsgId === msg.id) {
      audioPlayerRef.current?.pause();
      audioPlayerRef.current = null;
      setPlayingMsgId(null);
      return;
    }

    if (!msg.text.startsWith('data:audio')) return;

    audioPlayerRef.current?.pause();
    const audio = new Audio(msg.text);
    audioPlayerRef.current = audio;
    setPlayingMsgId(msg.id);
    audio.onended = () => {
      setPlayingMsgId(null);
      audioPlayerRef.current = null;
    };
    audio.play().catch(() => {
      setPlayingMsgId(null);
    });
  };

  const renderBubbleContent = (msg: Message) => {
    if (msg.kind === 'location' && msg.lat !== undefined && msg.lng !== undefined) {
      const hasBoth = Boolean(mySentLoc && peerSentLoc);
      const mapLat = hasBoth ? mySentLoc!.lat : msg.lat;
      const mapLng = hasBoth ? mySentLoc!.lng : msg.lng;
      const mapPeerLat = hasBoth ? peerSentLoc!.lat : msg.peerLat;
      const mapPeerLng = hasBoth ? peerSentLoc!.lng : msg.peerLng;
      const showRoute = mapPeerLat !== undefined && mapPeerLng !== undefined;
      const walk = showRoute
        ? getWalkInfo(mapLat, mapLng, mapPeerLat!, mapPeerLng!)
        : null;
      return (
        <Pressable
          onPress={() => {
            if (hasBoth) {
              setRouteModalOpen(true);
            } else if (msg.sender === 'peer' && !mySentLoc) {
              setNeedLocationWarning(true);
            }
          }}
          style={styles.locBubble}
        >
          <MapPreview
            lat={mapLat}
            lng={mapLng}
            peerLat={mapPeerLat}
            peerLng={mapPeerLng}
            height={165}
            dim={!theme.isLight}
          />
          {walk ? (
            <View
              style={[
                styles.walkStrip,
                { backgroundColor: theme.bgElevated, borderTopColor: theme.border },
              ]}
            >
              <Text style={[styles.walkStripText, { color: theme.text }]}>
                🚶 ~{walk.walkMinutes} хв пішки · {walk.distanceLabel}
              </Text>
              <Text style={[styles.walkStripHint, { color: theme.textMuted }]}>
                відкрити
              </Text>
            </View>
          ) : (
            msg.sender === 'peer' &&
            !mySentLoc && (
              <View
                style={[
                  styles.walkStrip,
                  {
                    backgroundColor: theme.bgElevated,
                    borderTopColor: theme.border,
                  },
                ]}
              >
                <Text style={[styles.walkStripHint, { color: intent.accent }]}>
                  Натисни, щоб відкрити маршрут
                </Text>
              </View>
            )
          )}
          <View style={styles.locTimeChip}>
            <Text style={styles.locTimeText}>{msg.time}</Text>
          </View>
        </Pressable>
      );
    }
    if (msg.kind === 'voice') {
      const isPlaying = playingMsgId === msg.id;
      const hasAudio = msg.text.startsWith('data:audio');
      return (
        <>
          <Pressable
            onPress={() => togglePlayVoice(msg)}
            style={styles.voiceRow}
          >
            <View
              style={[
                styles.voicePlay,
                {
                  backgroundColor: hasAudio ? intent.accent : theme.borderStrong,
                },
              ]}
            >
              <Text style={styles.voicePlayIcon}>
                {isPlaying ? '❚❚' : '▶'}
              </Text>
            </View>
            <View style={styles.waveRow}>
              {WAVE.map((h, i) => (
                <View
                  key={i}
                  style={[
                    styles.waveBar,
                    {
                      height: h,
                      backgroundColor: isPlaying
                        ? intent.accent
                        : theme.textMuted,
                    },
                  ]}
                />
              ))}
            </View>
          </Pressable>
          <Text style={[styles.bubbleTime, { color: theme.textDim }]}>
            {formatDuration(msg.duration ?? 1)} · {msg.time}
          </Text>
        </>
      );
    }
    if (msg.kind === 'photo') {
      const hasImg = msg.text.startsWith('data:image');
      return (
        <>
          {hasImg ? (
            <Pressable onPress={() => setPreviewPhotoUri(msg.text)}>
              <Image
                source={{ uri: msg.text }}
                style={styles.photoImage}
                resizeMode="cover"
              />
            </Pressable>
          ) : (
            <View style={[styles.photoBox, { backgroundColor: theme.bgCard }]}>
              <Text style={[styles.photoIcon, { color: theme.textMuted }]}>
                ▨
              </Text>
              <Text style={[styles.photoLabel, { color: theme.textMuted }]}>
                Фото
              </Text>
            </View>
          )}
          <Text style={[styles.bubbleTime, { color: theme.textDim }]}>
            {msg.time}
          </Text>
        </>
      );
    }
    return (
      <>
        <Text style={[styles.bubbleText, { color: theme.text }]}>{msg.text}</Text>
        <Text style={[styles.bubbleTime, { color: theme.textDim }]}>{msg.time}</Text>
      </>
    );
  };

  const showMic =
    meetRequested && permissions.voice && (isRecording || !input.trim());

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
              {meetRequested
                ? 'Зустріч ✓'
                : meetWaiting
                ? 'Очікуємо…'
                : peerMeetConfirmed
                ? 'Зустрітись •'
                : 'Зустрітись'}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setConfirmEndOpen(true)}
            style={[styles.endBtn, { borderColor: theme.border }]}
            hitSlop={8}
          >
            <Text style={[styles.endBtnText, { color: theme.textMuted }]}>
              Завершити
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setSafetyModalOpen(true)}
            style={[styles.moreBtn, { borderColor: theme.border }]}
            hitSlop={8}
            accessibilityLabel="Поскаржитись або заблокувати"
          >
            <Text style={[styles.moreBtnText, { color: theme.textMuted }]}>
              ⋯
            </Text>
          </Pressable>
        </View>
      </View>

      {companion.inRelationship && (
        <View
          style={[
            styles.relationBanner,
            { backgroundColor: theme.bgCard, borderBottomColor: theme.border },
          ]}
        >
          <Text style={[styles.relationText, { color: theme.textMuted }]}>
            ♡  У вашого співрозмовника вже є стосунки
          </Text>
        </View>
      )}

      {incomingMeetInvite && !meetRequested && (
        <View
          style={[
            styles.inviteBanner,
            { backgroundColor: theme.bgCard, borderBottomColor: theme.borderStrong },
          ]}
        >
          <Text style={[styles.inviteTitle, { color: theme.text }]}>
            Співрозмовник хоче зустрітись
          </Text>
          <View style={styles.inviteActions}>
            <Pressable
              onPress={() => setMeetModalVisible(true)}
              style={[styles.inviteAcceptBtn, { backgroundColor: intent.accent }]}
            >
              <Text style={styles.inviteAcceptText}>
                Так, я теж хочу зустрітись
              </Text>
            </Pressable>
            <Pressable
              onPress={handleDeclineMeetInvite}
              style={[styles.inviteDeclineBtn, { borderColor: theme.borderStrong }]}
            >
              <Text style={[styles.inviteDeclineText, { color: theme.textMuted }]}>
                Ні, не хочу зустрічатись
              </Text>
            </Pressable>
          </View>
        </View>
      )}

      <ScrollView
        ref={scrollRef}
        style={styles.messages}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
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
                msg.kind === 'location' && styles.bubbleMedia,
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
              {renderBubbleContent(msg)}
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
        <>
          <Pressable
            style={styles.menuBackdrop}
            onPress={() => setAttachMenuOpen(false)}
          />
          <View
            style={[
              styles.attachMenu,
              theme.glassModal,
              { borderColor: theme.borderStrong },
            ]}
          >
            {(permissions.photo || permissions.video) && (
              <Pressable
                onPress={handleSendPhoto}
                style={({ pressed }) => [
                  styles.attachItem,
                  pressed && { backgroundColor: theme.activeOptionBg },
                ]}
              >
                <Text style={[styles.attachIcon, { color: theme.textMuted }]}>▨</Text>
                <Text style={[styles.attachLabel, { color: theme.text }]}>
                  Фото або відео
                </Text>
              </Pressable>
            )}
            {permissions.gps && (
              <Pressable
                onPress={openLocationPicker}
                style={({ pressed }) => [
                  styles.attachItem,
                  pressed && { backgroundColor: theme.activeOptionBg },
                ]}
              >
                <Text style={[styles.attachIcon, { color: theme.textMuted }]}>⌖</Text>
                <Text style={[styles.attachLabel, { color: theme.text }]}>
                  Місцезнаходження
                </Text>
              </Pressable>
            )}
          </View>
        </>
      )}

      <View
        style={[
          styles.inputBar,
          { borderTopColor: theme.border, backgroundColor: theme.bg },
        ]}
      >
        {isRecording ? (
          <View style={styles.recordBar}>
            <View style={styles.recDot} />
            <Text style={[styles.recTime, { color: theme.text }]}>
              {formatRecTime(recElapsed)}
            </Text>
            <Text
              numberOfLines={1}
              style={[
                styles.recHint,
                { color: cancelArmed ? '#E5534B' : theme.textMuted },
              ]}
            >
              {cancelArmed
                ? 'Відпустіть, щоб скасувати'
                : 'Відпустіть поза цим полем, щоб скасувати'}
            </Text>
          </View>
        ) : (
          <>
            {meetRequested && (
              <Pressable
                onPress={() => setAttachMenuOpen((v) => !v)}
                style={styles.iconBtn}
                hitSlop={8}
                accessibilityLabel="Прикріпити"
              >
                <Text
                  style={[
                    styles.clipIcon,
                    { color: attachMenuOpen ? intent.accent : theme.textMuted },
                  ]}
                >
                  ⊕
                </Text>
              </Pressable>
            )}

            <TextInput
              value={input}
              onChangeText={(text) => {
                setInput(text);
                if (roomId && text.trim()) {
                  const now = Date.now();
                  if (now - lastTypingSentRef.current > 1200) {
                    lastTypingSentRef.current = now;
                    typingSenderRef.current?.();
                  }
                }
              }}
              placeholder="Повідомлення…"
              placeholderTextColor={theme.textDim}
              style={[
                styles.input,
                {
                  backgroundColor: theme.bgCard,
                  borderColor: theme.border,
                  color: theme.text,
                },
              ]}
              onSubmitEditing={() => {
                if (settings.sendOnEnter) sendMessage();
              }}
              returnKeyType={settings.sendOnEnter ? 'send' : 'default'}
            />
          </>
        )}

        {showMic ? (
          <View
            onStartShouldSetResponder={() => true}
            onMoveShouldSetResponder={() => true}
            onResponderTerminationRequest={() => false}
            onResponderGrant={(e) =>
              startRecording(e.nativeEvent.pageX, e.nativeEvent.pageY)
            }
            onResponderMove={(e) =>
              moveRecording(e.nativeEvent.pageX, e.nativeEvent.pageY)
            }
            onResponderRelease={finishRecording}
            onResponderTerminate={finishRecording}
            style={[
              styles.micBtn,
              isRecording
                ? { backgroundColor: cancelArmed ? '#E5534B' : intent.accent }
                : { backgroundColor: 'transparent' },
              isRecording && styles.micBtnActive,
            ]}
            accessibilityLabel="Утримуйте, щоб записати голосове"
          >
            <Text
              style={[
                styles.micIcon,
                { color: isRecording ? '#0B0D12' : theme.textMuted },
              ]}
            >
              🎙
            </Text>
          </View>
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

      {locationModalOpen && (
        <View style={styles.locOverlay}>
          <Pressable
            style={styles.locBackdrop}
            onPress={() => setLocationModalOpen(false)}
          />
          <View
            style={[
              styles.locCard,
              { backgroundColor: theme.bgElevated, borderColor: theme.border },
            ]}
          >
            <View style={styles.locHeader}>
              <Text style={[styles.locTitle, { color: theme.text }]}>
                Місцезнаходження
              </Text>
              <Pressable onPress={() => setLocationModalOpen(false)} hitSlop={10}>
                <Text style={[styles.locClose, { color: theme.textMuted }]}>✕</Text>
              </Pressable>
            </View>

            {locCoords ? (
              <MapPreview
                lat={locCoords.lat}
                lng={locCoords.lng}
                height={230}
                dim={!theme.isLight}
              />
            ) : (
              <View style={[styles.locLoading, { backgroundColor: theme.bgCard }]}>
                <Text style={[styles.locLoadingText, { color: theme.textMuted }]}>
                  Визначаємо ваше місцезнаходження…
                </Text>
              </View>
            )}

            <Pressable
              disabled={!locCoords}
              onPress={sendLocation}
              style={({ pressed }) => [
                styles.locSendRow,
                pressed && { backgroundColor: theme.activeOptionBg },
                !locCoords && { opacity: 0.5 },
              ]}
            >
              <View style={[styles.locSendIcon, { backgroundColor: intent.accent }]}>
                <Text style={styles.locSendIconText}>⌖</Text>
              </View>
              <View style={styles.locSendInfo}>
                <Text style={[styles.locSendTitle, { color: theme.text }]}>
                  Надіслати цю точку
                </Text>
                <Text style={[styles.locSendSub, { color: theme.textMuted }]}>
                  {locCoords
                    ? `${locCoords.lat.toFixed(5)}, ${locCoords.lng.toFixed(5)}`
                    : '…'}
                </Text>
              </View>
            </Pressable>
          </View>
        </View>
      )}

      {routeModalOpen && mySentLoc && peerSentLoc && (
        <View style={styles.locOverlay}>
          <Pressable
            style={styles.locBackdrop}
            onPress={() => setRouteModalOpen(false)}
          />
          <View
            style={[
              styles.locCard,
              { backgroundColor: theme.bgElevated, borderColor: theme.border },
            ]}
          >
            <View style={styles.locHeader}>
              <Text style={[styles.locTitle, { color: theme.text }]}>
                Відстань до співрозмовника
              </Text>
              <Pressable onPress={() => setRouteModalOpen(false)} hitSlop={10}>
                <Text style={[styles.locClose, { color: theme.textMuted }]}>✕</Text>
              </Pressable>
            </View>

            <MapPreview
              lat={mySentLoc.lat}
              lng={mySentLoc.lng}
              peerLat={peerSentLoc.lat}
              peerLng={peerSentLoc.lng}
              height={300}
              dim={!theme.isLight}
            />

            {(() => {
              const info = getWalkInfo(
                mySentLoc.lat,
                mySentLoc.lng,
                peerSentLoc.lat,
                peerSentLoc.lng
              );
              return (
                <View style={styles.locSendRow}>
                  <View
                    style={[styles.locSendIcon, { backgroundColor: '#38D4FF' }]}
                  >
                    <Text style={styles.locSendIconText}>🚶</Text>
                  </View>
                  <View style={styles.locSendInfo}>
                    <Text style={[styles.locSendTitle, { color: theme.text }]}>
                      Іти приблизно {info.walkMinutes} хв ({info.distanceLabel})
                    </Text>
                    <Text style={[styles.locSendSub, { color: theme.textMuted }]}>
                      Синя точка — ви · Шпилька — співрозмовник
                    </Text>
                  </View>
                </View>
              );
            })()}

            <View style={styles.mapsBtnWrap}>
              <Pressable
                onPress={openInGoogleMaps}
                style={({ pressed }) => [
                  styles.mapsBtn,
                  { backgroundColor: theme.primaryBtnBg },
                  pressed && { opacity: 0.85 },
                ]}
              >
                <Text
                  style={[styles.mapsBtnText, { color: theme.primaryBtnText }]}
                >
                  Відкрити в Google Maps ↗
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}

      {previewPhotoUri && (
        <View style={styles.photoLightbox}>
          <Pressable
            onPress={() => setPreviewPhotoUri(null)}
            style={styles.lightboxClose}
            hitSlop={12}
          >
            <Text style={styles.lightboxCloseText}>✕</Text>
          </Pressable>
          <Image
            source={{ uri: previewPhotoUri }}
            style={styles.lightboxImg}
            resizeMode="contain"
          />
        </View>
      )}

      {needLocationWarning && (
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
              Надішли своє місцезнаходження
            </Text>
            <Text style={[styles.modalSubtitle, { color: theme.textMuted }]}>
              Щоб відкрити карту та побачити маршрут до співрозмовника, спочатку
              поділись своїм місцезнаходженням.
            </Text>
            <Pressable
              onPress={() => {
                setNeedLocationWarning(false);
                openLocationPicker();
              }}
              style={[styles.confirmBtn, { backgroundColor: intent.accent }]}
            >
              <Text style={styles.confirmBtnText}>
                Надіслати своє місцезнаходження
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setNeedLocationWarning(false)}
              style={styles.cancelModalBtn}
            >
              <Text style={[styles.cancelModalText, { color: theme.textMuted }]}>
                Скасувати
              </Text>
            </Pressable>
          </View>
        </View>
      )}

      {confirmEndOpen && (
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
              Завершити розмову?
            </Text>
            <Text style={[styles.modalSubtitle, { color: theme.textMuted }]}>
              Історія анонімного чату зникне безповоротно.
            </Text>
            <Pressable
              onPress={() => {
                setConfirmEndOpen(false);
                handleEndChatByMe();
              }}
              style={[styles.confirmBtn, { backgroundColor: '#E5534B' }]}
            >
              <Text style={[styles.confirmBtnText, { color: '#FFFFFF' }]}>
                Так, завершити
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setConfirmEndOpen(false)}
              style={styles.cancelModalBtn}
            >
              <Text style={[styles.cancelModalText, { color: theme.textMuted }]}>
                Залишитись у чаті
              </Text>
            </Pressable>
          </View>
        </View>
      )}

      {closedByPeer && (
        <View style={[styles.modalOverlay, { backgroundColor: theme.bg }]}>
          <View
            style={[
              styles.modalCard,
              {
                backgroundColor: theme.bgCard,
                borderColor:
                  closedByPeer === 'blocked' ? '#E5534B' : theme.borderStrong,
              },
            ]}
          >
            <Text
              style={[
                styles.modalTitle,
                {
                  color: closedByPeer === 'blocked' ? '#E5534B' : theme.text,
                },
              ]}
            >
              {closedByPeer === 'blocked'
                ? 'Вас заблоковано'
                : 'Чат завершено'}
            </Text>
            <Text style={[styles.modalSubtitle, { color: theme.textMuted }]}>
              {closedByPeer === 'blocked'
                ? 'Співрозмовник заблокував вас і завершив розмову.'
                : 'Співрозмовник завершив цю розмову.'}
            </Text>
            <Pressable
              onPress={onPeerEnded}
              style={[
                styles.confirmBtn,
                { backgroundColor: theme.primaryBtnBg },
              ]}
            >
              <Text
                style={[styles.confirmBtnText, { color: theme.primaryBtnText }]}
              >
                На головну
              </Text>
            </Pressable>
          </View>
        </View>
      )}

      {safetyModalOpen && (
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
              Безпека
            </Text>
            <Text style={[styles.modalSubtitle, { color: theme.textMuted }]}>
              Оберіть причину скарги або заблокуйте співрозмовника — розмова
              одразу завершиться.
            </Text>

            <View style={styles.permList}>
              {[
                'Спам або реклама',
                'Образи чи агресія',
                'Неприйнятний контент',
                'Підозра на фейк',
              ].map((reason) => {
                const selected = reportReason === reason;
                return (
                  <Pressable
                    key={reason}
                    onPress={() => setReportReason(reason)}
                    style={[
                      styles.permRow,
                      {
                        backgroundColor: theme.bgElevated,
                        borderColor: selected ? '#E5534B' : theme.border,
                      },
                    ]}
                  >
                    <Text style={[styles.permLabel, { color: theme.text }]}>
                      {reason}
                    </Text>
                    <View
                      style={[
                        styles.permCheck,
                        { borderColor: theme.borderStrong },
                        selected && {
                          backgroundColor: '#E5534B',
                          borderColor: '#E5534B',
                        },
                      ]}
                    >
                      {selected && <Text style={styles.permCheckMark}>✓</Text>}
                    </View>
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              disabled={!reportReason}
              onPress={() => handleReportOrBlock('report')}
              style={[
                styles.confirmBtn,
                { backgroundColor: '#E5534B' },
                !reportReason && { opacity: 0.4 },
              ]}
            >
              <Text style={[styles.confirmBtnText, { color: '#FFFFFF' }]}>
                Поскаржитись і завершити
              </Text>
            </Pressable>

            <Pressable
              onPress={() => handleReportOrBlock('block')}
              style={[styles.blockBtn, { borderColor: '#E5534B' }]}
            >
              <Text style={styles.blockBtnText}>Заблокувати співрозмовника</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setSafetyModalOpen(false);
                setReportReason(null);
              }}
              style={styles.cancelModalBtn}
            >
              <Text style={[styles.cancelModalText, { color: theme.textMuted }]}>
                Скасувати
              </Text>
            </Pressable>
          </View>
        </View>
      )}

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
  },
  relationBanner: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    alignItems: 'center',
  },
  relationText: {
    fontSize: 12,
    letterSpacing: 0.4,
    textAlign: 'center',
  },
  inviteBanner: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    gap: 10,
  },
  inviteTitle: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  inviteActions: {
    gap: 8,
  },
  inviteAcceptBtn: {
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: 'center',
  },
  inviteAcceptText: {
    color: '#0B0D12',
    fontSize: 13,
    fontWeight: '600',
  },
  inviteDeclineBtn: {
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  inviteDeclineText: {
    fontSize: 13,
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
  moreBtn: {
    width: 30,
    height: 28,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreBtnText: {
    fontSize: 15,
    lineHeight: 16,
  },
  mapsBtnWrap: {
    paddingHorizontal: 18,
    paddingBottom: 16,
  },
  mapsBtn: {
    width: '100%',
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  mapsBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  blockBtn: {
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
  },
  blockBtnText: {
    color: '#E5534B',
    fontSize: 13,
    fontWeight: '500',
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
  clipIcon: {
    fontSize: 24,
    lineHeight: 26,
  },
  menuBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 15,
  },
  attachMenu: {
    position: 'absolute',
    left: 14,
    bottom: 72,
    minWidth: 220,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    zIndex: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 18,
    elevation: 12,
  },
  attachItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  attachIcon: {
    fontSize: 20,
    width: 24,
    textAlign: 'center',
  },
  attachLabel: {
    fontSize: 15,
  },
  recordBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 8,
    height: 42,
  },
  recDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#E5534B',
  },
  recTime: {
    fontSize: 14,
    fontVariant: ['tabular-nums'],
    minWidth: 58,
  },
  recHint: {
    flex: 1,
    fontSize: 12,
    textAlign: 'center',
  },
  micBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    userSelect: 'none',
  },
  micBtnActive: {
    transform: [{ scale: 1.25 }],
  },
  micIcon: {
    fontSize: 19,
  },
  bubbleMedia: {
    padding: 0,
    paddingHorizontal: 0,
    paddingVertical: 0,
    overflow: 'hidden',
    width: 240,
  },
  locBubble: {
    width: '100%',
  },
  walkStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderTopWidth: 1,
  },
  walkStripText: {
    fontSize: 12,
    fontWeight: '500',
  },
  walkStripHint: {
    fontSize: 11,
  },
  locTimeChip: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(11, 13, 18, 0.7)',
  },
  locTimeText: {
    color: '#E8E6E1',
    fontSize: 11,
  },
  voiceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  voicePlay: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voicePlayIcon: {
    color: '#0B0D12',
    fontSize: 13,
    marginLeft: 2,
  },
  waveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    height: 20,
  },
  waveBar: {
    width: 3,
    borderRadius: 2,
  },
  photoBox: {
    width: 200,
    height: 130,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  photoImage: {
    width: 210,
    height: 210,
    borderRadius: 10,
  },
  photoLightbox: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(6, 7, 10, 0.96)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 40,
    padding: 16,
  },
  lightboxClose: {
    position: 'absolute',
    top: 24,
    right: 20,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 41,
  },
  lightboxCloseText: {
    color: '#FFFFFF',
    fontSize: 18,
  },
  lightboxImg: {
    width: '100%',
    height: '80%',
  },
  photoIcon: {
    fontSize: 30,
  },
  photoLabel: {
    fontSize: 12,
  },
  locOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    justifyContent: 'center',
    padding: 16,
    zIndex: 25,
  },
  locBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  locCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  locHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  locTitle: {
    fontSize: 18,
    fontWeight: '500',
  },
  locClose: {
    fontSize: 18,
  },
  locLoading: {
    height: 230,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locLoadingText: {
    fontSize: 13,
  },
  locSendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  locSendIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locSendIconText: {
    color: '#0B0D12',
    fontSize: 20,
  },
  locSendInfo: {
    flex: 1,
    gap: 2,
  },
  locSendTitle: {
    fontSize: 15,
    fontWeight: '500',
  },
  locSendSub: {
    fontSize: 12,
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
