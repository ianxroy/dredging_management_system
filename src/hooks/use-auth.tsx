
'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, sendPasswordResetEmail, type User as FirebaseUser, getAuth } from 'firebase/auth';
import { doc, setDoc, getDoc, collection, writeBatch, serverTimestamp, deleteDoc, query, where, updateDoc } from 'firebase/firestore';
import { app, db } from '@/lib/firebase';
import { getProjects, getNotifications, getUserById, updateUserPresence } from '@/app/actions';
import type { User, UserRole, Region } from '@/lib/types';
import { Suffix } from '@/lib/types';

const auth = getAuth(app);

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string; user?: User }>;
  signUp: (email: string, password: string, userData: Omit<User, 'id' | 'email' | 'status'> & { password?: string }) => Promise<{ success: boolean; error?: string; }>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const populateUser = async (userData: User): Promise<User> => {
    let userProjects: Project[] = [];
    const notifications = await getNotifications(userData.id);

    if (userData.role === 'Admin') {
        const regionFilter = userData.region === 'National' ? undefined : userData.region;
        userProjects = await getProjects(regionFilter);
    } else if (userData.role === 'Facilitator') {
        const allProjects = await getProjects();
        userProjects = allProjects.filter(p => p.facilitatorId === userData.id);
    } else if (userData.role === 'LGU') {
        // This is a simplified filter. A robust implementation would link projects to the requesting LGU's ID.
        const allProjects = await getProjects();
        userProjects = allProjects.filter(p => p.location.includes(userData.lgu || ''));
    }
    
    return {
        ...userData,
        name: `${userData.firstName} ${userData.lastName}`,
        projects: userProjects,
        notifications: notifications,
    };
}


export const AuthProvider = ({ children }: { children: React.ReactNode; }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const firebaseUser = auth.currentUser;
    if (firebaseUser) {
        const userData = await getUserById(firebaseUser.uid);
        if (userData) {
            const populatedUser = await populateUser(userData);
            setUser(populatedUser);
        }
    }
  }, []);
  

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setLoading(true);
        const userData = await getUserById(firebaseUser.uid);
        if (userData) {
            if (userData.status === 'approved') {
                const populatedUser = await populateUser(userData);
                setUser(populatedUser);
                 await updateUserPresence(firebaseUser.uid, true);
            } else {
                // User is not approved, set minimal data
                setUser(userData);
            }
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
        // This case can happen if a user was created in Auth but their Firestore doc was deleted.
        throw new Error("User data not found in database. Please contact an administrator.");
      }

      // Set presence to online
      await updateUserPresence(userCredential.user.uid, true);

      // If user is approved, populate their projects/notifications
      if (userData.status === 'approved') {
          const populatedUser = await populateUser(userData);
          setUser(populatedUser);
          return { success: true, user: populatedUser };
      }

      // If user is pending or suspended, just set the basic user data.
      setUser(userData);
      return { success: true, user: userData };

    } catch (error: any) {
       if (error.code === 'auth/invalid-credential') {
            return { success: false, error: "Invalid email or password." };
       }
      return { success: false, error: error.message || "Login failed" };
    }
  };

  const signUp = async (email: string, password: string, userData: Omit<User, 'id' | 'email' | 'status'> & { password?: string }) => {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const userId = userCredential.user.uid;
        
        const { password: formPassword, ...userDataToSave } = userData;

        const isAutoApproved = userData.role === 'Admin';
        const status = isAutoApproved ? 'approved' : 'pending';

        // For Admin, we only create the user document.
        if (isAutoApproved) {
            const userRef = doc(db, 'users', userId);
            const newUser: Omit<User, 'id'> = {
                ...userDataToSave,
                id: userId,
                email,
                status,
                region: userData.region || 'National', // National admin by default
                isOnline: false,
                lastSeen: serverTimestamp() as any,
            };
            await setDoc(userRef, newUser);
        } else {
            // For LGU and Facilitator, we create a user doc and a registration request.
            const batch = writeBatch(db);

            const userRef = doc(db, 'users', userId);
            const newUser = {
                ...userDataToSave,
                email,
                status,
                region: userData.region,
                isOnline: false,
                lastSeen: serverTimestamp(),
            };
            batch.set(userRef, newUser);

            const requestRef = doc(collection(db, 'registration-requests'));
            const requestData: Record<string, any> = {
                userId,
                email,
                role: newUser.role,
                status: 'pending',
                region: newUser.region,
                timestamp: serverTimestamp(),
                firstName: newUser.firstName,
                lastName: newUser.lastName,
                middleName: newUser.middleName,
                suffix: newUser.suffix,
            };

            if (newUser.role === 'LGU') {
                requestData.lgu = (userData as any).lgu;
                requestData.headOfOffice = (userData as any).headOfOffice;
                requestData.contactNo = (userData as any).contactNo;
                requestData.address = (userData as any).address;
                requestData.province = (userData as any).province;
            } else if (newUser.role === 'Facilitator') {
                requestData.jobRole = (userData as any).jobRole;
            }

            batch.set(requestRef, requestData);
            await batch.commit();
        }

        return { success: true };
    } catch (error: any) {
        let errorMessage = "An unknown error occurred.";
        if (error.code === 'auth/email-already-in-use') {
            errorMessage = 'This email address is already in use.';
        } else {
            errorMessage = error.message || "Registration failed";
        }
        return { success: false, error: errorMessage };
    }
  };

  const logOut = async () => {
    if (user) {
        await updateUserPresence(user.id, false);
    }
    await signOut(auth);
    setUser(null);
  };
  
  const sendPasswordReset = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  const value = {
    user,
    loading,
    signIn,
    signUp,
    signOut: logOut,
    sendPasswordReset,
    refreshUser,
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
