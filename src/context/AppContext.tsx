import React, { createContext, useContext, useState, useEffect } from 'react';

export type UserRole = 'User' | 'Admin';

export interface User {
  username: string;
  role: UserRole;
  isLoggedIn: boolean;
}

export interface ScanItem {
  id: string;
  tool: 'Password Strength' | 'Malware Scanner' | 'Phishing Detector' | 'Packet Analyzer' | 'File Crypt';
  timestamp: string;
  target: string;
  result: string;
  status: 'Safe' | 'Suspicious' | 'Malware' | 'Warning' | 'Danger' | 'Success' | 'Fail';
}

export interface SecurityNotification {
  id: string;
  type: 'info' | 'warning' | 'danger' | 'success';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

interface AppContextType {
  user: User;
  login: (username: string, role: UserRole) => void;
  logout: () => void;
  activeView: string;
  setActiveView: (view: string) => void;
  bookmarks: string[];
  toggleBookmark: (toolId: string) => void;
  scanHistory: ScanItem[];
  addScanRecord: (record: Omit<ScanItem, 'id' | 'timestamp'>) => void;
  clearHistory: () => void;
  notifications: SecurityNotification[];
  addNotification: (type: SecurityNotification['type'], title: string, message: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User>(() => {
    const saved = localStorage.getItem('nexus_user');
    return saved ? JSON.parse(saved) : { username: 'Operator', role: 'User', isLoggedIn: false };
  });

  const [activeView, setActiveView] = useState<string>('home');
  
  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    const saved = localStorage.getItem('nexus_bookmarks');
    return saved ? JSON.parse(saved) : [];
  });

  const [scanHistory, setScanHistory] = useState<ScanItem[]>(() => {
    const saved = localStorage.getItem('nexus_history');
    if (saved) return JSON.parse(saved);
    // Seed some initial cybersecurity logs
    return [
      { id: '1', tool: 'Malware Scanner', timestamp: '2026-06-30 18:24', target: 'invoice_draft.pdf', result: 'Safe (98% confidence)', status: 'Safe' },
      { id: '2', tool: 'Phishing Detector', timestamp: '2026-06-30 19:10', target: 'http://secure-paypal-login-update.com', result: 'Danger: Flagged phishing indicators', status: 'Danger' },
      { id: '3', tool: 'Password Strength', timestamp: '2026-06-30 20:05', target: 'p@$$w0rd', result: 'Weak (Entropy: 24.1 bits)', status: 'Warning' }
    ];
  });

  const [notifications, setNotifications] = useState<SecurityNotification[]>(() => {
    const saved = localStorage.getItem('nexus_notifications');
    if (saved) return JSON.parse(saved);
    return [
      { id: '1', type: 'info', title: 'System Initialized', message: 'Nexus Cybersecurity platform loaded successfully.', timestamp: 'Just now', read: false },
      { id: '2', type: 'warning', title: 'Intrusion Attempt Blocked', message: 'Unusual SSH traffic detected from 198.51.100.42. Blocked by AI Firewall.', timestamp: '10 mins ago', read: false }
    ];
  });

  useEffect(() => {
    localStorage.setItem('nexus_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('nexus_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem('nexus_history', JSON.stringify(scanHistory));
  }, [scanHistory]);

  useEffect(() => {
    localStorage.setItem('nexus_notifications', JSON.stringify(notifications));
  }, [notifications]);

  const login = (username: string, role: UserRole) => {
    setUser({ username, role, isLoggedIn: true });
    addNotification('success', 'User Authenticated', `Welcome back, agent ${username} (${role}).`);
  };

  const logout = () => {
    setUser({ username: 'Operator', role: 'User', isLoggedIn: false });
    addNotification('info', 'Session Terminated', 'Logged out of secure console.');
  };

  const toggleBookmark = (toolId: string) => {
    setBookmarks(prev => 
      prev.includes(toolId) 
        ? prev.filter(id => id !== toolId) 
        : [...prev, toolId]
    );
  };

  const addScanRecord = (record: Omit<ScanItem, 'id' | 'timestamp'>) => {
    const now = new Date();
    const timestamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const newRecord: ScanItem = {
      ...record,
      id: Math.random().toString(36).substring(2, 9),
      timestamp
    };
    setScanHistory(prev => [newRecord, ...prev].slice(0, 100)); // Cap at 100 entries
  };

  const clearHistory = () => {
    setScanHistory([]);
  };

  const addNotification = (type: SecurityNotification['type'], title: string, message: string) => {
    const newNotif: SecurityNotification = {
      id: Math.random().toString(36).substring(2, 9),
      type,
      title,
      message,
      timestamp: 'Just now',
      read: false
    };
    setNotifications(prev => [newNotif, ...prev].slice(0, 20)); // Cap at 20 notifications
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  return (
    <AppContext.Provider value={{
      user,
      login,
      logout,
      activeView,
      setActiveView,
      bookmarks,
      toggleBookmark,
      scanHistory,
      addScanRecord,
      clearHistory,
      notifications,
      addNotification,
      markAllNotificationsRead,
      clearNotifications
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
