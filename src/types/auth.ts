export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  tenantId?: string;
}

export interface TenantClaims {
  tenantId: string;
  role: 'admin' | 'user' | 'manager';
  permissions: string[];
}

export interface AuthContextType {
  user: AuthUser | null;
  tenantId: string | null;
  claims: TenantClaims | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithApple: () => Promise<void>;
  signInWithKakao: () => Promise<void>;
  signOut: () => Promise<void>;
  switchTenant: (tenantId: string) => Promise<void>;
}