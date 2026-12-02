import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  PRIMARY_ADMIN_EMAIL,
} from '../lib/firebase';
import { UserProfile } from '../types/rental';

interface AuthContextValue {
  user: User | null;
  userProfile: UserProfile | null;
  authReady: boolean;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (
    fullName: string,
    email: string,
    phone: string,
    password: string
  ) => Promise<{ verificationSent: boolean }>;
  sendResetPassword: (email: string) => Promise<void>;
  updateCustomerProfile: (fullName: string, phone: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function formatFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please sign in instead.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters long.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes before trying again.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed before completing login.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled in this Firebase project yet. Enable it under Firebase Console → Authentication → Sign-in method, or use Google Sign-In.';
    default:
      return error instanceof Error ? error.message : 'Authentication failed. Please try again.';
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const syncUserProfile = async (
    firebaseUser: User,
    fallbackFullName?: string,
    fallbackPhone?: string
  ): Promise<UserProfile> => {
    const userRef = doc(db, 'users', firebaseUser.uid);
    const adminRef = doc(db, 'admins', firebaseUser.uid);

    const isBootstrappedAdmin =
      firebaseUser.email?.toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase() &&
      firebaseUser.emailVerified;

    let hasAdminRecord = isBootstrappedAdmin;
    try {
      const adminSnap = await getDoc(adminRef);
      if (adminSnap.exists()) {
        hasAdminRecord = true;
      } else if (isBootstrappedAdmin) {
        await setDoc(adminRef, {
          uid: firebaseUser.uid,
          email: firebaseUser.email || PRIMARY_ADMIN_EMAIL,
          createdAt: serverTimestamp(),
        });
      }
    } catch {
      // Non-admins cannot read other admins docs; owner read on admins/{uid} is permitted, ignore otherwise
    }

    try {
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        const data = snap.data() as UserProfile;
        const resolvedRole = hasAdminRecord ? 'admin' : data.role;
        return { ...data, uid: firebaseUser.uid, role: resolvedRole };
      }

      const newProfile: UserProfile = {
        uid: firebaseUser.uid,
        fullName:
          fallbackFullName ||
          firebaseUser.displayName ||
          firebaseUser.email?.split('@')[0] ||
          'CarRent PK Customer',
        email: firebaseUser.email || '',
        phone: fallbackPhone || firebaseUser.phoneNumber || '',
        role: hasAdminRecord ? 'admin' : 'customer',
      };

      await setDoc(userRef, {
        ...newProfile,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      return newProfile;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${firebaseUser.uid}`);
    }
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          const profile = await syncUserProfile(firebaseUser);
          setUserProfile(profile);
        } catch (err) {
          console.error('Failed to load user profile:', err);
        }
      } else {
        setUserProfile(null);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const signInWithGoogle = async () => {
    const cred = await signInWithPopup(auth, googleProvider);
    const profile = await syncUserProfile(cred.user);
    setUserProfile(profile);
  };

  const signInWithEmail = async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    const profile = await syncUserProfile(cred.user);
    setUserProfile(profile);
  };

  const registerWithEmail = async (
    fullName: string,
    email: string,
    phone: string,
    password: string
  ): Promise<{ verificationSent: boolean }> => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(cred.user, { displayName: fullName.trim() });

    let verificationSent = false;
    try {
      await sendEmailVerification(cred.user);
      verificationSent = true;
    } catch {
      verificationSent = false;
    }

    const profile = await syncUserProfile(cred.user, fullName.trim(), phone.trim());
    setUserProfile(profile);
    return { verificationSent };
  };

  const sendResetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const updateCustomerProfile = async (fullName: string, phone: string) => {
    if (!user) throw new Error('Not signed in');
    const path = `users/${user.uid}`;
    try {
      await updateProfile(user, { displayName: fullName.trim() });
      await updateDoc(doc(db, 'users', user.uid), {
        fullName: fullName.trim().slice(0, 100),
        phone: phone.trim().slice(0, 30),
        updatedAt: serverTimestamp(),
      });
      setUserProfile((prev) =>
        prev ? { ...prev, fullName: fullName.trim(), phone: phone.trim() } : prev
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
    setUserProfile(null);
  };

  const isAdmin = Boolean(userProfile?.role === 'admin');

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        authReady,
        isAdmin,
        signInWithGoogle,
        signInWithEmail,
        registerWithEmail,
        sendResetPassword,
        updateCustomerProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
