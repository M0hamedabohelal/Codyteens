import React, { useState, useRef, useEffect } from 'react';
import { useNotifications, AppNotification } from '../../context/NotificationContext';
import {
  Bell,
  Trophy,
  BookOpen,
  Code2,
  CheckCircle2,
  Trash2,
  Check,
  X,
  ExternalLink,
  Sparkles
} from 'lucide-react';

export interface NotificationPopoverProps {
  onNavigate: (path: string) => void;
}

export const NotificationPopover: React.FC<NotificationPopoverProps> = ({ onNavigate }) => {
  const { notifications, unreadCount, markAsRead, markAllAsRead, deleteNotification } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const filteredNotifications = notifications.filter(item => {
    if (filter === 'unread') return !item.read;
    return true;
  });

  const getNotificationIcon = (type: AppNotification['type']) => {
    switch (type) {
      case 'achievement':
        return (
          <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 border border-amber-200 dark:border-amber-800">
            <Trophy className="w-4 h-4" />
          </div>
        );
      case 'quiz':
        return (
          <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-200 dark:border-emerald-800">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        );
      case 'code':
        return (
          <div className="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0 border border-purple-200 dark:border-purple-800">
            <Code2 className="w-4 h-4" />
          </div>
        );
      case 'lesson':
        return (
          <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-brand-primary dark:text-sky-400 flex items-center justify-center shrink-0 border border-blue-200 dark:border-blue-800">
            <BookOpen className="w-4 h-4" />
          </div>
        );
      default:
        return (
          <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 border border-slate-200 dark:border-slate-700">
            <Bell className="w-4 h-4" />
          </div>
        );
    }
  };

  const handleItemClick = (item: AppNotification) => {
    markAsRead(item.id);
    if (item.link) {
      onNavigate(item.link);
      setIsOpen(false);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2.5 rounded-2xl bg-white dark:bg-slate-800 hover:bg-[#EEF4FF] dark:hover:bg-slate-700 text-[#475569] dark:text-slate-300 border border-[#DCE6FC] dark:border-slate-700 shadow-soft-sm transition-all cursor-pointer focus:outline-none"
        title="الإشعارات والتنبيهات"
        aria-label="الإشعارات والتنبيهات"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-[#315BEF] text-white text-[10px] font-black rounded-full flex items-center justify-center ring-2 ring-white dark:ring-slate-900 animate-pulse">
            {unreadCount > 9 ? '+9' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="absolute left-0 sm:left-auto sm:right-0 mt-2.5 w-[320px] sm:w-[380px] bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-[#DCE6FC] dark:border-slate-800 z-50 overflow-hidden animate-fade-in text-right">
          {/* Header */}
          <div className="p-4 border-b border-[#DCE6FC]/70 dark:border-slate-800 bg-[#F8FAFE] dark:bg-slate-900/60">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-xl bg-brand-primary text-white flex items-center justify-center text-xs">
                  <Bell className="w-4 h-4" />
                </span>
                <h3 className="text-sm font-black text-brand-navy dark:text-white">
                  الإشعارات والتنبيهات
                </h3>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EEF4FF] dark:bg-blue-950/80 text-[#315BEF] dark:text-blue-300 border border-[#DCE6FC] dark:border-blue-900">
                    {unreadCount} جديد
                  </span>
                )}
              </div>

              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="text-[11px] font-bold text-brand-primary hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Check className="w-3 h-3" />
                  <span>تحديد الكل كمقروء</span>
                </button>
              )}
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1.5 p-1 bg-white dark:bg-slate-800 rounded-xl border border-[#DCE6FC] dark:border-slate-700 text-xs font-bold">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`flex-1 py-1 px-2.5 rounded-lg transition-all cursor-pointer ${
                  filter === 'all'
                    ? 'bg-[#315BEF] text-white shadow-2xs'
                    : 'text-[#64748B] dark:text-slate-400 hover:text-brand-navy dark:hover:text-white'
                }`}
              >
                الكل ({notifications.length})
              </button>
              <button
                type="button"
                onClick={() => setFilter('unread')}
                className={`flex-1 py-1 px-2.5 rounded-lg transition-all cursor-pointer ${
                  filter === 'unread'
                    ? 'bg-[#315BEF] text-white shadow-2xs'
                    : 'text-[#64748B] dark:text-slate-400 hover:text-brand-navy dark:hover:text-white'
                }`}
              >
                غير المقروءة ({unreadCount})
              </button>
            </div>
          </div>

          {/* Notifications List */}
          <div className="max-h-[380px] overflow-y-auto divide-y divide-[#EEF3FC] dark:divide-slate-800">
            {filteredNotifications.length === 0 ? (
              <div className="py-10 px-4 text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <p className="text-xs font-bold text-brand-navy dark:text-slate-200">
                  {filter === 'unread' ? 'لا توجد إشعارات غير مقروءة' : 'لا توجد إشعارات حالياً'}
                </p>
                <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                  أنت مطلع على أحدث الدروس والتنبيهات أولاً بأول!
                </p>
              </div>
            ) : (
              filteredNotifications.map(item => (
                <div
                  key={item.id}
                  onClick={() => handleItemClick(item)}
                  className={`p-3.5 flex items-start gap-3 transition-colors cursor-pointer group hover:bg-[#EEF4FF]/50 dark:hover:bg-slate-800/60 relative ${
                    !item.read ? 'bg-blue-50/40 dark:bg-slate-800/40' : ''
                  }`}
                >
                  {/* Icon */}
                  {getNotificationIcon(item.type)}

                  {/* Content */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs font-black text-brand-navy dark:text-slate-100 truncate group-hover:text-brand-primary dark:group-hover:text-sky-400 transition-colors">
                        {item.title}
                      </h4>
                      <span className="text-[10px] text-[#64748B] dark:text-slate-400 font-medium shrink-0">
                        {item.time}
                      </span>
                    </div>

                    <p className="text-[11px] text-[#475569] dark:text-slate-300 leading-relaxed line-clamp-2">
                      {item.message}
                    </p>

                    {item.link && (
                      <div className="pt-1 flex items-center gap-1 text-[10px] font-bold text-brand-primary dark:text-sky-400">
                        <span>انتقل إلى المحتوى</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </div>
                    )}
                  </div>

                  {/* Unread dot indicator & delete button */}
                  <div className="flex flex-col items-center gap-2 pt-1 shrink-0">
                    {!item.read && (
                      <span className="w-2 h-2 rounded-full bg-[#315BEF] ring-2 ring-blue-200 dark:ring-blue-900" />
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNotification(item.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-500 transition-opacity p-1 rounded-lg"
                      title="حذف الإشعار"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

