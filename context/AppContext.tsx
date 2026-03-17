import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme as useSystemColorScheme } from 'react-native';

export type IssueUpdate = {
  text: string;
  createdAt: string;
};

export type Issue = {
  id: string;
  ticketNumber: string;
  roomName: string;
  device: string;
  note: string;
  reportedBy: string;
  status: 'open' | 'resolved';
  createdAt: string;
  lastUpdatedAt: number;
  updates: IssueUpdate[];
};

export type Toast = {
  message: string;
  type: 'success' | 'error';
};

type AppContextType = {
  colorScheme: 'light' | 'dark';
  toggleColorScheme: () => void;
  rooms: string[];
  addRoom: (name: string) => void;
  deleteRoom: (name: string) => { success: boolean; error?: string };
  issues: Issue[];
  addIssue: (roomName: string, device: string, note: string, reportedBy: string, ticketNumber: string) => void;
  resolveIssue: (id: string) => void;
  reopenIssue: (id: string) => void;
  addUpdate: (id: string, text: string) => void;
  getRoomStatus: (roomName: string) => 'ok' | 'issue';
  toast: Toast | null;
  showToast: (message: string, type?: 'success' | 'error') => void;
};

const AppContext = createContext<AppContextType | null>(null);

const STORAGE_KEYS = {
  rooms: '@rtc_rooms',
  issues: '@rtc_issues',
  colorScheme: '@rtc_colorscheme',
};

const DEFAULT_ROOMS = [
  'WW8', 'WW9', 'WW10', 'WW11', 'WW12', 'WW13', 'WW14', 'WW15', 'WW16', 'WW17', 'WW18', 'WW19',
  'C2',
  'C4', 'C5', 'C6', 'C7', 'C8', 'C9', 'C10', 'C11', 'C12', 'C13',
  'Painting & Drawing', 'Textiles', 'History of Art', '3D Art', 'Dark Room', 'Print Room',
  'Penny Cox Studio', 'VI1 Studio',
  'NW10', 'NW11', 'NW12', 'NW13', 'NW14', 'NW15', 'NW16', 'NW17', 'NW18k', 'NW19',
  'Phy1', 'Phy2', 'Phy3',
  'WLT', 'Physics Project Lab', 'Physics Prep Room',
  'Chem1', 'Chem2', 'Chem3',
  'JL', 'Chemistry Project Lab', 'Chemistry Prep Room',
  'Bio1', 'Bio2', 'Bio3', 'Bio4',
  'Biology Project Lab', 'Biology Prep Room',
  'DT Workshop', 'DT Studio',
  'SCN1', 'SCN2', 'SCN3', 'SCN4', 'SCN5', 'SCN6', 'SCN7', 'SCN8',
  'SCN11', 'SCN11A', 'SCN11B', 'SCN12', 'SCN12A', 'SCN12B',
  'L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7',
];

export const DEVICES = [
  'Projector',
  'PC / Desktop',
  'Monitor',
  'Smart Board',
  'Printer',
  'TV Screen',
  'Audio',
  'Internet / WiFi',
  'Other',
];

export function AppProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useSystemColorScheme();
  const [colorScheme, setColorScheme] = useState<'light' | 'dark'>(systemScheme ?? 'light');
  const [rooms, setRooms] = useState<string[]>([...DEFAULT_ROOMS]);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [toast, setToast] = useState<Toast | null>(null);
  const [loaded, setLoaded] = useState(false);

  // Load persisted data on startup
  useEffect(() => {
    async function load() {
      try {
        const [savedRooms, savedIssues, savedScheme] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.rooms),
          AsyncStorage.getItem(STORAGE_KEYS.issues),
          AsyncStorage.getItem(STORAGE_KEYS.colorScheme),
        ]);
        if (savedRooms) setRooms(JSON.parse(savedRooms));
        if (savedIssues) setIssues(JSON.parse(savedIssues));
        if (savedScheme) setColorScheme(savedScheme as 'light' | 'dark');
      } catch (_) {}
      setLoaded(true);
    }
    load();
  }, []);

  // Persist rooms whenever they change (after initial load)
  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEYS.rooms, JSON.stringify(rooms)).catch(() => {});
  }, [rooms, loaded]);

  // Persist issues whenever they change (after initial load)
  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEYS.issues, JSON.stringify(issues)).catch(() => {});
  }, [issues, loaded]);

  // Persist color scheme preference
  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEYS.colorScheme, colorScheme).catch(() => {});
  }, [colorScheme, loaded]);

  const toggleColorScheme = () => setColorScheme(prev => (prev === 'light' ? 'dark' : 'light'));

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const addRoom = (name: string) => {
    setRooms(prev => [...prev, name]);
  };

  const deleteRoom = (name: string): { success: boolean; error?: string } => {
    const hasOpenIssue = issues.some(i => i.roomName === name && i.status === 'open');
    if (hasOpenIssue) {
      return { success: false, error: `"${name}" has open issues and cannot be deleted.` };
    }
    setRooms(prev => prev.filter(r => r !== name));
    return { success: true };
  };

  const addIssue = (roomName: string, device: string, note: string, reportedBy: string, ticketNumber: string) => {
    const now = Date.now();
    setIssues(prev => [
      ...prev,
      {
        id: now.toString(),
        ticketNumber,
        roomName,
        device,
        note,
        reportedBy,
        status: 'open',
        createdAt: new Date(now).toLocaleString(),
        lastUpdatedAt: now,
        updates: [],
      },
    ]);
  };

  const resolveIssue = (id: string) => {
    setIssues(prev =>
      prev.map(issue =>
        issue.id === id ? { ...issue, status: 'resolved', lastUpdatedAt: Date.now() } : issue
      )
    );
  };

  const reopenIssue = (id: string) => {
    setIssues(prev =>
      prev.map(issue =>
        issue.id === id ? { ...issue, status: 'open', lastUpdatedAt: Date.now() } : issue
      )
    );
  };

  const addUpdate = (id: string, text: string) => {
    const now = Date.now();
    setIssues(prev =>
      prev.map(issue =>
        issue.id === id
          ? {
              ...issue,
              lastUpdatedAt: now,
              updates: [...issue.updates, { text, createdAt: new Date(now).toLocaleString() }],
            }
          : issue
      )
    );
  };

  const getRoomStatus = (roomName: string): 'ok' | 'issue' => {
    return issues.some(i => i.roomName === roomName && i.status === 'open') ? 'issue' : 'ok';
  };

  return (
    <AppContext.Provider
      value={{ colorScheme, toggleColorScheme, rooms, addRoom, deleteRoom, issues, addIssue, resolveIssue, reopenIssue, addUpdate, getRoomStatus, toast, showToast }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
