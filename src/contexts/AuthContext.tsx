import React, { createContext, useContext, useEffect, useState } from 'react';
import { UserProfile, UserSubscription } from '../types';
import { getLocalUser, upsertLocalUser } from '../utils/storage';
import { apiClient, getStoredToken } from '../services/apiClient';

export interface AppUser {
  uid: string;
  email: string | null;
  displayName?: string | null;
  photoURL?: string | null;
}

interface AuthContextType {
  currentUser: AppUser | null;
  userProfile: UserProfile | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
  setCurrentUser: (user: AppUser | null) => void;
  setUserProfile: (profile: UserProfile | null) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  currentUser: null,
  userProfile: null,
  loading: true,
  refreshProfile: async () => {},
  setCurrentUser: () => {},
  setUserProfile: () => {},
  logout: () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const normalizeProfile = (user: AppUser, data: any): UserProfile => {
    const isSuperAdmin = user.email?.toLowerCase() === 'milhamyogaswara@gmail.com';
    const role = isSuperAdmin ? 'admin' : (data?.role || 'user');
    const accountStatus = isSuperAdmin ? 'active' : (data?.accountStatus || 'pending');

    const defaultSubscription: UserSubscription = {
      plan: isSuperAdmin ? 'ENTERPRISE' : (data?.subscription?.plan || 'FREE'),
      status: isSuperAdmin ? 'ACTIVE' : (data?.subscription?.status || (accountStatus === 'active' ? 'ACTIVE' : 'PENDING')),
      maxAgents: isSuperAdmin ? 100 : (data?.subscription?.maxAgents || 1),
      maxTokens: isSuperAdmin ? 10000000 : (data?.subscription?.maxTokens || 10000),
      tokensUsed: data?.subscription?.tokensUsed || 0,
      features: {
        customEndpoints: true,
        priorityTraining: isSuperAdmin,
        unlimitedMemory: isSuperAdmin,
        exportIntegration: true,
      },
      startDate: data?.subscription?.startDate || new Date().toISOString(),
      expiresAt: data?.subscription?.expiresAt || null,
      authorizedBy: data?.subscription?.authorizedBy || (isSuperAdmin ? 'System Admin' : ''),
      authorizedAt: data?.subscription?.authorizedAt || (isSuperAdmin ? new Date().toISOString() : ''),
      notes: data?.subscription?.notes || '',
    };

    return {
      id: user.uid,
      name: data?.name || data?.displayName || user.displayName || user.email?.split('@')[0] || 'User',
      email: user.email || '',
      avatarUrl: data?.avatarUrl || data?.photoURL || user.photoURL || '',
      role,
      accountStatus,
      subscription: data?.subscription || defaultSubscription,
      createdAt: data?.createdAt,
      lastLoginAt: data?.lastLoginAt,
      company: data?.company || '',
      industry: data?.industry || '',
      products: data?.products || '',
      targetMarket: data?.targetMarket || '',
      website: data?.website || '',
      primaryWork: data?.primaryWork || '',
      addressStyle: data?.addressStyle || 'Bapak/Ibu',
      communicationPref: data?.communicationPref || 'BALANCED',
      responseStyles: data?.responseStyles || [],
      appLanguage: data?.appLanguage || 'ID',
      appTheme: data?.appTheme || 'dark',
    };
  };

  const logout = () => {
    apiClient.logout();
    setCurrentUser(null);
    setUserProfile(null);
    try {
      localStorage.removeItem('hermes_active_user');
    } catch {}
  };

  const refreshProfile = async () => {
    if (currentUser) {
      try {
        const profile = await apiClient.getUserProfile();
        if (profile) {
          const normalized = normalizeProfile(currentUser, profile);
          setUserProfile(normalized);
          upsertLocalUser(normalized);
        }
      } catch (e) {
        console.warn('refreshProfile error:', e);
      }
    }
  };

  useEffect(() => {
    let mounted = true;

    async function initSession() {
      const token = getStoredToken();
      if (!token) {
        if (mounted) setLoading(false);
        return;
      }

      try {
        // Fetch current user profile using the stored token from Cloud SQL
        const profile = await apiClient.getUserProfile();
        if (profile && mounted) {
          const user: AppUser = {
            uid: profile.id,
            email: profile.email || null,
            displayName: profile.name,
            photoURL: profile.avatarUrl,
          };
          setCurrentUser(user);
          const normalized = normalizeProfile(user, profile);
          setUserProfile(normalized);
          upsertLocalUser(normalized);
        }
      } catch (err) {
        console.warn('Failed to restore session token:', err);
        // Fallback to local user if cached
        const cachedUserRaw = localStorage.getItem('hermes_active_user');
        if (cachedUserRaw) {
          try {
            const cachedUser = JSON.parse(cachedUserRaw) as AppUser;
            if (cachedUser && mounted) {
              const localCached = getLocalUser(cachedUser.uid);
              setCurrentUser(cachedUser);
              if (localCached) {
                setUserProfile(normalizeProfile(cachedUser, localCached));
              }
            }
          } catch {}
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    initSession();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <AuthContext.Provider value={{ currentUser, userProfile, loading, refreshProfile, setCurrentUser, setUserProfile, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
