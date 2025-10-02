import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { 
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  OAuthProvider,
  signOut as firebaseSignOut,
  onAuthStateChanged
} from 'firebase/auth';
import type { User } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import type { AuthUser, AuthContextType, TenantClaims } from '../types/auth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [tenantId, setTenantId] = useState<string | null>(null);
  const [claims, setClaims] = useState<TenantClaims | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: User | null) => {
      if (firebaseUser) {
        const authUser: AuthUser = {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
          photoURL: firebaseUser.photoURL,
          tenantId: firebaseUser.tenantId || undefined
        };
        
        setUser(authUser);
        
        // Get tenant claims
        const idTokenResult = await firebaseUser.getIdTokenResult();
        const userClaims = idTokenResult.claims as any;
        
        if (userClaims.tenantId) {
          setTenantId(userClaims.tenantId);
          setClaims({
            tenantId: userClaims.tenantId,
            role: userClaims.role || 'user',
            permissions: userClaims.permissions || []
          });
        } else {
          // Set default tenant
          const defaultTenant = import.meta.env.VITE_DEFAULT_TENANT_ID || 'default';
          setTenantId(defaultTenant);
          setClaims({
            tenantId: defaultTenant,
            role: 'user',
            permissions: []
          });
        }
      } else {
        setUser(null);
        setTenantId(null);
        setClaims(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signIn = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const signInWithApple = async () => {
    const provider = new OAuthProvider('apple.com');
    await signInWithPopup(auth, provider);
  };

  const signInWithKakao = async () => {
    // Kakao 커스텀 구현 필요
    throw new Error('Kakao login not implemented yet');
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
  };

  const switchTenant = async (newTenantId: string) => {
    if (user) {
      // Update user's tenant in Firestore
      const userDoc = doc(db, 'users', user.uid);
      await setDoc(userDoc, { currentTenant: newTenantId }, { merge: true });
      
      // Force token refresh to get new claims
      await auth.currentUser?.getIdToken(true);
    }
  };

  const value: AuthContextType = {
    user,
    tenantId,
    claims,
    loading,
    signIn,
    signInWithGoogle,
    signInWithApple,
    signInWithKakao,
    signOut,
    switchTenant
  };

  return (
    <AuthContext.Provider value={value}>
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