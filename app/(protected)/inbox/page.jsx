'use client';

import { Suspense, useEffect, useState, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Phone, PhoneIncoming, PhoneOutgoing, PhoneMissed,
  Voicemail, Star, Search, CheckCheck, MessageCircle,
  X, Play, Pause, Users, Video, ArrowLeft, ExternalLink,
  MoreHorizontal, AlertTriangle, FileText, Link, Brain, StickyNote,
} from 'lucide-react';
import { callsApi } from '@/services/api';
import { useTwilio } from '@/context/TwilioContext';
import { formatPhone, formatCallDate, formatDuration, toE164 } from '@/utils/format';
import Avatar from '@/components/Avatar';
import {
  DUMMY_CALLS, DUMMY_VOICEMAILS, DUMMY_MEETINGS, DUMMY_UNREAD,
  DUMMY_MESSAGE_CONVERSATIONS, getDummyPersonHistory,
} from '@/data/dummyData';

const TABS = [
  { key: 'unread',     label: 'Unread',     showBadge: true },
  { key: 'all',        label: 'All' },
  { key: 'calls',      label: 'Calls' },
  { key: 'missed',     label: 'Missed' },
  { key: 'meetings',   label: 'Meetings' },
  { key: 'voicemails', label: 'Voicemails' },
  { key: 'recordings', label: 'Recordings' },
  { key: 'messages',   label: 'Messages' },
  { key: 'starred',    label: 'Starred' },
  { key: 'spam',       label: 'Spam' },
  { key: 'unlogged',   label: 'Unlogged' },
];

const UNREAD_COUNT = 86;

function InboxPageContent() {
  const searchParams = useSearchParams();
  const personPhone = searchParams.get('person');
  const personName  = searchParams.get('name');

  if (personPhone) {
    return <PersonView phone={personPhone} name={personName} />;
  }
  return <InboxListView />;
}

export default function InboxPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 flex items-center justify-center">
          <div
            className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
            style={{ borderColor: 'rgb(var(--accent))', borderTopColor: 'transparent' }}
          />
        </div>
      }
    >
      <InboxPageContent />
    </Suspense>
  );
}

// ─────────────────────────────────────────────
// Main inbox list
// ─────────────────────────────────────────────
function InboxListView() {
  const [tab, setTab]           = useState('unread');
  const [calls, setCalls]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [debSearch, setDebSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const { makeCall } = useTwilio();
  const router = useRouter();

  useEffect(() => {
    const t = setTimeout(() => setDebSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const getDummyForTab = useCallback((t) => {
    switch (t) {
      case 'unread':     return DUMMY_UNREAD;
      case 'missed':     return DUMMY_CALLS.filter(c => ['missed','no-answer','busy','failed'].includes(c.status));
      case 'voicemails': return DUMMY_VOICEMAILS;
      case 'meetings':   return DUMMY_MEETINGS;
      case 'messages':   return DUMMY_MESSAGE_CONVERSATIONS;
      case 'recordings': return DUMMY_CALLS.filter(c => c.recording_url);
      case 'starred':    return DUMMY_CALLS.filter(c => c.is_starred);
      case 'spam':       return [];
      case 'unlogged':   return [];
      default:           return DUMMY_CALLS;
    }
  }, []);

  const load = useCallback(() => {
    setLoading(true);
    if (tab === 'unread' || tab === 'meetings' || tab === 'messages') {
      setTimeout(() => {
        setCalls(getDummyForTab(tab));
        setLoading(false);
      }, 300);
      return;
    }
    callsApi
      .list(tab, debSearch)
      .then((data) => {
        if (data.length === 0 && !debSearch) setCalls(getDummyForTab(tab));
        else setCalls(data);
      })
      .catch(() => setCalls(getDummyForTab(tab)))
      .finally(() => setLoading(false));
  }, [tab, debSearch, getDummyForTab]);

  useEffect(() => { load(); }, [load]);

  const handleSelect = useCallback(async (item) => {
    setSelected(item);
    if (item.is_read === false && item.id && !String(item.id).startsWith('u')) {
      try {
        await callsApi.update(item.id, { is_read: true });
        setCalls((prev) => prev.map((c) => c.id === item.id ? { ...c, is_read: true } : c));
        window.dispatchEvent(new CustomEvent('calls:read'));
      } catch { /* non-critical */ }
    }
  }, []);

  const handleCallBack = async (item) => {
    const number = item.phone || (item.direction === 'inbound' ? item.from_number : item.to_number);
    try { await makeCall(toE164(number)); }
    catch (e) { alert(e.message || 'Could not place call'); }
  };

  const handleMessage = (item) => {
    const number = item.phone || (item.direction === 'inbound' ? item.from_number : item.to_number);
    router.push(`/messages/${encodeURIComponent(number)}`);
  };

  const handleMarkAllRead = async () => {
    await callsApi.markAllRead().catch(() => {});
    window.dispatchEvent(new CustomEvent('calls:read'));
    load();
  };

  const toggleStar = async (call) => {
    await callsApi.update(call.id, { is_starred: !call.is_starred }).catch(() => {});
    load();
  };

  const filtered = calls.filter((c) => {
    if (!debSearch) return true;
    const q = debSearch.toLowerCase();
    const name = c.name || c.contact?.name || '';
    const phone = c.phone || c.from_number || c.to_number || c.phone_number || '';
    const preview = c.preview || c.last_message?.body || '';
    return name.toLowerCase().includes(q) || phone.includes(q) || preview.toLowerCase().includes(q);
  });

  return (
    <div className="flex-1 flex overflow-hidden">
      {/* List column */}
      <div className="flex-1 flex flex-col overflow-hidden surface">
        <div className="border-b flex-shrink-0" style={{ borderColor: 'rgb(var(--border-primary))' }}>
          <div className="px-6 pt-4 pb-0 flex items-center justify-between gap-4">
            <h1 className="text-xl font-display font-bold flex-shrink-0">Inbox</h1>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-faint" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search…"
                  className="input pl-9 w-52 py-2"
                />
              </div>
              <button onClick={handleMarkAllRead} className="btn-ghost py-2" title="Mark all as read">
                <CheckCheck className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="px-4 flex overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => { setTab(t.key); setSelected(null); }}
                className={`tab-item whitespace-nowrap flex items-center gap-1.5 ${tab === t.key ? 'active' : ''}`}
              >
                {t.label}
                {t.showBadge && (
                  <span
                    className="px-1.5 py-0.5 rounded-full text-[10px] font-bold text-white"
                    style={{ background: 'rgb(var(--accent))' }}
                  >
                    {UNREAD_COUNT}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <SkeletonList />
          ) : tab === 'meetings' ? (
            <MeetingsList meetings={filtered} />
          ) : tab === 'voicemails' ? (
            <VoicemailsList
              voicemails={filtered}
              selected={selected?.id}
              onSelect={handleSelect}
              onCallBack={handleCallBack}
            />
          ) : tab === 'unread' ? (
            <UnreadList
              items={filtered}
              selected={selected?.id}
              onSelect={handleSelect}
              onCallBack={handleCallBack}
              onMessage={handleMessage}
            />
          ) : tab === 'messages' ? (
            <InboxMessageList
              convs={filtered}
              onSelect={(c) => router.push(`/messages/${encodeURIComponent(c.phone_number)}`)}
            />
          ) : tab === 'missed' ? (
            <MissedList
              calls={filtered}
              selected={selected?.id}
              onSelect={handleSelect}
              onCallBack={handleCallBack}
            />
          ) : filtered.length === 0 ? (
            <EmptyState tab={tab} />
          ) : (
            filtered.map((call) => (
              <CallRow
                key={call.id}
                call={call}
                selected={selected?.id === call.id}
                onSelect={() => handleSelect(call)}
                onCallBack={() => handleCallBack(call)}
                onToggleStar={() => toggleStar(call)}
              />
            ))
          )}
        </div>
      </div>

      {selected && (tab === 'all' || tab === 'calls' || tab === 'starred' || tab === 'recordings') && (
        <CallDetailPanel
          call={selected}
          onClose={() => setSelected(null)}
          onCallBack={() => handleCallBack(selected)}
          onMessage={() => handleMessage(selected)}
          onUpdated={load}
        />
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// Unread tab
// ─────────────────────────────────────────────
function UnreadList({ items, selected, onSelect, onCallBack, onMessage }) {
  if (items.length === 0) return <EmptyState tab="unread" />;
  return (
    <div>
      <div className="px-6 py-2 flex items-center justify-between">
        <span className="text-xs text-muted font-medium">Unread conversations</span>
        <CheckCheck className="w-4 h-4 text-faint" />
      </div>
      {items.map((item) => (
        <UnreadRow
          key={item.id}
          item={item}
          selected={selected === item.id}
          onSelect={() => onSelect(item)}
          onCallBack={() => onCallBack(item)}
          onMessage={() => onMessage(item)}
        />
      ))}
    </div>
  );
}

function UnreadRow({ item, selected, onSelect, onCallBack, onMessage }) {
  const isMissed = item.event === 'missed_call';
  const isHungUp = item.event === 'caller_hung_up';
  const isMsg    = item.event === 'message';

  return (
    <div
      onClick={onSelect}
      className={`group flex items-center gap-4 px-6 py-3 cursor-pointer border-b transition-colors ${
        selected ? 'surface-tertiary' : 'hover:surface-tertiary'
      }`}
      style={{ borderColor: 'rgb(var(--border-primary))' }}
    >
      <Avatar name={item.name} seed={item.phone} />
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold truncate">{item.name}</div>
        <div className={`text-xs mt-0.5 truncate ${isMissed || isHungUp ? 'text-red-500' : 'text-muted'}`}>
          {isMissed && <span className="flex items-center gap-1"><PhoneMissed className="w-3 h-3 inline" /> {item.preview}</span>}
          {isHungUp && item.preview}
          {isMsg    && item.preview}
        </div>
      </div>
      <div className="flex flex-col items-end gap-1 flex-shrink-0">
        <span className="text-xs text-faint">{formatCallDate(item.time)}</span>
        <span
          className="min-w-[18px] h-[18px] flex items-center justify-center rounded-full text-[10px] font-bold text-white"
          style={{ background: 'rgb(var(--accent))' }}
        >
          {item.unread}
        </span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Calls tab row
// ─────────────────────────────────────────────
function CallRow({ call, selected, onSelect, onCallBack, onToggleStar }) {
  const otherNumber   = call.direction === 'inbound' ? call.from_number : call.to_number;
  const displayName   = call.contact?.name || formatPhone(otherNumber);
  const isMissed      = ['missed', 'no-answer', 'busy', 'failed'].includes(call.status);
  const hasVoicemail  = !!call.voicemail_url;

  const getIcon = () => {
    if (hasVoicemail)                  return <Voicemail className="w-4 h-4" />;
    if (isMissed)                      return <PhoneMissed className="w-4 h-4 text-red-500" />;
    if (call.direction === 'inbound')  return <PhoneIncoming className="w-4 h-4 text-green-500" />;
    return <PhoneOutgoing className="w-4 h-4 text-blue-500" />;
  };

  const subtitle = hasVoicemail ? 'Voicemail'
    : isMissed ? 'Missed call'
    : call.direction === 'inbound' ? 'Incoming call'
    : 'Outgoing call';

  return (
    <div
      onClick={onSelect}
      className={`group flex items-center gap-4 px-6 py-3 cursor-pointer border-b transition-colors ${
        selected ? 'surface-tertiary' : 'hover:surface-tertiary'
      } ${!call.is_read ? 'font-medium' : ''}`}
      style={{ borderColor: 'rgb(var(--border-primary))' }}
    >
      <Avatar name={displayName} seed={otherNumber} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <div className="truncate text-sm">{displayName}</div>
          {call.is_starred && <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />}
        </div>
        <div className={`flex items-center gap-1.5 text-xs mt-0.5 ${isMissed ? 'text-red-500' : 'text-muted'}`}>
          {getIcon()}
          <span className="truncate">{subtitle}</span>
          {call.duration_seconds > 0 && (
            <span className="text-faint">· {formatDuration(call.duration_seconds)}</span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <div className="text-xs text-faint">{formatCallDate(call.started_at)}</div>
        <button
          onClick={(e) => { e.stopPropagation(); onCallBack(); }}
          className="opacity-0 group-hover:opacity-100 transition-opacity w-8 h-8 rounded-full flex items-center justify-center hover:bg-green-500 hover:text-white surface-tertiary"
          title="Call back"
        >
          <Phone className="w-4 h-4" />
        </button>
        {!call.is_read && <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: 'rgb(var(--accent))' }} />}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Missed tab
// ─────────────────────────────────────────────
function MissedList({ calls, selected, onSelect, onCallBack }) {
  if (calls.length === 0) return <EmptyState tab="missed" />;
  return (
    <div>
      {calls.map((call) => (
        <MissedRow
          key={call.id}
          call={call}
          selected={selected === call.id}
          onSelect={() => onSelect(call)}
          onCallBack={() => onCallBack(call)}
        />
      ))}
    </div>
  );
}

function MissedRow({ call, selected, onSelect, onCallBack }) {
  const otherNumber = call.direction === 'inbound' ? call.from_number : call.to_number;
  const displayName = call.contact?.name || formatPhone(otherNumber);

  return (
    <div
      onClick={onSelect}
      className={`group flex items-center gap-4 px-6 py-3.5 cursor-pointer border-b transition-colors ${
        selected ? 'surface-tertiary' : 'hover:surface-tertiary'
      }`}
      style={{ borderColor: 'rgb(var(--border-primary))' }}
    >
      <div className="w-9 h-9 rounded-full bg-red-500/10 flex items-center justify-center flex-shrink-0">
        <PhoneMissed className="w-4 h-4 text-red-500" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium truncate">{displayName}</span>
          {call.is_read && <span className="text-faint">✓</span>}
        </div>
        <div className="text-xs text-red-500 mt-0.5">Missed call</div>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <span className="text-xs text-faint">{formatCallDate(call.started_at)}</span>
        <button
          onClick={(e) => { e.stopPropagation(); onCallBack(); }}
          className="opacity-0 group-hover:opacity-100 transition-opacity w-8 h-8 rounded-full flex items-center justify-center hover:bg-green-500 hover:text-white surface-tertiary"
          title="Call back"
        >
          <Phone className="w-4 h-4" />
        </button>
        {!call.is_read && (
          <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: 'rgb(var(--accent))' }} />
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Voicemails tab
// ─────────────────────────────────────────────
function VoicemailsList({ voicemails, selected, onSelect, onCallBack }) {
  if (voicemails.length === 0) return <EmptyState tab="voicemails" />;
  return (
    <div>
      {voicemails.map((vm) => (
        <VoicemailRow
          key={vm.id}
          vm={vm}
          selected={selected === vm.id}
          onSelect={() => onSelect(vm)}
          onCallBack={() => onCallBack(vm)}
        />
      ))}
    </div>
  );
}

function VoicemailRow({ vm, selected, onSelect, onCallBack }) {
  const [playing, setPlaying] = useState(false);
  const displayName = vm.contact?.name || formatPhone(vm.from_number);

  return (
    <div
      className={`flex gap-4 px-6 py-4 cursor-pointer border-b transition-colors ${
        selected ? 'surface-tertiary' : 'hover:surface-tertiary'
      }`}
      style={{ borderColor: 'rgb(var(--border-primary))' }}
      onClick={onSelect}
    >
      <Avatar name={displayName} seed={vm.from_number} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className={`text-sm font-medium ${!vm.is_read ? 'font-semibold' : ''}`}>{displayName}</span>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-xs text-faint">{formatDuration(vm.duration_seconds)}</span>
            <span className="text-xs text-faint">{formatCallDate(vm.started_at)}</span>
            {!vm.is_read && (
              <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: 'rgb(var(--accent))' }} />
            )}
          </div>
        </div>

        <div
          className="flex items-center gap-3 p-2.5 rounded-xl mb-2"
          style={{ background: 'rgb(var(--bg-tertiary))' }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => setPlaying((p) => !p)}
            className="w-8 h-8 rounded-full flex items-center justify-center text-white flex-shrink-0"
            style={{ background: 'rgb(var(--accent))' }}
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
          </button>
          <div className="flex-1 h-1 rounded-full" style={{ background: 'rgb(var(--border-secondary))' }}>
            <div className="h-full w-0 rounded-full" style={{ background: 'rgb(var(--accent))' }} />
          </div>
          <span className="text-xs text-faint">{formatDuration(vm.duration_seconds)}</span>
        </div>

        {vm.voicemail_transcription && (
          <p className="text-xs text-muted leading-relaxed line-clamp-2">
            {vm.voicemail_transcription}
          </p>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Meetings tab
// ─────────────────────────────────────────────
function MeetingsList({ meetings }) {
  if (meetings.length === 0) {
    return <div className="px-6 py-6 text-sm text-muted">No meetings available.</div>;
  }
  return (
    <div>
      {meetings.map((m) => (
        <div
          key={m.id}
          className="flex items-center gap-4 px-6 py-3 border-b hover:surface-tertiary cursor-pointer transition-colors"
          style={{ borderColor: 'rgb(var(--border-primary))' }}
        >
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ background: 'rgb(var(--bg-tertiary))' }}
          >
            <Video className="w-5 h-5 text-muted" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium truncate">{m.name}</div>
            <div className="text-xs text-muted mt-0.5">{m.type || 'Meeting'}</div>
          </div>
          <span className="text-xs text-faint flex-shrink-0">{formatCallDate(m.started_at)}</span>
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────
// Messages tab (within inbox)
// ─────────────────────────────────────────────
function InboxMessageList({ convs, onSelect }) {
  const router = useRouter();
  if (convs.length === 0) return <EmptyState tab="messages" />;
  return (
    <div>
      {convs.map((c) => {
        const displayName = c.contact?.name || formatPhone(c.phone_number);
        return (
          <div
            key={c.phone_number}
            onClick={() => router.push(`/messages/${encodeURIComponent(c.phone_number)}`)}
            className="flex items-center gap-4 px-6 py-3 cursor-pointer border-b hover:surface-tertiary transition-colors"
            style={{ borderColor: 'rgb(var(--border-primary))' }}
          >
            <Avatar name={displayName} seed={c.phone_number} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className={`text-sm truncate ${c.unread_count > 0 ? 'font-semibold' : 'font-medium'}`}>
                  {displayName}
                </span>
                <span className="text-xs text-faint flex-shrink-0">
                  {formatCallDate(c.last_message?.created_at)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 mt-0.5">
                <span className="text-xs text-muted truncate">
                  {c.last_message?.direction === 'outbound' && 'You: '}
                  {c.last_message?.body}
                </span>
                {c.unread_count > 0 && (
                  <span
                    className="min-w-[18px] h-[18px] flex items-center justify-center rounded-full text-[10px] font-bold text-white"
                    style={{ background: 'rgb(var(--accent))' }}
                  >
                    {c.unread_count}
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────
// Call detail panel
// ─────────────────────────────────────────────
function CallDetailPanel({ call, onClose, onCallBack, onMessage, onUpdated }) {
  const otherNumber = call.direction === 'inbound' ? call.from_number : call.to_number;
  const displayName = call.contact?.name || formatPhone(otherNumber);

  return (
    <div
      className="w-80 flex-shrink-0 border-l flex flex-col overflow-hidden"
      style={{ borderColor: 'rgb(var(--border-primary))', background: 'rgb(var(--bg-secondary))' }}
    >
      <div className="p-6 text-center border-b flex-shrink-0" style={{ borderColor: 'rgb(var(--border-primary))' }}>
        <Avatar name={displayName} seed={otherNumber} size="2xl" className="mx-auto mb-3" />
        <div className="font-display font-semibold text-lg">{displayName}</div>
        {call.contact?.company && <div className="text-sm text-muted">{call.contact.company}</div>}
        <div className="text-sm text-muted mt-0.5">{formatPhone(otherNumber)}</div>
        <div className="flex justify-center gap-3 mt-5">
          <button
            onClick={onCallBack}
            className="w-11 h-11 rounded-full flex items-center justify-center text-white transition-colors"
            style={{ background: 'rgb(var(--accent))' }}
            title="Call"
          >
            <Phone className="w-5 h-5" />
          </button>
          <button
            onClick={onMessage}
            className="w-11 h-11 rounded-full surface-tertiary hover:opacity-80 flex items-center justify-center transition-opacity"
            title="Message"
          >
            <MessageCircle className="w-5 h-5" />
          </button>
          <button
            onClick={async () => {
              await callsApi.update(call.id, { is_starred: !call.is_starred }).catch(() => {});
              onUpdated();
            }}
            className="w-11 h-11 rounded-full surface-tertiary hover:opacity-80 flex items-center justify-center transition-opacity"
            title={call.is_starred ? 'Unstar' : 'Star'}
          >
            <Star className={`w-5 h-5 ${call.is_starred ? 'fill-amber-400 text-amber-400' : ''}`} />
          </button>
          <button
            onClick={onClose}
            className="w-11 h-11 rounded-full surface-tertiary hover:opacity-80 flex items-center justify-center transition-opacity"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {call.voicemail_url && call.voicemail_url !== '__dummy__' && (
          <section className="p-5 border-b" style={{ borderColor: 'rgb(var(--border-primary))' }}>
            <div className="text-xs uppercase tracking-wider font-semibold text-muted mb-2">Voicemail</div>
            <audio controls src={call.voicemail_url} className="w-full h-10" />
            {call.voicemail_transcription && (
              <div className="text-sm mt-3 p-3 rounded-lg surface-tertiary leading-relaxed">
                {call.voicemail_transcription}
              </div>
            )}
          </section>
        )}
        {call.voicemail_transcription && call.voicemail_url === '__dummy__' && (
          <section className="p-5 border-b" style={{ borderColor: 'rgb(var(--border-primary))' }}>
            <div className="text-xs uppercase tracking-wider font-semibold text-muted mb-2">Transcription</div>
            <div className="text-sm p-3 rounded-lg surface-tertiary leading-relaxed">
              {call.voicemail_transcription}
            </div>
          </section>
        )}
        {call.recording_url && (
          <section className="p-5 border-b" style={{ borderColor: 'rgb(var(--border-primary))' }}>
            <div className="text-xs uppercase tracking-wider font-semibold text-muted mb-2">Call recording</div>
            <audio controls src={call.recording_url} className="w-full h-10" />
          </section>
        )}
        <section className="p-5 space-y-3">
          <DetailRow label="Direction" value={call.direction === 'inbound' ? 'Incoming' : 'Outgoing'} />
          <DetailRow label="Status" value={call.status} />
          <DetailRow label="Duration" value={formatDuration(call.duration_seconds)} />
          <DetailRow label="Started" value={call.started_at ? new Date(call.started_at).toLocaleString() : '—'} />
          {call.ended_at && <DetailRow label="Ended" value={new Date(call.ended_at).toLocaleString()} />}
        </section>
      </div>
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex justify-between items-center text-sm">
      <span className="text-muted">{label}</span>
      <span className="font-medium capitalize">{value}</span>
    </div>
  );
}

// ─────────────────────────────────────────────
// Person view (opened from sidebar Recents)
// ─────────────────────────────────────────────
function PersonView({ phone, name }) {
  const router = useRouter();
  const { makeCall } = useTwilio();
  const history = getDummyPersonHistory(phone);
  const displayName = name || formatPhone(phone);
  const grouped = groupByDate(history);

  const handleCall = async () => {
    try { await makeCall(toE164(phone)); }
    catch (e) { alert(e.message); }
  };

  return (
    <div className="flex-1 flex overflow-hidden surface">
      <div className="flex-1 flex flex-col overflow-hidden">
        <div
          className="px-4 py-3 border-b flex items-center gap-3 flex-shrink-0"
          style={{ borderColor: 'rgb(var(--border-primary))' }}
        >
          <button
            onClick={() => router.push('/inbox')}
            className="w-8 h-8 rounded-full surface-tertiary hover:opacity-80 flex items-center justify-center transition-opacity"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <Avatar name={displayName} seed={phone} />
          <div className="flex-1 min-w-0">
            <div className="font-medium text-sm flex items-center gap-1.5">
              {displayName}
              <span className="text-faint">▾</span>
              <span className="text-faint">☆</span>
            </div>
            <div className="text-xs text-muted">{formatPhone(phone)}</div>
          </div>
          <div className="flex items-center gap-1">
            <button className="w-8 h-8 rounded-lg surface-tertiary hover:opacity-80 flex items-center justify-center" title="Search">
              <Search className="w-4 h-4" />
            </button>
            <button className="w-8 h-8 rounded-lg surface-tertiary hover:opacity-80 flex items-center justify-center" title="Add contact">
              <Users className="w-4 h-4" />
            </button>
            <button
              className="w-8 h-8 rounded-lg surface-tertiary hover:opacity-80 flex items-center justify-center"
              title="Message"
              onClick={() => router.push(`/messages/${encodeURIComponent(phone)}`)}
            >
              <MessageCircle className="w-4 h-4" />
            </button>
            <button
              onClick={handleCall}
              className="w-8 h-8 rounded-lg hover:bg-green-500 hover:text-white surface-tertiary flex items-center justify-center transition-colors"
              title="Call"
            >
              <Phone className="w-4 h-4" />
            </button>
            <button className="w-8 h-8 rounded-lg surface-tertiary hover:opacity-80 flex items-center justify-center">
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          className="px-4 py-2.5 flex items-center gap-3 text-sm"
          style={{ background: 'rgb(180 130 0 / 0.15)', borderBottom: '1px solid rgb(180 130 0 / 0.3)' }}
        >
          <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
          <span className="text-amber-500 font-medium">This contact is likely to be spam.</span>
          <button className="ml-auto text-xs underline text-muted">Mark as spam</button>
          <button className="text-xs underline text-muted">Add Contact</button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {grouped.map(({ dateLabel, items }) => (
            <div key={dateLabel}>
              <div className="flex items-center justify-center my-4">
                <div className="px-3 py-1 rounded-full text-xs text-muted surface-tertiary">{dateLabel}</div>
                {items.some((i) => i.isNew) && (
                  <div className="ml-2 px-2 py-0.5 rounded-full text-xs font-semibold text-red-500 border border-red-500">New</div>
                )}
              </div>
              {items.map((event) => (
                <PersonEventCard key={event.id} event={event} displayName={displayName} />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div
        className="w-72 flex-shrink-0 border-l flex flex-col overflow-y-auto"
        style={{ borderColor: 'rgb(var(--border-primary))', background: 'rgb(var(--bg-secondary))' }}
      >
        <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: 'rgb(var(--border-primary))' }}>
          <span className="font-semibold text-sm">Profile</span>
          <div className="flex gap-1">
            <button className="w-7 h-7 rounded-lg surface-tertiary flex items-center justify-center hover:opacity-80">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="flex flex-col items-center p-5 border-b" style={{ borderColor: 'rgb(var(--border-primary))' }}>
          <Avatar name={displayName} seed={phone} size="xl" className="mb-2" />
          <div className="font-semibold text-sm">{displayName}</div>
        </div>

        {[
          { icon: FileText, label: 'Media', count: 0 },
          { icon: Link, label: 'Links' },
          { icon: Brain, label: 'AI language' },
          { icon: StickyNote, label: 'Notes' },
        ].map(({ icon: Icon, label, count }) => (
          <div
            key={label}
            className="flex items-center gap-3 px-4 py-3 border-b cursor-pointer hover:surface-tertiary transition-colors"
            style={{ borderColor: 'rgb(var(--border-primary))' }}
          >
            <Icon className="w-4 h-4 text-muted flex-shrink-0" />
            <span className="text-sm flex-1">{label}</span>
            {count !== undefined && <span className="text-xs text-muted">{count}</span>}
            <span className="text-faint">›</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function PersonEventCard({ event, displayName }) {
  const isMissed = event.type === 'missed_call';
  const isOut    = event.type === 'outgoing_call';
  const time = new Date(event.time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  const getIcon = () => {
    if (isMissed) return <PhoneMissed className="w-4 h-4 text-red-500" />;
    if (isOut)    return <PhoneOutgoing className="w-4 h-4 text-blue-500" />;
    return <PhoneIncoming className="w-4 h-4 text-green-500" />;
  };

  return (
    <div className="mb-3">
      <div className="flex items-center gap-2 mb-1.5">
        <Avatar name={displayName} seed={event.id} size="xs" />
        <span className="text-xs text-muted font-medium">{displayName}</span>
        <span className="text-xs text-faint">{time}</span>
      </div>
      <div
        className="ml-9 rounded-xl p-3 flex items-center gap-3"
        style={{ background: 'rgb(var(--bg-tertiary))', border: '1px solid rgb(var(--border-primary))' }}
      >
        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${isMissed ? 'bg-red-500/10' : 'bg-green-500/10'}`}>
          {getIcon()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-xs font-medium truncate">{event.label}</div>
          <div className="text-[10px] text-muted mt-0.5 truncate">
            {event.from} → {event.to}
          </div>
        </div>
        <div className="flex gap-1">
          <button className="w-6 h-6 rounded flex items-center justify-center hover:surface-tertiary transition-colors">
            <ExternalLink className="w-3 h-3 text-faint" />
          </button>
          <button className="w-6 h-6 rounded flex items-center justify-center hover:surface-tertiary transition-colors">
            <MoreHorizontal className="w-3 h-3 text-faint" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────
function groupByDate(events) {
  const groups = [];
  const seen = {};
  const now = new Date();

  events.forEach((ev) => {
    const d = new Date(ev.time);
    const key = d.toDateString();
    let label;

    const isToday =
      d.getDate() === now.getDate() &&
      d.getMonth() === now.getMonth() &&
      d.getFullYear() === now.getFullYear();

    if (isToday) {
      label = 'Today';
    } else {
      label = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    }

    if (!seen[key]) {
      seen[key] = true;
      groups.push({ dateLabel: label, items: [] });
    }
    groups[groups.length - 1].items.push(ev);
  });
  return groups;
}

function SkeletonList() {
  return (
    <div>
      {[...Array(8)].map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-6 py-3 border-b" style={{ borderColor: 'rgb(var(--border-primary))' }}>
          <div className="w-10 h-10 rounded-full animate-pulse surface-tertiary" />
          <div className="flex-1 space-y-2">
            <div className="h-3.5 rounded animate-pulse w-1/3 surface-tertiary" />
            <div className="h-3 rounded animate-pulse w-1/4 surface-tertiary" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState({ tab }) {
  const icons = {
    missed: PhoneMissed,
    voicemails: Voicemail,
    meetings: Video,
    messages: MessageCircle,
    starred: Star,
    recordings: Phone,
  };
  const Icon = icons[tab] || Phone;
  return (
    <div className="h-full flex flex-col items-center justify-center text-center p-8">
      <div className="w-16 h-16 rounded-full surface-tertiary flex items-center justify-center mb-4">
        <Icon className="w-7 h-7 text-faint" />
      </div>
      <h3 className="font-display font-semibold text-lg">No {tab}</h3>
      <p className="text-sm text-muted mt-1 max-w-xs">Nothing here yet.</p>
    </div>
  );
}
