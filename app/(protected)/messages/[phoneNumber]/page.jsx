'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Send, Phone, MessageCircle, Search } from 'lucide-react';
import { messagesApi } from '@/services/api';
import { useTwilio } from '@/context/TwilioContext';
import { formatPhone, formatCallDate, toE164 } from '@/utils/format';
import Avatar from '@/components/Avatar';

export default function MessagesThreadPage() {
  const { phoneNumber } = useParams();
  const router = useRouter();
  const [conversations, setConversations] = useState([]);
  const [convsLoading, setConvsLoading] = useState(true);
  const [search, setSearch] = useState('');

  const loadConvs = useCallback((showSpinner = false) => {
    if (showSpinner) setConvsLoading(true);
    messagesApi
      .conversations()
      .then(setConversations)
      .catch(() => {})
      .finally(() => setConvsLoading(false));
  }, []);

  useEffect(() => {
    loadConvs(true);
    const id = setInterval(() => loadConvs(false), 10000);
    return () => clearInterval(id);
  }, [loadConvs]);

  const filtered = conversations.filter((c) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      c.phone_number.toLowerCase().includes(q) ||
      c.contact?.name?.toLowerCase().includes(q) ||
      c.last_message?.body?.toLowerCase().includes(q)
    );
  });

  const isNew = phoneNumber === 'new';

  return (
    <div className="flex-1 flex overflow-hidden surface">
      {/* Conversation list */}
      <div className="w-80 flex flex-col border-r flex-shrink-0" style={{ borderColor: 'rgb(var(--border-primary))' }}>
        <div className="px-5 py-4 border-b" style={{ borderColor: 'rgb(var(--border-primary))' }}>
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-lg font-display font-bold">Messages</h1>
            <button onClick={() => router.push('/messages/new')} className="btn-primary py-1.5 px-3 text-xs">
              New
            </button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-faint" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search messages…"
              className="input pl-9 py-2"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {convsLoading ? (
            <div className="p-4 text-sm text-muted">Loading…</div>
          ) : filtered.length === 0 ? (
            <div className="p-6 text-center">
              <MessageCircle className="w-10 h-10 text-faint mx-auto mb-2" />
              <p className="text-sm text-muted">No conversations</p>
            </div>
          ) : (
            filtered.map((conv) => (
              <div
                key={conv.phone_number}
                onClick={() => router.push(`/messages/${encodeURIComponent(conv.phone_number)}`)}
                className={`flex items-center gap-3 px-4 py-3 cursor-pointer border-b transition-colors ${
                  phoneNumber === conv.phone_number ? 'bg-brand-50 dark:bg-brand-900/20' : 'hover:surface-tertiary'
                }`}
                style={{ borderColor: 'rgb(var(--border-primary))' }}
              >
                <Avatar name={conv.contact?.name || conv.phone_number} seed={conv.phone_number} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-sm truncate ${conv.unread_count > 0 ? 'font-semibold' : 'font-medium'}`}>
                      {conv.contact?.name || formatPhone(conv.phone_number)}
                    </span>
                    <span className="text-xs text-faint flex-shrink-0">
                      {formatCallDate(conv.last_message.created_at)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-0.5">
                    <span className="text-xs text-muted truncate">
                      {conv.last_message.direction === 'outbound' && 'You: '}
                      {conv.last_message.body}
                    </span>
                    {conv.unread_count > 0 && (
                      <span className="px-1.5 rounded-full text-xs font-semibold bg-brand-600 text-white min-w-[18px] h-[18px] flex items-center justify-center">
                        {conv.unread_count}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Thread view */}
      <div className="flex-1 flex flex-col">
        {isNew ? (
          <NewMessageComposer onSent={() => loadConvs(false)} />
        ) : (
          <ThreadView phoneNumber={phoneNumber} onSent={() => loadConvs(false)} />
        )}
      </div>
    </div>
  );
}

function NewMessageComposer({ onSent }) {
  const [to, setTo] = useState('');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const router = useRouter();

  const handleSend = async (e) => {
    e.preventDefault();
    setError(null);
    setSending(true);
    try {
      const toNumber = toE164(to);
      await messagesApi.send(toNumber, body);
      onSent();
      router.push(`/messages/${encodeURIComponent(toNumber)}`);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to send');
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <div className="px-6 py-4 border-b" style={{ borderColor: 'rgb(var(--border-primary))' }}>
        <div className="text-xs uppercase text-muted font-semibold tracking-wide">New message</div>
        <input
          type="text"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          placeholder="Type a phone number"
          autoFocus
          className="w-full mt-2 py-2 bg-transparent border-none outline-none font-display text-lg"
        />
      </div>
      <div className="flex-1 flex items-center justify-center text-center p-8">
        <div>
          <div className="w-16 h-16 rounded-full surface-tertiary flex items-center justify-center mb-4 mx-auto">
            <MessageCircle className="w-7 h-7 text-faint" />
          </div>
          <h3 className="font-display font-semibold text-lg">What's on your mind?</h3>
          <p className="text-sm text-muted mt-1">Enter a number above to start chatting.</p>
        </div>
      </div>
      <MessageComposer
        value={body}
        onChange={setBody}
        onSend={handleSend}
        sending={sending}
        error={error}
        disabled={!to}
      />
    </>
  );
}

function ThreadView({ phoneNumber, onSent }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const { makeCall } = useTwilio();
  const bottomRef = useRef(null);

  const load = useCallback((showSpinner = false) => {
    if (showSpinner) setLoading(true);
    messagesApi
      .thread(phoneNumber)
      .then(setMessages)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [phoneNumber]);

  useEffect(() => {
    load(true);
    const id = setInterval(() => load(false), 8000);
    return () => clearInterval(id);
  }, [load]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    setError(null);
    setSending(true);
    try {
      await messagesApi.send(phoneNumber, body);
      setBody('');
      load(false);
      onSent();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to send');
    } finally {
      setSending(false);
    }
  };

  const handleCall = async () => {
    try {
      await makeCall(phoneNumber);
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <>
      <div
        className="px-6 py-3 border-b flex items-center gap-3 flex-shrink-0"
        style={{ borderColor: 'rgb(var(--border-primary))' }}
      >
        <Avatar name={phoneNumber} seed={phoneNumber} />
        <div className="flex-1 min-w-0">
          <div className="font-medium text-sm truncate">{formatPhone(phoneNumber)}</div>
          <div className="text-xs text-muted">{messages.length} messages</div>
        </div>
        <button
          onClick={handleCall}
          className="w-9 h-9 rounded-full surface-tertiary hover:bg-green-500 hover:text-white flex items-center justify-center transition-colors"
        >
          <Phone className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-2">
        {loading ? (
          <div className="text-sm text-muted text-center">Loading…</div>
        ) : messages.length === 0 ? (
          <div className="text-sm text-muted text-center py-8">No messages yet. Say hi!</div>
        ) : (
          messages.map((m, i) => {
            const prev = messages[i - 1];
            const showDate =
              !prev ||
              new Date(m.created_at).toDateString() !== new Date(prev.created_at).toDateString();
            return (
              <div key={m.id}>
                {showDate && (
                  <div className="flex justify-center my-4">
                    <span className="px-3 py-1 rounded-full text-xs text-muted surface-tertiary">
                      {new Date(m.created_at).toLocaleDateString('en-US', {
                        weekday: 'long', month: 'short', day: 'numeric',
                      })}
                    </span>
                  </div>
                )}
                <MessageBubble message={m} />
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <MessageComposer
        value={body}
        onChange={setBody}
        onSend={handleSend}
        sending={sending}
        error={error}
      />
    </>
  );
}

function MessageBubble({ message }) {
  const isOut = message.direction === 'outbound';
  return (
    <div className={`flex ${isOut ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[70%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
          isOut ? 'bg-brand-600 text-white rounded-br-md' : 'surface-tertiary rounded-bl-md'
        }`}
      >
        {message.body}
        <div className={`text-[10px] mt-1 ${isOut ? 'text-white/60' : 'text-faint'}`}>
          {new Date(message.created_at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
        </div>
      </div>
    </div>
  );
}

function MessageComposer({ value, onChange, onSend, sending, error, disabled }) {
  return (
    <div className="p-4 border-t flex-shrink-0" style={{ borderColor: 'rgb(var(--border-primary))' }}>
      {error && (
        <div className="mb-2 px-3 py-2 rounded-lg text-sm bg-red-500/10 text-red-500 border border-red-500/20">
          {error}
        </div>
      )}
      <form onSubmit={onSend} className="flex items-end gap-2">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              onSend(e);
            }
          }}
          placeholder="New message…"
          rows={1}
          className="input resize-none"
          style={{ minHeight: '44px' }}
          disabled={disabled}
        />
        <button
          type="submit"
          disabled={sending || !value.trim() || disabled}
          className="btn-primary h-11 w-11 !p-0 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
