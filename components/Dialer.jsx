'use client';

import { useState, useEffect } from 'react';
import { X, Phone, Delete } from 'lucide-react';
import { useTwilio } from '@/context/TwilioContext';
import { toE164, formatPhone } from '@/utils/format';

const KEYS = [
  ['1', ''],
  ['2', 'ABC'],
  ['3', 'DEF'],
  ['4', 'GHI'],
  ['5', 'JKL'],
  ['6', 'MNO'],
  ['7', 'PQRS'],
  ['8', 'TUV'],
  ['9', 'WXYZ'],
  ['*', ''],
  ['0', '+'],
  ['#', ''],
];

export default function Dialer({ onClose, defaultNumber = '' }) {
  const [number, setNumber] = useState(defaultNumber);
  const [error, setError] = useState(null);
  const { makeCall, deviceReady } = useTwilio();

  useEffect(() => {
    const handler = (e) => {
      if (/[0-9*#+]/.test(e.key)) {
        setNumber((n) => n + e.key);
      } else if (e.key === 'Backspace') {
        setNumber((n) => n.slice(0, -1));
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleCall = async () => {
    setError(null);
    try {
      const e164 = toE164(number);
      await makeCall(e164);
      onClose();
    } catch (e) {
      setError(e.message || 'Call failed');
    }
  };

  const pressKey = (k) => {
    setNumber((n) => n + k);
    setError(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center animate-fade-in"
      style={{ background: 'rgb(0 0 0 / 0.6)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md mx-4 rounded-2xl p-6 animate-slide-up"
        style={{ background: 'rgb(var(--bg-primary))', border: '1px solid rgb(var(--border-primary))' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-xs uppercase tracking-wider text-faint font-semibold">New call</div>
            <div className="text-sm text-muted mt-0.5">{deviceReady ? 'Ready to dial' : 'Connecting…'}</div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full surface-tertiary flex items-center justify-center hover:opacity-80 transition-opacity"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="text-center py-6 min-h-[80px]">
          {number ? (
            <div className="text-3xl font-display font-semibold tracking-wide break-all">
              {formatPhone(number) || number}
            </div>
          ) : (
            <div className="text-2xl text-faint font-light">Enter a number</div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-3 mb-6">
          {KEYS.map(([digit, letters]) => (
            <button
              key={digit}
              onClick={() => pressKey(digit)}
              className="aspect-square rounded-full surface-tertiary hover:opacity-80 active:scale-95 transition-all flex flex-col items-center justify-center"
            >
              <div className="text-2xl font-display font-semibold">{digit}</div>
              {letters && <div className="text-[10px] text-faint tracking-wider mt-0.5">{letters}</div>}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-4 px-3 py-2 rounded-lg text-sm bg-red-500/10 text-red-500 border border-red-500/20">
            {error}
          </div>
        )}

        <div className="flex items-center justify-center gap-6">
          <button
            onClick={() => setNumber((n) => n.slice(0, -1))}
            disabled={!number}
            className="w-12 h-12 rounded-full surface-tertiary flex items-center justify-center hover:opacity-80 disabled:opacity-30 transition-opacity"
          >
            <Delete className="w-5 h-5" />
          </button>

          <button
            onClick={handleCall}
            disabled={!number || !deviceReady}
            className="w-16 h-16 rounded-full bg-green-500 hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center shadow-lg shadow-green-500/30 active:scale-95 transition-all"
          >
            <Phone className="w-7 h-7 text-white" fill="white" />
          </button>

          <div className="w-12" />
        </div>
      </div>
    </div>
  );
}
