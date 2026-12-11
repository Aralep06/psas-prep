export type AuthProviderKind = 'jwt' | 'google' | 'guest'

export interface User {
  id: string
  name: string
  email: string
  /** URL foto profil (opsional); bila kosong ditampilkan inisial nama */
  avatar?: string
  provider: AuthProviderKind
}

export interface JWTPayload {
  /** ID pengguna */
  sub: string
  email: string
  name: string
  /** Waktu terbit (detik sejak epoch) */
  iat: number
  /** Waktu kedaluwarsa (detik sejak epoch) */
  exp: number
  /** Klaim tambahan aplikasi */
  provider?: Exclude<AuthProviderKind, 'guest'>
  picture?: string
}

export interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isGuest: boolean
  isLoading: boolean
}

/** Hasil login dari authService. Tamu tidak punya token. */
export interface AuthResult {
  user: User
  token: string | null
}

export interface AuthContextValue extends AuthState {
  signIn: (email: string, password: string) => Promise<void>
  signUp: (name: string, email: string, password: string) => Promise<void>
  signInWithGoogle: (credential?: string) => Promise<void>
  enterGuestMode: () => void
  signOut: () => Promise<void>
}
