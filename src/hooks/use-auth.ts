
'use client';
import { useContext } from 'react';
import { AuthContext } from '@/context/auth-context-provider';


export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth-t egy AuthProvider-en belül kell használni');
  }
  return context;
}
