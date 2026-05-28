import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useGetNotificationsQuery, useGetUnreadNotificationsCountQuery } from '../services/authService';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';

interface NotificationContextType {
  notifications: any[];
  unreadCount: number;
  refetchNotifications: () => void;
  updateNotificationReadStatus: (id: number, isRead: boolean) => void;
  removeNotification: (id: number) => void;
}

const defaultValue: NotificationContextType = {
  notifications: [],
  unreadCount: 0,
  refetchNotifications: () => {},
  updateNotificationReadStatus: () => {},
  removeNotification: () => {},
};

const NotificationContext = createContext<NotificationContextType>(defaultValue);

export const useNotification = () => useContext(NotificationContext);

interface NotificationProviderProps {
  children: ReactNode;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({ children }) => {
  const user = useSelector((state: RootState) => state.auth.user);
  const authToken = user?.auth_token;
  
  const { 
    data: notificationsData, 
    refetch: refetchNotifications 
  } = useGetNotificationsQuery(undefined, {
    skip: !authToken,
    refetchOnMountOrArgChange: true,
  });
  
  const { 
    data: countData,
    refetch: refetchCount
  } = useGetUnreadNotificationsCountQuery(undefined, {
    skip: !authToken,
    refetchOnMountOrArgChange: true,
  });

  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Update notifications when data changes
  useEffect(() => {
    if (Array.isArray(notificationsData)) {
      setNotifications(notificationsData);
    }
  }, [notificationsData]);

  // Update unread count when data changes
  useEffect(() => {
    if (countData?.unread_count !== undefined) {
      setUnreadCount(countData.unread_count);
    }
  }, [countData]);

  // Set up polling - only one instance for the entire app
  useEffect(() => {
    if (!authToken) return;

    const interval = setInterval(() => {
      refetchNotifications();
      refetchCount();
    }, 10000); // 10 seconds

    return () => clearInterval(interval); // Cleanup on unmount
  }, [authToken, refetchNotifications, refetchCount]);

  // Function to update notification read status locally (without waiting for API polling)
  const updateNotificationReadStatus = (id: number, isRead: boolean) => {
    // Update notifications state
    setNotifications(prevNotifications => 
      prevNotifications.map(notification => 
        notification.id === id 
          ? { ...notification, is_read: isRead } 
          : notification
      )
    );

    // Update unread count immediately
    const targetNotification = notifications.find(n => n.id === id);
    if (targetNotification) {
      // If status changed from unread to read, decrement count
      if (!targetNotification.is_read && isRead) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
      // If status changed from read to unread, increment count
      else if (targetNotification.is_read && !isRead) {
        setUnreadCount(prev => prev + 1);
      }
    }
  };

  // Function to remove notification locally
  const removeNotification = (id: number) => {
    // Check if the notification was unread before removing it
    const targetNotification = notifications.find(n => n.id === id);
    
    // Update notifications state by filtering out the removed notification
    setNotifications(prevNotifications => 
      prevNotifications.filter(notification => notification.id !== id)
    );
    
    // If the removed notification was unread, decrement the unread count
    if (targetNotification && !targetNotification.is_read) {
      setUnreadCount(prev => Math.max(0, prev - 1));
    }
  };

  return (
    <NotificationContext.Provider value={{ 
      notifications, 
      unreadCount, 
      refetchNotifications,
      updateNotificationReadStatus,
      removeNotification 
    }}>
      {children}
    </NotificationContext.Provider>
  );
}; 