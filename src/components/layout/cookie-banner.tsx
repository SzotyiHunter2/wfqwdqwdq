'use client';

import { useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export function CookieBanner() {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const consent = Cookies.get('cookie_consent');
    if (!consent) {
      setShowBanner(true);
    }
  }, []);

  const handleAccept = () => {
    Cookies.set('cookie_consent', 'true', { expires: 365 });
    setShowBanner(false);
  };

  return (
    <div
      className={cn(
        'fixed bottom-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-sm p-4 transform transition-transform duration-300 ease-in-out',
        showBanner ? 'translate-y-0' : 'translate-y-full'
      )}
    >
      <div className="container mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground text-center sm:text-left">
          Ez a weboldal sütiket használ a jobb felhasználói élmény biztosítása érdekében. A böngészés folytatásával Ön elfogadja a sütik használatát.
        </p>
        <div className="flex items-center gap-4">
          <Button onClick={handleAccept}>Elfogadom</Button>
        </div>
      </div>
    </div>
  );
}
