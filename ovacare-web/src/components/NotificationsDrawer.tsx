import React, { useCallback, useEffect, useState } from 'react';
import { Bell, BellOff, Check, Loader2, X } from 'lucide-react';
import { notificationService } from '../services/notificationService';
import { useAuth } from '../store/AuthContext';
import { useToast } from '../store/ToastContext';
import { extractErrorMessage, formatDateTime } from '../utils/helpers';
import type { NotificationItem } from '../types';

interface NotificationsDrawerProps {
  open: boolean;
  onClose: () => void;
  onUnreadCountChange?: (count: number) => void;
}

export const NotificationsDrawer: React.FC<NotificationsDrawerProps> = ({
  open,
  onClose,
  onUnreadCountChange,
}) => {
  const { user } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadNotifications = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const res = await notificationService.getNotifications(user.id);
      if (res.status) {
        setItems(res.notifications || []);
        onUnreadCountChange?.((res.notifications || []).filter((n) => !n.is_read).length);
      } else {
        setError(res.message || 'Could not load notifications.');
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [user, onUnreadCountChange]);

  useEffect(() => {
    if (open) {
      void loadNotifications();
    }
  }, [open, loadNotifications]);

  const handleMarkRead = async (item: NotificationItem) => {
    if (item.is_read) return;
    setItems((prev) => {
      const next = prev.map((n) => (n.id === item.id ? { ...n, is_read: true } : n));
      onUnreadCountChange?.(next.filter((n) => !n.is_read).length);
      return next;
    });
    try {
      await notificationService.markAsRead(item.id);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to mark notification as read.'));
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1F1635]/35 backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl border-l border-[#EDE3FF]"
        onClick={(e) => e.stopPropagation()}
        aria-label="Notifications"
      >
        <div className="bg-ova-header flex items-center justify-between px-6 py-5 text-white">
          <div className="flex items-center gap-2.5">
            <Bell className="h-5 w-5" />
            <h2 className="text-lg font-bold">Notifications</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 hover:bg-white/20 transition cursor-pointer"
            aria-label="Close notifications"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF7FF]">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 text-[#7D52D9]">
              <Loader2 className="h-7 w-7 animate-spin" />
              <p className="mt-2 text-sm text-slate-500">Loading updates...</p>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              {error}
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center px-6">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F0E6FF] text-[#7D52D9]">
                <BellOff className="h-7 w-7" />
              </div>
              <p className="mt-3 text-sm font-semibold text-[#2E1959]">No notifications yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Appointment requests and status updates will appear here.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleMarkRead(item)}
                className={`w-full text-left rounded-2xl border p-4 transition cursor-pointer ${
                  item.is_read
                    ? 'bg-white border-[#EDE3FF]'
                    : 'bg-[#F3ECFF] border-[#C9B0FF] shadow-sm hover:bg-[#ECE0FF]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#2E1959] truncate">
                      {item.sender_name || (item.type === 'appointment_request' ? 'Patient' : 'Doctor')}
                    </p>
                    <p className="mt-1 text-sm text-slate-700 leading-snug">{item.message}</p>
                  </div>
                  {!item.is_read ? (
                    <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#A154FC]" />
                  ) : (
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  )}
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                  <span>{formatDateTime(item.created_at)}</span>
                  {!item.is_read && <span className="font-semibold text-[#7D52D9]">Click to mark read</span>}
                </div>
              </button>
            ))
          )}
        </div>
      </aside>
    </div>
  );
};
