'use client';
import { type ReactNode, useCallback, useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import type { User } from './auth-context-provider';
import { AuthContext } from './auth-context-provider';

// This is a mock admin check. In a real app, this would be more secure.
const ADMIN_USERS = ['admin', 'Szotyi_Hunter2'];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    try {
      // Ensure the admin user exists on first load
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const adminExists = users.some((u: any) => u.username === 'Szotyi_Hunter2');
      if (!adminExists) {
        users.push({ username: 'Szotyi_Hunter2', password: 'RFR_4L3X' });
        localStorage.setItem('users', JSON.stringify(users));
      }
    } catch (error) {
      console.error("Failed to setup admin user in localStorage", error);
    }
    
    setLoading(true);
    try {
      const loggedInUser = localStorage.getItem('loggedInUser');
      if (loggedInUser) {
        const parsedUser = JSON.parse(loggedInUser);
        setUser({ ...parsedUser, isAdmin: ADMIN_USERS.includes(parsedUser.username) });
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      localStorage.removeItem('loggedInUser');
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (username: string, password: string): Promise<{ success: boolean; message: string }> => {
    try {
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const foundUser = users.find((u: any) => u.username === username && u.password === password);

      if (foundUser) {
        const userToStore = { username: foundUser.username };
        localStorage.setItem('loggedInUser', JSON.stringify(userToStore));
        setUser({ ...userToStore, isAdmin: ADMIN_USERS.includes(userToStore.username) });
        toast({ title: 'Sikeres bejelentkezés!', description: 'Üdvözlünk újra!' });
        return { success: true, message: 'Sikeres bejelentkezés' };
      } else {
        toast({ title: 'Hiba a bejelentkezés során', description: 'Hibás felhasználónév vagy jelszó.', variant: 'destructive' });
        return { success: false, message: 'Hibás felhasználónév vagy jelszó.' };
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Ismeretlen hiba történt.';
      toast({ title: 'Hiba a bejelentkezés során', description: message, variant: 'destructive' });
      return { success: false, message };
    }
  }, [toast]);

  const register = useCallback(async (username: string, password: string): Promise<{ success: boolean; message: string }> => {
    try {
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const userExists = users.some((u: any) => u.username === username);

      if (userExists) {
        toast({ title: 'Hiba a regisztráció során', description: 'Ez a felhasználónév már foglalt.', variant: 'destructive' });
        return { success: false, message: 'Ez a felhasználónév már foglalt.' };
      }

      const newUser = { username, password }; // Storing password in plaintext is insecure. For demo only.
      users.push(newUser);
      localStorage.setItem('users', JSON.stringify(users));

      toast({ title: 'Sikeres regisztráció!', description: 'Most már bejelentkezhetsz.' });
      return { success: true, message: 'Sikeres regisztráció' };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Ismeretlen hiba történt.';
      toast({ title: 'Hiba a regisztráció során', description: message, variant: 'destructive' });
      return { success: false, message };
    }
  }, [toast]);

  const logout = useCallback(() => {
    localStorage.removeItem('loggedInUser');
    setUser(null);
    toast({ title: 'Kijelentkezve', description: 'Sikeresen kijelentkeztél.' });
  }, [toast]);

  const value = { user, loading, login, register, logout };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
