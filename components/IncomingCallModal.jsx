'use client';

import { Phone, PhoneOff } from 'lucide-react';
import { useTwilio } from '@/context/TwilioContext';
import { formatPhone } from '@/utils/format';
import Avatar from './Avatar';

export default function IncomingCallModal() {
  const { incomingCall, acceptIncoming, rejectIncoming } = useTwilio();

  if (!incomingCall) return null;

  const from = incomingCall.parameters?.From || 'Unknown caller';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center animate-fade-in"
      style={{ background: 'rgb(0 0 0 / 0.85)' }}
    >
      <div className="text-center px-8">
        <div className="text-sm uppercase tracking-widest text-white/60 mb-2">Incoming call</div>

        <div className="relative inline-block mb-8">
          <span className="absolute inset-0 rounded-full bg-brand-500/40 animate-pulse-ring" />
          <span
            className="absolute inset-0 rounded-full bg-brand-500/40 animate-pulse-ring"
            style={{ animationDelay: '0.5s' }}
          />
          <Avatar name={from} seed={from} size="2xl" className="relative z-10 !w-28 !h-28 !text-3xl" />
        </div>

        <div className="text-white text-2xl font-display font-semibold mb-2">{formatPhone(from)}</div>
        <div className="text-white/50 mb-12">calling your Twilio number</div>

        <div className="flex items-center justify-center gap-16">
          <div className="text-center">
            <button
              onClick={rejectIncoming}
              className="w-16 h-16 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center shadow-lg shadow-red-500/30 active:scale-95 transition-all"
            >
              <PhoneOff className="w-7 h-7 text-white" />
            </button>
            <div className="text-white/70 text-sm mt-2">Decline</div>
          </div>
          <div className="text-center">
            <button
              onClick={acceptIncoming}
              className="w-16 h-16 rounded-full bg-green-500 hover:bg-green-600 flex items-center justify-center shadow-lg shadow-green-500/40 active:scale-95 transition-all"
            >
              <Phone className="w-7 h-7 text-white" fill="white" />
            </button>
            <div className="text-white/70 text-sm mt-2">Accept</div>
          </div>
        </div>
      </div>
    </div>
  );
}
