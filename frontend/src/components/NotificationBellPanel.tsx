import React, { useState, useEffect, useRef } from 'react';
import API_BASE_URL from '../api';
import { Activity, CheckCircle2 } from './Icons';

interface NotificationItem {
  id: number;
  appointmentCode?: string;
  eventType: string;
  title: string;
  messageEn: string;
  messageTe: string;
  read: boolean;
  createdAt: string;
}

interface NotificationBellPanelProps {
  token: string;
}

export const NotificationBellPanel: React.FC<NotificationBellPanelProps> = ({ token }) => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [lang, setLang] = useState<'EN' | 'TE'>('EN');
  const lastSeenIdRef = useRef<number | null>(null);

  const fetchNotifications = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const list: NotificationItem[] = await res.json();
        setNotifications(list);
        const unread = list.filter((n) => !n.read).length;
        setUnreadCount(unread);

        // Trigger free browser push notification for newly arrived unread items
        if (list.length > 0) {
          const newest = list[0];
          if (lastSeenIdRef.current !== null && newest.id > lastSeenIdRef.current && !newest.read) {
            if ('Notification' in window && Notification.permission === 'granted') {
              new Notification(newest.title, {
                body: lang === 'TE' ? newest.messageTe : newest.messageEn,
              });
            }
          }
          lastSeenIdRef.current = newest.id;
        }
      }
    } catch {
      // ignore polling errors
    }
  };

  useEffect(() => {
    if (!token) return;
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000);
    return () => clearInterval(interval);
  }, [token]);

  const requestPushPermission = async () => {
    if ('Notification' in window) {
      await Notification.requestPermission();
    }
  };

  const markRead = async (id: number) => {
    await fetch(`${API_BASE_URL}/api/admin/notifications/${id}/read`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
    });
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  const markAllRead = async () => {
    await fetch(`${API_BASE_URL}/api/admin/notifications/read-all`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
    });
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  return (
    <div className="relative">
      <button
        onClick={() => {
          setOpen(!open);
          if (!open) requestPushPermission();
        }}
        className="relative flex items-center gap-1.5 px-3 py-1.5 bg-teal-50 border border-teal-200 text-teal-800 rounded text-xs font-semibold hover:bg-teal-100"
      >
        <Activity className="w-3.5 h-3.5 text-teal-600" />
        Notifications
        {unreadCount > 0 && (
          <span className="ml-1 px-1.5 py-0.5 bg-red-600 text-white rounded-full text-[10px] font-bold">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-slate-200 z-50 overflow-hidden">
          <div className="p-3 bg-navy-900 text-white flex justify-between items-center">
            <span className="text-xs font-bold">Hospital Notifications (Free)</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setLang(lang === 'EN' ? 'TE' : 'EN')}
                className="px-2 py-0.5 bg-slate-700 hover:bg-slate-600 rounded text-[10px] font-semibold"
              >
                {lang === 'EN' ? 'తెలుగు' : 'English'}
              </button>
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="text-[10px] text-teal-300 hover:underline font-semibold"
                >
                  Mark all read
                </button>
              )}
            </div>
          </div>
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">No notifications yet.</div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => !n.read && markRead(n.id)}
                  className={`p-3 text-xs cursor-pointer transition ${
                    n.read ? 'bg-white text-slate-600' : 'bg-teal-50/50 text-navy-900 font-medium'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <span className="font-bold text-navy-900">{n.title}</span>
                    {!n.read && <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />}
                  </div>
                  <p className="mt-1 leading-relaxed">
                    {lang === 'TE' ? n.messageTe : n.messageEn}
                  </p>
                  <span className="block mt-1 text-[10px] text-slate-400">
                    {new Date(n.createdAt).toLocaleString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
