
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Clapperboard, Plus, UserCircle, LogOut, LayoutDashboard, Search, Menu, Bookmark, History, UserPlus } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { Sheet, SheetContent, SheetTrigger, SheetClose, SheetTitle } from '@/components/ui/sheet';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';


export function Header() {
  const { user, logout } = useAuth();
  const isAdmin = user?.isAdmin;
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) {
      return;
    }

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [isMounted]);

  const handleLogoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    window.location.href = '/';
  }


  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        isMounted && isScrolled
          ? 'bg-background/80 backdrop-blur-sm'
          : 'bg-transparent'
      )}
    >
      <div className="container mx-auto flex h-20 items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <a href="/" onClick={handleLogoClick} className="flex items-center gap-2 text-2xl font-bold text-white">
            <Clapperboard className="h-8 w-8 text-primary" />
            StreamOne
          </a>
          <nav className="hidden md:flex items-center gap-4">
             <Button variant="ghost" asChild>
                <Link href="/browse">
                   Böngészés
                </Link>
              </Button>
              {user && (
                 <Button variant="ghost" asChild>
                    <Link href="/watchlist">
                        Kedvenceim
                    </Link>
                </Button>
              )}
               <Button variant="ghost" asChild>
                <Link href="/streamone">
                    StreamOne
                </Link>
              </Button>
          </nav>
        </div>
        <div className="hidden md:flex items-center gap-2 md:gap-4">
           <Link href="/search">
            <Button variant="ghost" size="icon">
              <Search />
              <span className="sr-only">Keresés</span>
            </Button>
          </Link>
          {user ? (
             <DropdownMenu>
                <DropdownMenuTrigger asChild>
                   <Button variant="ghost" className="flex items-center gap-2">
                       <Avatar className="h-8 w-8">
                           <AvatarFallback>{user.username?.charAt(0).toUpperCase()}</AvatarFallback>
                       </Avatar>
                       <span>{user.username}</span>
                   </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>Fiókom</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                        <Link href="/profile"><History className="mr-2 h-4 w-4" />Profil és Előzmények</Link>
                    </DropdownMenuItem>
                     <DropdownMenuItem asChild>
                        <Link href="/watchlist"><Bookmark className="mr-2 h-4 w-4" />Kedvenceim</Link>
                    </DropdownMenuItem>
                    {isAdmin && (
                        <>
                            <DropdownMenuSeparator />
                             <DropdownMenuLabel>Admin</DropdownMenuLabel>
                            <DropdownMenuItem asChild>
                                <Link href="/admin"><LayoutDashboard className="mr-2 h-4 w-4" />Tartalomkezelés</Link>
                            </DropdownMenuItem>
                             <DropdownMenuItem asChild>
                                <Link href="/add"><Plus className="mr-2 h-4 w-4" />Új tartalom</Link>
                            </DropdownMenuItem>
                        </>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={logout}>
                        <LogOut className="mr-2 h-4 w-4" />
                        Kijelentkezés
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Link href="/auth?form=login">
                <Button variant="secondary">
                    <UserCircle className="mr-2 h-4 w-4" />
                    Bejelentkezés
                </Button>
              </Link>
               <Link href="/auth?form=register">
                <Button>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Regisztráció
                </Button>
              </Link>
            </>
          )}
        </div>
         <div className="md:hidden flex items-center gap-2">
            <Link href="/search">
              <Button variant="ghost" size="icon">
                <Search />
                <span className="sr-only">Keresés</span>
              </Button>
            </Link>
            <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                <SheetTrigger asChild>
                    <Button variant="ghost" size="icon">
                        <Menu />
                    </Button>
                </SheetTrigger>
                <SheetContent>
                    <SheetTitle className="sr-only">Navigációs menü</SheetTitle>
                    <nav className="flex flex-col gap-4 mt-8">
                        <SheetClose asChild>
                           <Link href="/browse"><Button variant="ghost" className="w-full justify-start">Böngészés</Button></Link>
                        </SheetClose>
                         <SheetClose asChild>
                            <Link href="/search"><Button variant="ghost" className="w-full justify-start">Keresés</Button></Link>
                        </SheetClose>
                        <SheetClose asChild>
                           <Link href="/streamone"><Button variant="ghost" className="w-full justify-start">StreamOne</Button></Link>
                        </SheetClose>
                        { user ? (
                             <>
                               <SheetClose asChild>
                                  <Link href="/profile"><Button variant="ghost" className="w-full justify-start">Profilom</Button></Link>
                               </SheetClose>
                               <SheetClose asChild>
                                  <Link href="/watchlist"><Button variant="ghost" className="w-full justify-start">Kedvenceim</Button></Link>
                               </SheetClose>
                              {isAdmin && (
                                <>
                                  <SheetClose asChild>
                                    <Link href="/add"><Button variant="ghost" className="w-full justify-start">Hozzáadás</Button></Link>
                                  </SheetClose>
                                  <SheetClose asChild>
                                    <Link href="/admin"><Button variant="ghost" className="w-full justify-start">Admin</Button></Link>
                                  </SheetClose>
                                </>
                              )}
                               <SheetClose asChild>
                                <Button variant="ghost" onClick={logout} className="w-full justify-start">
                                      Kijelentkezés
                                  </Button>
                               </SheetClose>
                            </>
                        ) : (
                            <>
                                <SheetClose asChild>
                                    <Link href="/auth?form=login"><Button variant="ghost" className="w-full justify-start">Bejelentkezés</Button></Link>
                                </SheetClose>
                                <SheetClose asChild>
                                    <Link href="/auth?form=register"><Button className="w-full justify-start">Regisztráció</Button></Link>
                                </SheetClose>
                            </>
                        )}
                    </nav>
                </SheetContent>
            </Sheet>
        </div>
      </div>
    </header>
  );
}
