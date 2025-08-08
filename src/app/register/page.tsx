
'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default function RegisterPageRedirect() {
    const router = useRouter();

    useEffect(() => {
        router.replace('/auth?form=register');
    }, [router]);

    return (
        <div className="container mx-auto px-4 py-24 sm:py-32 flex items-center justify-center">
            <div className="max-w-md w-full">
                 <div className="space-y-4">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-10 w-full" />
                 </div>
            </div>
        </div>
    )
}
