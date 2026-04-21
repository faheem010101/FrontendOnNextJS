'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Inbox, Contact, Hash, MessageCircle, Calendar,
  Phone, Sun, Moon, LogOut, Settings, ChevronDown, ChevronRight,
} from 'lucide-react';
import { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useTwilio } from '@/context/TwilioContext';
import { callsApi } from '@/services/api';
import Avatar from './Avatar';
import { formatPhone } from '@/utils/format';
import { DUMMY_RECENTS } from '@/data/dummyData';

const NAV_ITEMS = [
  { to: '/inbox',     icon: Inbox,         label: 'Inbox',       showBadge: true },
  { to: '/contacts',  icon: Contact,        label: 'Contacts' },
  { to: '/channels',  icon: Hash,           label: 'All Channels' },
  { to: '/messages',  icon: MessageCircle,  label: 'Messages' },
  { to: '/scheduled', icon: Calendar,       label: 'Scheduled' },
];

export default function Sidebar({ onOpenDialer }) {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const { deviceReady, deviceError } = useTwilio();
  const pathname = usePathname();
  const router = useRouter();
  const [unread, setUnread] = useState(86);
  const [menuOpen, setMenuOpen] = useState(false);
  const [recentsOpen, setRecentsOpen] = useState(true);
  const menuRef = useRef(null);

  useEffect(() => {
    const fetchUnread = () =>
      callsApi.unreadCount().then((r) => setUnread(r.count)).catch(() => {});
    fetchUnread();
    const id = setInterval(fetchUnread, 15000);
    window.addEventListener('calls:read', fetchUnread);
    return () => {
      clearInterval(id);
      window.removeEventListener('calls:read', fetchUnread);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    window.addEventListener('mousedown', handler);
    return () => window.removeEventListener('mousedown', handler);
  }, [menuOpen]);

  const handleRecentClick = (recent) => {
    router.push(`/inbox?person=${encodeURIComponent(recent.phone)}&name=${encodeURIComponent(recent.name)}`);
  };

  return (
    <aside
      className="w-64 flex flex-col surface-secondary border-r border-default"
      style={{ borderColor: 'rgb(var(--border-primary))' }}
    >
      {/* Top brand bar */}
      <div
        className="h-16 px-4 flex items-center gap-3 border-b border-default"
        style={{ borderColor: 'rgb(var(--border-primary))' }}
      >
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: 'rgb(var(--accent))' }}
        >
          <Phone className="w-5 h-5 text-white" strokeWidth={2.5} />
        </div>
        <div className="min-w-0">
          <div className="font-display font-bold text-base truncate">Phone</div>
          <div className="text-xs text-muted truncate">{user?.name}</div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="px-3 pt-3 pb-2 flex gap-2">
        <button
          onClick={onOpenDialer}
          className="btn-primary flex-1 py-2 text-sm"
          title="New call"
        >
          <Phone className="w-4 h-4" />
          Call
        </button>
        <button
          onClick={() => router.push('/messages/new')}
          className="btn-ghost surface-tertiary flex-1 py-2 text-sm"
          title="New message"
        >
          <MessageCircle className="w-4 h-4" />
          Text
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-0.5">
        {NAV_ITEMS.map(({ to, icon: Icon, label, showBadge }) => {
          const isActive = pathname === to || (to !== '/' && pathname.startsWith(to));
          return (
            <Link
              key={to}
              href={to}
              className={`nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon className="w-5 h-5 flex-shrink-0" strokeWidth={2} />
              <span className="flex-1 truncate">{label}</span>
              {showBadge && unread > 0 && (
                <span
                  className="px-2 py-0.5 rounded-full text-xs font-semibold"
                  style={{ background: 'rgb(var(--accent-soft))', color: 'rgb(var(--accent))' }}
                >
                  {unread > 99 ? '99+' : unread}
                </span>
              )}
            </Link>
          );
        })}

        {/* Recents section */}
        <div className="pt-3">
          <button
            onClick={() => setRecentsOpen((o) => !o)}
            className="w-full flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-muted uppercase tracking-wider hover:text-primary transition-colors rounded-lg hover:surface-tertiary"
          >
            {recentsOpen
              ? <ChevronDown className="w-3.5 h-3.5" />
              : <ChevronRight className="w-3.5 h-3.5" />}
            Recents
          </button>

          {recentsOpen && (
            <div className="mt-1 space-y-0.5">
              {DUMMY_RECENTS.map((r) => (
                <button
                  key={r.id}
                  onClick={() => handleRecentClick(r)}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm hover:surface-tertiary transition-colors group"
                >
                  <Avatar name={r.name} seed={r.phone} size="xs" />
                  <span className="flex-1 truncate text-left text-muted group-hover:text-primary transition-colors">
                    {r.name}
                  </span>
                  {r.unread > 0 && (
                    <span
                      className="min-w-[18px] h-[18px] flex items-center justify-center rounded-full text-[10px] font-bold text-white"
                      style={{ background: 'rgb(var(--accent))' }}
                    >
                      {r.unread}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </nav>

      {/* Device status pill */}
      {deviceError ? (
        <div className="mx-3 mb-2 px-3 py-2 rounded-lg text-xs bg-red-500/10 text-red-500 border border-red-500/20">
          ⚠ Phone offline — check Twilio config
        </div>
      ) : (
        <div
          className="mx-3 mb-2 px-3 py-2 rounded-lg text-xs flex items-center gap-2"
          style={{ background: 'rgb(var(--bg-tertiary))' }}
        >
          <span className={`w-2 h-2 rounded-full ${deviceReady ? 'bg-green-500' : 'bg-amber-500'}`} />
          <span className="text-muted">{deviceReady ? 'Phone ready' : 'Connecting…'}</span>
        </div>
      )}

      {/* User menu footer */}
      <div
        className="p-3 border-t relative"
        style={{ borderColor: 'rgb(var(--border-primary))' }}
        ref={menuRef}
      >
        <button
          onClick={() => setMenuOpen((o) => !o)}
          className="w-full flex items-center gap-3 px-2 py-2 rounded-lg hover:surface-tertiary transition-colors"
          style={{ background: menuOpen ? 'rgb(var(--bg-tertiary))' : 'transparent' }}
        >
          <Avatar name={user?.name} seed={user?.email} size="sm" />
          <div className="min-w-0 flex-1 text-left">
            <div className="text-sm font-medium truncate">{user?.name}</div>
            <div className="text-xs text-muted truncate">
              {user?.phone_number ? formatPhone(user.phone_number) : user?.email}
            </div>
          </div>
          <ChevronDown className="w-4 h-4 text-faint" />
        </button>

        {menuOpen && (
          <div
            className="absolute bottom-16 left-3 right-3 rounded-xl shadow-2xl py-1.5 animate-slide-up"
            style={{ background: 'rgb(var(--bg-primary))', border: '1px solid rgb(var(--border-primary))' }}
          >
            <button
              onClick={() => { toggle(); setMenuOpen(false); }}
              className="w-full flex items-center gap-3 px-3 py-2.5 text-sm hover:surface-tertiary transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              {theme === 'dark' ? 'Light mode' : 'Dark mode'}
            </button>
            <button
              onClick={() => { router.push('/settings'); setMenuOpen(false); }}
              className="w-full flex items-center gap-3 px-3 py-2.5 text-sm hover:surface-tertiary transition-colors"
            >
              <Settings className="w-4 h-4" />
              Settings
            </button>
            <div className="h-px my-1" style={{ background: 'rgb(var(--border-primary))' }} />
            <button
              onClick={logout}
              className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-red-500 hover:surface-tertiary transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
