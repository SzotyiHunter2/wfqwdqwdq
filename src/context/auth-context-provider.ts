
import { createContext } from 'react';

// Simplified user interface for localStorage auth
export interface User {
  username: string;
  isAdmin?: boolean;
}

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; message: string }>;
  register: (username: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  // updateUser is complex with localStorage, so we can simplify or remove it for now
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
