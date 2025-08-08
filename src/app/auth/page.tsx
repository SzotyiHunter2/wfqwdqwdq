
'use client';
import { AuthCards } from '@/components/auth/auth-cards';
import { useAuth } from '@/hooks/use-auth';
import { useEffect, useState } from 'react';

export default function AuthPage() {
  const { loading } = useAuth();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient || loading) {
    return (
       <div className="h-screen w-screen flex items-center justify-center overflow-hidden">
        <div className="loader"></div>
      </div>
    )
  }

  return (
    <div className="h-screen w-screen flex items-center justify-center overflow-hidden">
        <AuthCards />
    </div>
  );
}
