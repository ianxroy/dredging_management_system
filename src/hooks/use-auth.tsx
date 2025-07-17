
'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, sendPasswordResetEmail, type User as FirebaseUser, getAuth } from 'firebase/auth';
import { doc, setDoc, getDoc, collection, writeBatch, serverTimestamp, deleteDoc } from 'firebase/firestore';
import { app, db } from '@/lib/firebase';
import { getProjects, getNotifications, getUserById } from '@/app/actions';
import type { User, UserRole } from '@/lib/types';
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
    const projects = await getProjects();
    const notifications = await getNotifications(userData.id);
    const userProjects = userData.role === 'Facilitator' 
        ? projects.filter(p => p.facilitatorId === userData.id) 
        : projects;
    
    return {
        ...userData,
        name: `${userData.firstName} ${userData.lastName}`,
        // avatar is now a direct URL from storage, fallback is handled in component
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
  
  const ensureAdminExists = async () => {
    const adminId = 'user-admin-01';
    const adminRef = doc(db, 'users', adminId);
    const adminDoc = await getDoc(adminRef);

    if (!adminDoc.exists()) {
      console.log("Default admin not found, creating one...");
      const adminEmail = "admin@dms.com";
      const adminPassword = "password123"; 

      try {
        const userCredential = await createUserWithEmailAndPassword(auth, adminEmail, adminPassword);
        const adminData: User = {
          id: userCredential.user.uid,
          email: adminEmail,
          role: 'Admin',
          status: 'approved',
          firstName: 'Admin',
          lastName: 'User',
        };
        await setDoc(doc(db, 'users', userCredential.user.uid), adminData);
        console.log("Default admin account created.");
        // Sign out to force login with new credentials
        await signOut(auth);
      } catch (error: any) {
         if (error.code === 'auth/email-already-in-use') {
             // If email exists in auth but not firestore, something is out of sync.
             // We can't create it, so we'll just log it.
             console.log("Default admin email exists in Auth, but not in Firestore. Manual sync may be required.");
         } else {
            console.error("Failed to create default admin:", error);
         }
      }
    }
  };


  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setLoading(true);
        const userData = await getUserById(firebaseUser.uid);
        if (userData) {
            const populatedUser = await populateUser(userData);
            setUser(populatedUser);
        } else {
            setUser(null);
        }
      } else {
        await ensureAdminExists();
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
      // Manually set user state here to ensure redirection logic has the full user object
      const populatedUser = await populateUser(userData);
      setUser(populatedUser);
      return { success: true, user: populatedUser };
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
        
        // This is the fix: remove password before saving to DB
        const { password: formPassword, ...userDataToSave } = userData;

        const isAutoApproved = userData.role === 'Admin';
        const status = isAutoApproved ? 'approved' : 'pending';

        // For Admin, we only create the user document.
        if (isAutoApproved) {
            const userRef = doc(db, 'users', userId);
            const newUser = {
                ...userDataToSave,
                email,
                status,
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
            };
            batch.set(userRef, newUser);

            const requestRef = doc(collection(db, 'registration-requests'));
            const requestData: Record<string, any> = {
                userId,
                email,
                role: newUser.role,
                status: 'pending',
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
