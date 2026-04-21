'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { TwilioProvider } from '@/context/TwilioContext';
import Sidebar from '@/components/Sidebar';
import Dialer from '@/components/Dialer';
import IncomingCallModal from '@/components/IncomingCallModal';
import ActiveCallPanel from '@/components/ActiveCallPanel';

export default function ProtectedLayout({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [dialerOpen, setDialerOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div
          className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin"
          style={{ borderColor: 'rgb(var(--accent))', borderTopColor: 'transparent' }}
        />
      </div>
    );
  }

  if (!user) return null;

  return (
    <TwilioProvider>
      <div className="flex h-screen w-screen overflow-hidden">
        <Sidebar onOpenDialer={() => setDialerOpen(true)} />
        <main className="flex-1 flex flex-col overflow-hidden">{children}</main>
        {dialerOpen && <Dialer onClose={() => setDialerOpen(false)} />}
        <IncomingCallModal />
        <ActiveCallPanel />
      </div>
    </TwilioProvider>
  );
}
