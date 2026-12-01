'use client';

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { logger } from '@/shared/lib/logger';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'quiz' | 'lesson' | 'code' | 'achievement' | 'system';
  link?: string;
}

interface NotificationContextType {
  notifications: AppNotification[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: string) => void;
  addNotification: (notification: Omit<AppNotification, 'id' | 'time' | 'read'>) => void;
  clearAll: () => void;
}

const defaultNotifications: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'إنجاز متميز! ',
    message: 'حصلت على 100% في اختبار الوحدة الأولى: أساسيات نظم المعلومات.',
    time: 'منذ 15 دقيقة',
    read: false,
    type: 'achievement',
    link: '/progress',
  },
  {
    id: 'notif-2',
    title: 'درس جديد متاح ',
    message: 'تم فتح الدرس التالي: مبادئ التفكير الحوسبي وحل المشكلات.',
    time: 'منذ ساعتين',
    read: false,
    type: 'lesson',
    link: '/curriculum',
  },
  {
    id: 'notif-3',
    title: 'تطبيق برمجي عملي ',
    message: 'تم إضافة تمارين تفاعلية جديدة في مسار لغة Python: الشروط والحلقات التكرارية.',
    time: 'منذ يوم',
    read: false,
    type: 'code',
    link: '/programming',
  },
  {
    id: 'notif-4',
    title: 'تحديث بنك الأسئلة التفاعلي',
    message:
      'تمت إضافة أسئلة مراجعة وتقييم فوري لوحدات المنهج لمساعدتك في الاستعداد لامتحانات التابلت.',
    time: 'منذ يومين',
    read: true,
    type: 'lesson',
    link: '/curriculum',
  },
  {
    id: 'notif-5',
    title: 'مرحباً بك في CodyTeens ',
    message: 'ابدأ رحلتك التعليمية في منهج الحاسب الآلي والبرمجة لطلاب الثانوية العامة.',
    time: 'منذ 3 أيام',
    read: true,
    type: 'system',
    link: '/dashboard',
  },
];

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<AppNotification[]>(defaultNotifications);
  const isHydratedRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const saved = localStorage.getItem('egypt_edu_notifications');
      if (saved) {
        setNotifications(JSON.parse(saved));
      }
    } catch (e) {
      logger.error('Failed to parse notifications', e);
    } finally {
      isHydratedRef.current = true;
    }
  }, []);

  useEffect(() => {
    if (!isHydratedRef.current || typeof window === 'undefined') return;
    try {
      localStorage.setItem('egypt_edu_notifications', JSON.stringify(notifications));
    } catch (e) {
      logger.error('Failed to save notifications', e);
    }
  }, [notifications]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const addNotification = (notificationData: Omit<AppNotification, 'id' | 'time' | 'read'>) => {
    const newNotif: AppNotification = {
      ...notificationData,
      id: `notif-${Date.now()}`,
      time: 'الآن',
      read: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const clearAll = () => {
    setNotifications([]);
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        addNotification,
        clearAll,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

const defaultNotificationContextValue: NotificationContextType = {
  notifications: defaultNotifications,
  unreadCount: 0,
  markAsRead: () => {},
  markAllAsRead: () => {},
  deleteNotification: () => {},
  addNotification: () => {},
  clearAll: () => {},
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  return context || defaultNotificationContextValue;
};

export default NotificationProvider;
