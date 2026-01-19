'use client';
import { useToast } from '@/hooks/use-toast';
import { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { 
  useUser,
  useAuth as useFirebaseAuth,
  useFirestore,
  useDoc,
  useMemoFirebase,
  setDocumentNonBlocking,
  updateDocumentNonBlocking
} from '@/firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  type UserCredential
} from 'firebase/auth';
import { doc } from 'firebase/firestore';
import { User } from '@/lib/types';


type AuthContextType = {
  isLoggedIn: boolean;
  isPremium: boolean;
  isAdmin: boolean;
  login: (email:string, pass:string) => Promise<any>;
  logout: () => void;
  register: (email:string, pass:string, name:string) => Promise<any>;
  subscribe: () => void;
  isAuthLoading: boolean;
  user: User | null;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { user: firebaseUser, isUserLoading } = useUser();
  const auth = useFirebaseAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !firebaseUser) return null;
    return doc(firestore, 'users', firebaseUser.uid);
  }, [firestore, firebaseUser]);

  const { data: userProfile, isLoading: isProfileLoading } = useDoc<User>(userDocRef);

  const login = useCallback(async (email: string, password: string): Promise<UserCredential> => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      toast({
        title: "Welcome back!",
        description: "You have been successfully logged in.",
      });
      return userCredential;
    } catch (error: any) {
      let description = "An unknown error occurred during login.";
      if (error.code) {
          switch (error.code) {
              case 'auth/user-not-found':
              case 'auth/wrong-password':
              case 'auth/invalid-credential':
                  description = "Invalid email or password. Please try again.";
                  break;
              default:
                  description = error.message;
          }
      }
      toast({
        title: "Login Failed",
        description: description,
        variant: "destructive",
      });
      throw error;
    }
  }, [auth, toast]);

  const register = useCallback(async (email: string, password: string, name: string): Promise<UserCredential> => {
    if (!firestore) {
      const err = new Error("Firestore is not initialized.");
      toast({ title: "Registration Failed", description: err.message, variant: "destructive" });
      throw err;
    }
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const newUser: User = {
          id: userCredential.user.uid,
          name: name,
          email: email,
          avatarUrl: `https://picsum.photos/seed/${userCredential.user.uid}/100/100`,
          imageHint: 'user avatar',
          subscription: 'free',
          registeredDate: new Date(),
          isAdmin: email === 'admin@example.com',
      };
      
      const userDocRef = doc(firestore, "users", userCredential.user.uid);
      setDocumentNonBlocking(userDocRef, newUser, {});

      toast({
          title: "Account Created!",
          description: "You have been successfully registered and logged in.",
      });
      return userCredential;
    } catch (error: any) {
        let description = "An unknown error occurred during registration.";
        if (error.code) {
            switch (error.code) {
                case 'auth/email-already-in-use':
                    description = "This email address is already in use. Please try logging in instead.";
                    break;
                case 'auth/weak-password':
                    description = "The password is too weak. Please use at least 6 characters.";
                    break;
                default:
                    description = error.message;
            }
        }
        toast({
            title: "Registration Failed",
            description: description,
            variant: "destructive",
        });
        throw error;
    }
  }, [auth, firestore, toast]);
  
  const logout = useCallback(() => {
    signOut(auth);
    toast({
        title: "Logged out",
        description: "You have been successfully logged out.",
    });
  }, [auth, toast]);

  const subscribe = useCallback(() => {
    if (firebaseUser && firestore) {
        const userRef = doc(firestore, "users", firebaseUser.uid);
        updateDocumentNonBlocking(userRef, { subscription: 'premium' });
        toast({
            title: "Congratulations!",
            description: "You are now a premium member. All content is unlocked.",
        });
    } else {
        toast({
            variant: "destructive",
            title: "Login Required",
            description: "You must be logged in to subscribe.",
        });
    }
  }, [firebaseUser, firestore, toast]);

  const isAuthLoadingCombined = isUserLoading || isProfileLoading;

  return (
    <AuthContext.Provider value={{ 
        isLoggedIn: !!firebaseUser,
        isPremium: userProfile?.subscription === 'premium',
        isAdmin: userProfile?.isAdmin === true,
        login,
        logout,
        register,
        subscribe,
        isAuthLoading: isAuthLoadingCombined,
        user: userProfile
    }}>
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
