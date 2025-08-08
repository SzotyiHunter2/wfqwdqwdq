
'use client';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Film, LayoutDashboard } from 'lucide-react';

const adminNavItems = [
    { href: '/admin', label: 'Tartalomkezelés', icon: Film },
    { href: '/admin/dashboard', label: 'Vezérlőpult', icon: LayoutDashboard },
]

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
    const { user, loading } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    
    const isAdmin = user?.isAdmin || false;

    useEffect(() => {
        if (!loading && (!user || !isAdmin)) {
            router.push('/login');
        }
    }, [user, loading, router, isAdmin]);


    if (loading || !user || !isAdmin) {
        return (
             <div className="w-full min-h-screen flex items-center justify-center">
                <div className="loader"></div>
            </div>
        );
    }
  
    return (
    <div className="container mx-auto px-4 py-24 sm:py-32">
        <div className="flex flex-col md:flex-row gap-12">
            <aside className="w-full md:w-1/4 lg:w-1/5">
                <h2 className="text-2xl font-bold mb-4">Admin Menü</h2>
                <nav className="flex flex-col gap-2">
                    {adminNavItems.map(item => {
                        const Icon = item.icon;
                        return (
                            <Button 
                                key={item.href}
                                asChild
                                variant={pathname === item.href ? 'secondary' : 'ghost'}
                                className="justify-start"
                            >
                                <Link href={item.href}>
                                    <Icon className="mr-2 h-4 w-4" />
                                    {item.label}
                                </Link>
                            </Button>
                        )
                    })}
                </nav>
            </aside>
            <main className="w-full md:w-3/4 lg:w-4/5">
                {children}
            </main>
        </div>
    </div>
  )
}
