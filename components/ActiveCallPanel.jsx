'use client';

import { useEffect, useState } from 'react';
import { Phone, PhoneOff, Mic, MicOff, Grid3x3 } from 'lucide-react';
import { useTwilio } from '@/context/TwilioContext';
import { formatPhone, formatDuration } from '@/utils/format';
import Avatar from './Avatar';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

export default function ActiveCallPanel() {
  const { activeCall, activeCallInfo, muted, toggleMute, hangup, sendDigit } = useTwilio();
  const [elapsed, setElapsed] = useState(0);
  const [showKeypad, setShowKeypad] = useState(false);

  useEffect(() => {
    if (!activeCallInfo?.connected) {
      setElapsed(0);
      return;
    }
    const id = setInterval(() => {
      setElapsed(Math.floor((Date.now() - activeCallInfo.startedAt) / 1000));
    }, 1000);
    return () => clearInterval(id);
  }, [activeCallInfo]);

  if (!activeCall || !activeCallInfo) return null;

  const { number, direction, connected } = activeCallInfo;
  const statusLabel = !connected
    ? direction === 'outbound' ? 'Calling…' : 'Connecting…'
    : formatDuration(elapsed);

  return (
    <div
      className="fixed bottom-6 right-6 w-80 rounded-2xl shadow-2xl z-40 overflow-hidden animate-slide-up"
      style={{ background: 'rgb(var(--bg-primary))', border: '1px solid rgb(var(--border-primary))' }}
    >
      <div className="p-5 text-center" style={{ background: 'rgb(var(--bg-secondary))' }}>
        <Avatar name={number} seed={number} size="2xl" className="mx-auto mb-3" />
        <div className="font-display font-semibold text-lg">{formatPhone(number)}</div>
        <div className="text-xs text-muted uppercase tracking-wider mt-1">
          {direction === 'inbound' ? 'Incoming call' : 'On call'} · {statusLabel}
        </div>
      </div>

      <div className="p-4 flex items-center justify-around">
        <button
          onClick={toggleMute}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
            muted ? 'bg-red-500 text-white' : 'surface-tertiary hover:opacity-80'
          }`}
          title={muted ? 'Unmute' : 'Mute'}
        >
          {muted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        <button
          onClick={() => setShowKeypad((s) => !s)}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
            showKeypad ? 'bg-brand-600 text-white' : 'surface-tertiary hover:opacity-80'
          }`}
          title="Keypad"
        >
          <Grid3x3 className="w-5 h-5" />
        </button>

        <button
          onClick={hangup}
          className="w-14 h-14 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center shadow-lg shadow-red-500/30 active:scale-95 transition-all"
          title="Hang up"
        >
          <PhoneOff className="w-6 h-6 text-white" />
        </button>
      </div>

      {showKeypad && (
        <div
          className="border-t grid grid-cols-3 gap-2 p-4"
          style={{ borderColor: 'rgb(var(--border-primary))', background: 'rgb(var(--bg-secondary))' }}
        >
          {KEYS.map((k) => (
            <button
              key={k}
              onClick={() => sendDigit(k)}
              className="py-3 rounded-lg surface-tertiary hover:opacity-80 active:scale-95 font-display font-semibold text-lg transition-all"
            >
              {k}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
