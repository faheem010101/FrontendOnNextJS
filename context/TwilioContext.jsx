'use client';

import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { callsApi } from '@/services/api';
import { useAuth } from './AuthContext';

const TwilioContext = createContext(null);

export function TwilioProvider({ children }) {
  const { user } = useAuth();
  const deviceRef = useRef(null);
  const [deviceReady, setDeviceReady] = useState(false);
  const [deviceError, setDeviceError] = useState(null);
  const [incomingCall, setIncomingCall] = useState(null);
  const [activeCall, setActiveCall] = useState(null);
  const [activeCallInfo, setActiveCallInfo] = useState(null);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    if (!user) return;

    let device;
    let cancelled = false;

    const setup = async () => {
      try {
        const { Device } = await import('@twilio/voice-sdk');
        const { token } = await callsApi.getToken();
        if (cancelled) return;

        device = new Device(token, {
          codecPreferences: ['opus', 'pcmu'],
          logLevel: 1,
        });

        device.on('registered', () => {
          if (!cancelled) setDeviceReady(true);
        });

        device.on('error', (err) => {
          console.error('[Twilio] Device error', err);
          if (!cancelled) setDeviceError(err.message || String(err));
        });

        device.on('incoming', (call) => {
          setIncomingCall(call);
          call.on('cancel', () => setIncomingCall(null));
          call.on('reject', () => setIncomingCall(null));
          call.on('disconnect', () => setIncomingCall(null));
        });

        device.on('tokenWillExpire', async () => {
          try {
            const { token: newToken } = await callsApi.getToken();
            device.updateToken(newToken);
          } catch (e) {
            console.error('[Twilio] Failed to refresh token', e);
          }
        });

        await device.register();
        deviceRef.current = device;
      } catch (err) {
        console.error('[Twilio] Setup failed', err);
        if (!cancelled) {
          setDeviceError(
            err.response?.data?.detail ||
              err.message ||
              'Failed to connect to Twilio. Check credentials in backend .env.'
          );
        }
      }
    };

    setup();

    return () => {
      cancelled = true;
      if (device) {
        try { device.destroy(); } catch (e) { /* ignore */ }
      }
      deviceRef.current = null;
      setDeviceReady(false);
    };
  }, [user]);

  const attachCallHandlers = useCallback((call, info) => {
    setActiveCall(call);
    setActiveCallInfo({ ...info, startedAt: Date.now(), connected: false });
    setMuted(false);

    call.on('accept', () => {
      setActiveCallInfo((prev) => (prev ? { ...prev, startedAt: Date.now(), connected: true } : prev));
    });
    call.on('disconnect', () => { setActiveCall(null); setActiveCallInfo(null); setMuted(false); });
    call.on('cancel', () => { setActiveCall(null); setActiveCallInfo(null); });
    call.on('reject', () => { setActiveCall(null); setActiveCallInfo(null); });
    call.on('error', (err) => { console.error('[Twilio] Call error', err); setActiveCall(null); setActiveCallInfo(null); });
  }, []);

  const makeCall = useCallback(async (toNumber) => {
    if (!deviceRef.current || !deviceReady) {
      throw new Error('Phone not ready. Try again in a moment.');
    }
    const call = await deviceRef.current.connect({ params: { To: toNumber } });
    attachCallHandlers(call, { number: toNumber, direction: 'outbound' });
    return call;
  }, [deviceReady, attachCallHandlers]);

  const acceptIncoming = useCallback(() => {
    if (!incomingCall) return;
    const from = incomingCall.parameters?.From || 'Unknown';
    attachCallHandlers(incomingCall, { number: from, direction: 'inbound' });
    incomingCall.accept();
    setIncomingCall(null);
  }, [incomingCall, attachCallHandlers]);

  const rejectIncoming = useCallback(() => {
    if (!incomingCall) return;
    incomingCall.reject();
    setIncomingCall(null);
  }, [incomingCall]);

  const hangup = useCallback(() => {
    if (activeCall) activeCall.disconnect();
  }, [activeCall]);

  const toggleMute = useCallback(() => {
    if (!activeCall) return;
    const next = !muted;
    activeCall.mute(next);
    setMuted(next);
  }, [activeCall, muted]);

  const sendDigit = useCallback((digit) => {
    if (activeCall) activeCall.sendDigits(digit);
  }, [activeCall]);

  const value = {
    deviceReady, deviceError, incomingCall, activeCall, activeCallInfo, muted,
    makeCall, acceptIncoming, rejectIncoming, hangup, toggleMute, sendDigit,
  };

  return <TwilioContext.Provider value={value}>{children}</TwilioContext.Provider>;
}

export const useTwilio = () => {
  const ctx = useContext(TwilioContext);
  if (!ctx) throw new Error('useTwilio must be used inside TwilioProvider');
  return ctx;
};
