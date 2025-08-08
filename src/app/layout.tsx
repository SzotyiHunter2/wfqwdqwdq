
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { Header } from '@/components/layout/header';
import { MovieProvider } from '@/context/movie-context';
import { AuthProvider } from '@/context/auth-context';
import { CookieBanner } from '@/components/layout/cookie-banner';
import { ThemeProvider } from '@/context/theme-context';
import { ThemeEffects } from '@/components/layout/theme-effects';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'Filmtár',
  description: 'Egy modern streaming platform a kedvenc filmjeidhez és sorozataidhoz.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="hu" className={`${inter.variable} dark`}>
      <body className="antialiased font-body">
        <AuthProvider>
          <ThemeProvider>
            <MovieProvider>
                <ThemeEffects />
                <Header />
                <main className="overflow-x-hidden">{children}</main>
                <Toaster />
                <CookieBanner />
            </MovieProvider>
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
