import React, { createContext, useContext, useEffect, useState } from 'react';
import type { UserProfile, Role } from '../types';
import toast from 'react-hot-toast';

interface AuthContextType {
  user: { uid: string; email: string | null; displayName: string | null; photoURL?: string | null } | null;
  profile: UserProfile | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  isAdmin: boolean;
  isTeamLeader: boolean;
  promoteToAdmin: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthContextType['user']>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Always support demo localStorage user for zero-config exploration
    const saved = localStorage.getItem('fest_demo_user');
    if (saved) {
      try {
        const p = JSON.parse(saved) as UserProfile;
        setUser({ uid: p.uid, email: p.email, displayName: p.displayName, photoURL: p.photoURL });
        setProfile(p);
      } catch { /* ignore */ }
    }
    setLoading(false);

    // Optional Firebase wiring
    (async () => {
      try {
        const { auth, googleProvider, db } = await import('../lib/firebase');
        const { onAuthStateChanged, signInWithPopup, signOut: fbSignOut } = await import('firebase/auth');
        const { doc, getDoc, setDoc } = await import('firebase/firestore');

        // Override sign-in methods when Firebase is available
        (window as any).__festAuth = { auth, googleProvider, db, onAuthStateChanged, signInWithPopup, fbSignOut, doc, getDoc, setDoc };

        onAuthStateChanged(auth, async (u) => {
          if (u) {
            setUser(u);
            try {
              const ref = doc(db, 'users', u.uid);
              const snap = await getDoc(ref);
              if (snap.exists()) {
                setProfile(snap.data() as UserProfile);
              } else {
                const newProfile: UserProfile = {
                  uid: u.uid,
                  email: u.email || '',
                  displayName: u.displayName || '',
                  role: 'public',
                  photoURL: u.photoURL || undefined,
                };
                await setDoc(ref, newProfile);
                setProfile(newProfile);
              }
            } catch {
              setProfile({
                uid: u.uid,
                email: u.email || '',
                displayName: u.displayName || '',
                role: 'public',
              });
            }
          }
        });
      } catch {
        // Firebase not available – pure demo mode
      }
    })();
  }, []);

  const signInWithGoogle = async () => {
    const fb = (window as any).__festAuth;
    if (fb?.auth) {
      try {
        await fb.signInWithPopup(fb.auth, fb.googleProvider);
        toast.success('Signed in successfully');
      } catch (e: any) {
        toast.error(e.message || 'Sign in failed');
      }
      return;
    }
    // Demo sign-in
    const demo: UserProfile = {
      uid: 'demo-user',
      email: 'demo@festival.local',
      displayName: 'Demo User',
      role: 'public',
    };
    localStorage.setItem('fest_demo_user', JSON.stringify(demo));
    setUser({ uid: demo.uid, email: demo.email, displayName: demo.displayName });
    setProfile(demo);
    toast.success('Signed in (demo mode)');
  };

  const signOut = async () => {
    const fb = (window as any).__festAuth;
    if (fb?.auth) {
      try {
        await fb.fbSignOut(fb.auth);
      } catch { /* ignore */ }
    }
    localStorage.removeItem('fest_demo_user');
    setUser(null);
    setProfile(null);
    toast.success('Signed out');
  };

  const promoteToAdmin = () => {
    if (!profile) return;
    const updated = { ...profile, role: 'admin' as Role };
    setProfile(updated);
    localStorage.setItem('fest_demo_user', JSON.stringify(updated));
    toast.success('Promoted to Admin (demo session)');
  };

  const isAdmin = profile?.role === 'admin';
  const isTeamLeader = profile?.role === 'team_leader';

  return (
    <AuthContext.Provider value={{ user, profile, loading, signInWithGoogle, signOut, isAdmin, isTeamLeader, promoteToAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
