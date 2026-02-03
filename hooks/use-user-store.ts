import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Privacy settings type
export interface PrivacySettings {
  dataEncryption: boolean;
  cloudSync: boolean;
  locationServices: boolean;
  shareAnonymizedData: boolean;
  notificationSettings: {
    email: boolean;
    push: boolean;
    sms: boolean;
  };
}

// User preferences type
export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  fontSize: number;
  language: string;
  notifications: PrivacySettings['notificationSettings'];
  defaultView: 'chat' | 'tasks' | 'learning' | 'brainstorm' | 'wellness';
}

// User profile type
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  goals?: string[];
  learningStyle?: 'visual' | 'auditory' | 'kinesthetic';
  timezone?: string;
}

// Store state type
interface UserStore {
  profile: UserProfile | null;
  preferences: UserPreferences;
  privacySettings: PrivacySettings;
  mood: 'happy' | 'calm' | 'neutral' | 'anxious' | 'sad';
  isAuthenticated: boolean;
  
  // Actions
  setProfile: (profile: UserProfile) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  updatePreferences: (updates: Partial<UserPreferences>) => void;
  updatePrivacySettings: (updates: Partial<PrivacySettings>) => void;
  setMood: (mood: 'happy' | 'calm' | 'neutral' | 'anxious' | 'sad') => void;
  login: (userData: UserProfile) => void;
  logout: () => void;
}

// Default user preferences
const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'system',
  fontSize: 1,
  language: 'en',
  notifications: {
    email: true,
    push: true,
    sms: false
  },
  defaultView: 'chat'
};

// Default privacy settings
const DEFAULT_PRIVACY_SETTINGS: PrivacySettings = {
  dataEncryption: true,
  cloudSync: true,
  locationServices: true,
  shareAnonymizedData: false,
  notificationSettings: {
    email: true,
    push: true,
    sms: false
  }
};

// Create user store with persistence
export const useUserStore = create<UserStore>()(
  persist(
    (set) => ({
      // Initial state
      profile: null,
      preferences: DEFAULT_PREFERENCES,
      privacySettings: DEFAULT_PRIVACY_SETTINGS,
      mood: 'neutral',
      isAuthenticated: false,
      
      // Actions
      setProfile: (profile) => set({ profile, isAuthenticated: true }),
      
      updateProfile: (updates) => set((state) => ({
        profile: state.profile ? { ...state.profile, ...updates } : null
      })),
      
      updatePreferences: (updates) => set((state) => ({
        preferences: { ...state.preferences, ...updates }
      })),
      
      updatePrivacySettings: (updates) => set((state) => ({
        privacySettings: { ...state.privacySettings, ...updates }
      })),
      
      setMood: (mood) => set({ mood }),
      
      login: (userData) => set({ 
        profile: userData, 
        isAuthenticated: true 
      }),
      
      logout: () => set({ 
        profile: null, 
        isAuthenticated: false,
        preferences: DEFAULT_PREFERENCES,
        privacySettings: DEFAULT_PRIVACY_SETTINGS,
        mood: 'neutral'
      })
    }),
    {
      name: 'user-storage',
      partialize: (state) => ({
        profile: state.profile,
        preferences: state.preferences,
        privacySettings: state.privacySettings,
        mood: state.mood,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
);