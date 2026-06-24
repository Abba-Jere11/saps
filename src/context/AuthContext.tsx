import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, User, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { DEMO_MODE } from '@/lib/config';
import { getDemoUserByEmail, getDemoUserByRole } from '@/lib/mock/demoUsers';
import { AppUserProfile, getUserProfile, setUserProfile, AppRole } from '@/lib/repositories/users';

const DEMO_SESSION_KEY = 'saps_demo_user_uid';

interface AuthContextType {
  user: User | null;
  profile: AppUserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string; data?: AppUserProfile }>;
  demoLoginAsRole: (role: AppRole) => Promise<{ success: boolean; error?: string; data?: AppUserProfile }>;
  signup: (data: { name: string; staffId: string; email: string; password: string; role: AppRole; department: string }) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
  isDemoMode: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function toMinimalUser(profile: AppUserProfile): User {
  return { uid: profile.uid, email: profile.email } as User;
}

async function restoreDemoSession(
  setUser: (u: User | null) => void,
  setProfile: (p: AppUserProfile | null) => void,
  setLoading: (v: boolean) => void
) {
  const uid = sessionStorage.getItem(DEMO_SESSION_KEY);
  if (!uid) {
    setLoading(false);
    return;
  }
  try {
    const p = await getUserProfile(uid);
    if (p) {
      setUser(toMinimalUser(p));
      setProfile(p);
    } else {
      sessionStorage.removeItem(DEMO_SESSION_KEY);
    }
  } catch (error) {
    console.error('Error restoring demo session:', error);
  } finally {
    setLoading(false);
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AppUserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (DEMO_MODE) {
      restoreDemoSession(setUser, setProfile, setLoading);
      return;
    }

    const unsub = onAuthStateChanged(auth!, async (u) => {
      setUser(u);

      if (u) {
        try {
          const p = await getUserProfile(u.uid);
          setProfile(p);
        } catch (error) {
          console.error('Error fetching profile:', error);
          setProfile(null);
        }
      } else {
        setProfile(null);
      }

      setLoading(false);
    });
    return () => unsub();
  }, []);

  const applyDemoUser = (demoUser: AppUserProfile) => {
    sessionStorage.setItem(DEMO_SESSION_KEY, demoUser.uid);
    setUser(toMinimalUser(demoUser));
    setProfile(demoUser);
    return { success: true as const, data: demoUser };
  };

  const demoLoginAsRole = async (role: AppRole) => {
    try {
      const demoUser = getDemoUserByRole(role);
      return applyDemoUser(demoUser);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Demo login failed';
      return { success: false as const, error: message };
    }
  };

  const login = async (email: string, password: string) => {
    if (DEMO_MODE) {
      const demoUser = getDemoUserByEmail(email);
      if (!demoUser || password !== 'demo') {
        return {
          success: false,
          error: 'Demo mode: use quick login below, or email + password "demo".',
        };
      }
      return applyDemoUser(demoUser);
    }

    try {
      const cred = await signInWithEmailAndPassword(auth!, email, password);
      const userProfile = await getUserProfile(cred.user.uid);
      setProfile(userProfile);
      return { success: true, data: userProfile ?? undefined };
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Login failed';
      return { success: false, error: message };
    }
  };

  const signup = async (data: {
    name: string;
    staffId: string;
    email: string;
    password: string;
    role: AppRole;
    department: string;
  }) => {
    if (DEMO_MODE) {
      return { success: false, error: 'Sign up is disabled in demo mode. Use the login page quick-access buttons.' };
    }

    try {
      const cred = await createUserWithEmailAndPassword(auth!, data.email, data.password);
      const newProfile: AppUserProfile = {
        uid: cred.user.uid,
        name: data.name,
        staffId: data.staffId,
        email: data.email,
        role: data.role,
        department: data.department,
        createdAt: Date.now(),
      };

      await setUserProfile(newProfile);
      setProfile(newProfile);
      return { success: true };
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Sign up failed';
      return { success: false, error: message };
    }
  };

  const logout = async () => {
    if (DEMO_MODE) {
      sessionStorage.removeItem(DEMO_SESSION_KEY);
      setProfile(null);
      setUser(null);
      return;
    }
    await signOut(auth!);
    setProfile(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        login,
        demoLoginAsRole,
        signup,
        logout,
        isAuthenticated: !!user,
        isDemoMode: DEMO_MODE,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
