import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { getWalkInfo } from '../components/MapPreview';
import { IntentId, UserGender } from '../theme';
import { SeekingGender } from '../screens/ProfileSetupScreen';

const SUPABASE_URL =
  process.env.EXPO_PUBLIC_SUPABASE_URL ||
  'https://keqhjplbtdvsvsjkrbtz.supabase.co';
const SUPABASE_ANON_KEY =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ||
  'sb_publishable_8J9eyleBIbtRXYEwv5I2ZA_GAVA4onw';

let client: SupabaseClient | null = null;

export function isLiveBackendEnabled(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

function getClient(): SupabaseClient | null {
  if (!isLiveBackendEnabled()) return null;
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  return client;
}

export function generateUuid(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getOrCreateUserId(): string {
  if (typeof window !== 'undefined' && window.sessionStorage) {
    const existing = window.sessionStorage.getItem('vidguknys_uid');
    if (existing) return existing;
    const created = `u_${Math.random().toString(36).slice(2)}_${Date.now()}`;
    window.sessionStorage.setItem('vidguknys_uid', created);
    return created;
  }
  return `u_${Math.random().toString(36).slice(2)}_${Date.now()}`;
}

export interface LiveMatchResult {
  roomId: string;
  distanceLabel: string;
  peerInRelationship: boolean;
}

export interface SignalParams {
  intent: IntentId;
  gender: UserGender;
  seeking: SeekingGender;
  hasPartner: boolean;
  lat: number;
  lng: number;
}

/**
 * Searches for a real nearby user in Supabase (within 5km) or registers a live signal
 * and waits for someone to match. Returns a cleanup function.
 */
export function startSignalMatch(
  params: SignalParams,
  onMatched: (match: LiveMatchResult) => void
): () => void {
  const sb = getClient();
  if (!sb) return () => {};

  const myUserId = getOrCreateUserId();
  let cancelled = false;
  let mySignalId: string | null = null;
  let channel: ReturnType<SupabaseClient['channel']> | null = null;
  let pollTimer: ReturnType<typeof setInterval> | null = null;
  let matched = false;

  const notifyOnce = (res: LiveMatchResult) => {
    if (cancelled || matched) return;
    matched = true;
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
    onMatched(res);
  };

  const run = async () => {
    // Lazily clean up stale signals (>1h) and old messages (>24h)
    sb.rpc('cleanup_old_vidguknys_data').then(() => {});

    const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();

    const { data: candidates } = await sb
      .from('signals')
      .select('*')
      .eq('intent', params.intent)
      .is('matched_room_id', null)
      .neq('user_id', myUserId)
      .gte('created_at', fiveMinAgo)
      .limit(20);

    if (cancelled) return;

    const match = (candidates || []).find((c) => {
      const { meters } = getWalkInfo(params.lat, params.lng, c.lat, c.lng);
      if (meters > 5000) return false;
      const iWantThem = params.seeking === 'any' || params.seeking === c.gender;
      const theyWantMe = c.seeking === 'any' || c.seeking === params.gender;
      return iWantThem && theyWantMe;
    });

    if (match) {
      const roomId = generateUuid();

      const { error } = await sb
        .from('signals')
        .update({ matched_room_id: roomId })
        .eq('id', match.id)
        .is('matched_room_id', null);

      if (!error && !cancelled) {
        const { distanceLabel } = getWalkInfo(
          params.lat,
          params.lng,
          match.lat,
          match.lng
        );
        notifyOnce({
          roomId,
          distanceLabel: `${distanceLabel} поруч`,
          peerInRelationship: Boolean(match.has_partner),
        });
        return;
      }
    }

    // No match yet: insert our own signal and wait via Realtime
    const { data: inserted } = await sb
      .from('signals')
      .insert({
        user_id: myUserId,
        intent: params.intent,
        gender: params.gender,
        seeking: params.seeking,
        has_partner: params.hasPartner,
        lat: params.lat,
        lng: params.lng,
      })
      .select()
      .single();

    if (cancelled || !inserted) return;
    mySignalId = inserted.id;

    channel = sb
      .channel(`signal_${inserted.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'signals',
          filter: `id=eq.${inserted.id}`,
        },
        (payload) => {
          const updated = payload.new as { matched_room_id?: string };
          if (updated.matched_room_id) {
            notifyOnce({
              roomId: updated.matched_room_id,
              distanceLabel: 'поруч',
              peerInRelationship: false,
            });
          }
        }
      )
      .subscribe();

    // Polling fallback every 2s in case Realtime WebSocket is delayed
    pollTimer = setInterval(async () => {
      if (cancelled || matched || !mySignalId) return;
      const { data: row } = await sb
        .from('signals')
        .select('matched_room_id')
        .eq('id', mySignalId)
        .single();
      if (row?.matched_room_id) {
        notifyOnce({
          roomId: row.matched_room_id,
          distanceLabel: 'поруч',
          peerInRelationship: false,
        });
      }
    }, 2000);
  };

  run().catch(() => {});

  return () => {
    cancelled = true;
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
    if (channel) {
      sb.removeChannel(channel);
    }
    if (mySignalId && !matched) {
      sb.from('signals').delete().eq('id', mySignalId).then(() => {});
    }
  };
}

export interface LiveChatMessage {
  id: string;
  sender_id: string;
  kind: 'text' | 'location' | 'voice' | 'photo';
  text: string;
  lat?: number;
  lng?: number;
  duration?: number;
  created_at: string;
}

export function subscribeRoomMessages(
  roomId: string,
  onMessage: (msg: LiveChatMessage) => void
): () => void {
  const sb = getClient();
  if (!sb) return () => {};

  const channel = sb
    .channel(`room_${roomId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `room_id=eq.${roomId}`,
      },
      (payload) => {
        onMessage(payload.new as LiveChatMessage);
      }
    )
    .subscribe();

  return () => {
    sb.removeChannel(channel);
  };
}

export async function sendRoomMessage(
  roomId: string,
  msg: {
    kind: 'text' | 'location' | 'voice' | 'photo';
    text: string;
    lat?: number;
    lng?: number;
    duration?: number;
  }
): Promise<void> {
  const sb = getClient();
  if (!sb) return;

  await sb.from('messages').insert({
    room_id: roomId,
    sender_id: getOrCreateUserId(),
    kind: msg.kind,
    text: msg.text,
    lat: msg.lat ?? null,
    lng: msg.lng ?? null,
    duration: msg.duration ?? null,
  });
}

export function createTypingChannel(
  roomId: string,
  onPeerTyping: () => void
): { sendTyping: () => void; unsubscribe: () => void } {
  const sb = getClient();
  if (!sb) {
    return { sendTyping: () => {}, unsubscribe: () => {} };
  }

  const myId = getOrCreateUserId();
  const channel = sb
    .channel(`typing_${roomId}`)
    .on('broadcast', { event: 'typing' }, (payload) => {
      const sender = (payload.payload as { sender_id?: string })?.sender_id;
      if (sender && sender !== myId) {
        onPeerTyping();
      }
    })
    .subscribe();

  return {
    sendTyping: () => {
      channel.send({
        type: 'broadcast',
        event: 'typing',
        payload: { sender_id: myId },
      });
    },
    unsubscribe: () => {
      sb.removeChannel(channel);
    },
  };
}

const onlineListeners = new Set<(count: number) => void>();
let onlineChannel: ReturnType<SupabaseClient['channel']> | null = null;
let lastOnlineCount = 1;

export function subscribeOnlineCount(
  onCount: (count: number) => void
): () => void {
  const sb = getClient();
  if (!sb) {
    onCount(1);
    return () => {};
  }

  onlineListeners.add(onCount);
  onCount(lastOnlineCount);

  if (!onlineChannel) {
    const myId = getOrCreateUserId();
    const channel = sb.channel('vidguknys_online', {
      config: { presence: { key: myId } },
    });

    const broadcastCount = () => {
      const state = channel.presenceState();
      lastOnlineCount = Math.max(1, Object.keys(state).length);
      onlineListeners.forEach((cb) => cb(lastOnlineCount));
    };

    channel
      .on('presence', { event: 'sync' }, broadcastCount)
      .on('presence', { event: 'join' }, broadcastCount)
      .on('presence', { event: 'leave' }, broadcastCount)
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({ online_at: new Date().toISOString() });
        }
      });

    onlineChannel = channel;
  }

  return () => {
    onlineListeners.delete(onCount);
  };
}

export interface QuickChatInvite {
  roomId: string;
  senderId: string;
}

const quickListeners = new Set<(invite: QuickChatInvite) => void>();
const quickAcceptListeners = new Set<(roomId: string) => void>();
let quickChannel: ReturnType<SupabaseClient['channel']> | null = null;

function ensureQuickChannel() {
  const sb = getClient();
  if (!sb) return null;
  if (!quickChannel) {
    const myId = getOrCreateUserId();
    quickChannel = sb
      .channel('vidguknys_quick')
      .on('broadcast', { event: 'quick_sos' }, (payload) => {
        const data = payload.payload as QuickChatInvite | undefined;
        if (data?.roomId && data.senderId && data.senderId !== myId) {
          quickListeners.forEach((cb) => cb(data));
        }
      })
      .on('broadcast', { event: 'quick_accept' }, (payload) => {
        const data = payload.payload as { roomId?: string; senderId?: string } | undefined;
        if (data?.roomId && data.senderId && data.senderId !== myId) {
          quickAcceptListeners.forEach((cb) => cb(data.roomId!));
        }
      })
      .subscribe();
  }
  return quickChannel;
}

export function subscribeQuickChatAlerts(
  onInvite: (invite: QuickChatInvite) => void
): () => void {
  ensureQuickChannel();
  quickListeners.add(onInvite);
  return () => {
    quickListeners.delete(onInvite);
  };
}

export function subscribeQuickChatAccept(
  targetRoomId: string,
  onAccepted: () => void
): () => void {
  ensureQuickChannel();
  const handler = (roomId: string) => {
    if (roomId === targetRoomId) onAccepted();
  };
  quickAcceptListeners.add(handler);
  return () => {
    quickAcceptListeners.delete(handler);
  };
}

export function broadcastQuickChat(roomId: string): void {
  const ch = ensureQuickChannel();
  if (!ch) return;
  ch.send({
    type: 'broadcast',
    event: 'quick_sos',
    payload: { roomId, senderId: getOrCreateUserId() },
  });
}

export function broadcastQuickChatAccept(roomId: string): void {
  const ch = ensureQuickChannel();
  if (!ch) return;
  ch.send({
    type: 'broadcast',
    event: 'quick_accept',
    payload: { roomId, senderId: getOrCreateUserId() },
  });
}
