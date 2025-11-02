import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, Role, AuthToken } from '@/lib/types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (name: string, email: string, password: string, role?: Role) => Promise<boolean>;
  signOut: () => void;
  switchRole: (role: Role) => void;
}

interface StoredUser {
  email: string;
  password: string;
  name: string;
  role: Role;
}

const USERS_KEY = 'quotation_users';

const getStoredUsers = (): StoredUser[] => {
  try {
    const stored = localStorage.getItem(USERS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error reading users from localStorage:', error);
    return [];
  }
};

const saveUser = (user: StoredUser) => {
  try {
    const users = getStoredUsers();
    users.push(user);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch (error) {
    console.error('Error saving user to localStorage:', error);
    throw error;
  }
};

const createToken = (email: string, role: Role): string => {
  const token: AuthToken = {
    sub: email,
    role,
    exp: Date.now() + 24 * 60 * 60 * 1000 // 24 hours
  };
  return btoa(JSON.stringify(token));
};

const decodeToken = (token: string): AuthToken => {
  return JSON.parse(atob(token));
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      signIn: async (email: string, password: string) => {
        try {
          const users = getStoredUsers();
          // Case-insensitive email comparison
          const user = users.find(u => 
            u.email.toLowerCase() === email.toLowerCase() && u.password === password
          );
          
          if (!user) {
            console.warn('Sign in failed: User not found or password incorrect', {
              email,
              totalUsers: users.length,
              storedEmails: users.map(u => u.email)
            });
            return false;
          }

          const token = createToken(email, user.role);
          set({
            user: {
              id: email,
              name: user.name,
              email: user.email,
              role: user.role
            },
            token,
            isAuthenticated: true
          });
          
          return true;
        } catch (error) {
          console.error('Error during sign in:', error);
          return false;
        }
      },

      signUp: async (name: string, email: string, password: string, role: Role = 'viewer') => {
        try {
          const users = getStoredUsers();
          // Case-insensitive email check for duplicates
          if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
            console.warn('Sign up failed: Email already exists', email);
            return false;
          }

          const newUser: StoredUser = { email, password, name, role };
          saveUser(newUser);
          
          console.log('User registered successfully', { email, name, role });

          const token = createToken(email, role);
          set({
            user: {
              id: email,
              name,
              email,
              role
            },
            token,
            isAuthenticated: true
          });

          return true;
        } catch (error) {
          console.error('Error during sign up:', error);
          return false;
        }
      },

      signOut: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false
        });
      },

      switchRole: (role: Role) => {
        const { user } = get();
        if (!user) return;

        const token = createToken(user.email, role);
        set({
          user: { ...user, role },
          token
        });

        // Update in localStorage
        const users = getStoredUsers();
        const index = users.findIndex(u => u.email === user.email);
        if (index !== -1) {
          users[index].role = role;
          localStorage.setItem(USERS_KEY, JSON.stringify(users));
        }
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
);
