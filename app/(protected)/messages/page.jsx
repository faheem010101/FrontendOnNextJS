'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Send, Phone, MessageCircle, Search } from 'lucide-react';
import { messagesApi } from '@/services/api';
import { useTwilio } from '@/context/TwilioContext';
import { formatPhone, formatCallDate, toE164 } from '@/utils/format';
import Avatar from '@/components/Avatar';

export default function MessagesPage() {
  const router = useRouter();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const load = useCallback((showSpinner = false) => {
    if (showSpinner) setLoading(true);
    messagesApi
      .conversations()
      .then(setConversations)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load(true);
    const id = setInterval(() => load(false), 10000);
    return () => clearInterval(id);
  }, [load]);

  const filtered = conversations.filter((c) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      c.phone_number.toLowerCase().includes(q) ||
      c.contact?.name?.toLowerCase().includes(q) ||
      c.last_message?.body?.toLowerCase().includes(q)
    );
  });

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
          {loading ? (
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
                className="flex items-center gap-3 px-4 py-3 cursor-pointer border-b transition-colors hover:surface-tertiary"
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

      {/* Empty state */}
      <div className="flex-1 flex flex-col">
        <EmptyThread />
      </div>
    </div>
  );
}

function EmptyThread() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
      <div className="w-16 h-16 rounded-full surface-tertiary flex items-center justify-center mb-4">
        <MessageCircle className="w-7 h-7 text-faint" />
      </div>
      <h3 className="font-display font-semibold text-lg">Select a conversation</h3>
      <p className="text-sm text-muted mt-1">Pick one from the left, or start a new message.</p>
    </div>
  );
}
