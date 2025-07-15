
'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, sendPasswordResetEmail, type User as FirebaseUser } from 'firebase/auth';
import { doc, setDoc, getDoc, collection, writeBatch, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { getProjects, getNotifications, getUserById } from '@/app/actions';
import type { User, UserRole } from '@/lib/types';
import { Suffix } from '@/lib/types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string; user?: User }>;
  signUp: (email: string, password: string, userData: Omit<User, 'id' | 'email' | 'status'>) => Promise<{ success: boolean; error?: string; }>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userData = await getUserById(firebaseUser.uid);
        if (userData) {
            // Populate extra fields for convenience in layouts/wrappers
            const projects = await getProjects();
            const notifications = await getNotifications(userData.id);
            const userProjects = userData.role === 'Facilitator' 
                ? projects.filter(p => p.facilitatorId === userData.id) 
                : projects; // Admins/LGUs might see different sets, simplified for now
            
            const populatedUser: User = {
                ...userData,
                name: `${userData.firstName} ${userData.lastName}`,
                avatar: `https://ui-avatars.com/api/?name=${userData.firstName}+${userData.lastName}&background=3399CC&color=fff`,
                projects: userProjects,
                notifications: notifications,
            };
            setUser(populatedUser);
        } else {
            setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const userData = await getUserById(userCredential.user.uid);
      if (!userData) {
        throw new Error("User data not found in database.");
      }
      return { success: true, user: userData };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  };

  const signUp = async (email: string, password: string, userData: Omit<User, 'id' | 'email' | 'status'>) => {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const userId = userCredential.user.uid;

        const batch = writeBatch(db);

        // 1. Create user document in 'users' collection
        const userRef = doc(db, 'users', userId);
        const newUser: Omit<User, 'id'> = {
            ...userData,
            email,
            status: 'pending',
        };
        batch.set(userRef, newUser);

        // 2. Create a request in 'registration-requests' collection
        const requestRef = doc(collection(db, 'registration-requests'));
        const { lgu, headOfOffice, contactNo, address, jobRole } = newUser as any; // Cast to access properties
        batch.set(requestRef, {
            userId,
            email,
            role: newUser.role,
            status: 'pending',
            timestamp: serverTimestamp(),
            firstName: newUser.firstName,
            lastName: newUser.lastName,
            middleName: newUser.middleName,
            suffix: newUser.suffix,
            ...(newUser.role === 'LGU' && { lgu, headOfOffice, contactNo, address }),
            ...(newUser.role === 'Facilitator' && { jobRole }),
        });

        await batch.commit();

        return { success: true };
    } catch (error: any) {
        // Simple error handling
        let errorMessage = "An unknown error occurred.";
        if (error.code === 'auth/email-already-in-use') {
            errorMessage = 'This email address is already in use.';
        } else {
            errorMessage = error.message;
        }
        return { success: false, error: errorMessage };
    }
  };

  const logOut = async () => {
    await signOut(auth);
    setUser(null);
  };
  
  const sendPasswordReset = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  }

  const value = {
    user,
    loading,
    signIn,
    signUp,
    signOut: logOut,
    sendPasswordReset,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
