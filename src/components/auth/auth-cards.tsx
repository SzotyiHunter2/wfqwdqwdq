
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useEffect, useState, useTransition } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';

const loginSchema = z.object({
  username: z.string().min(1, 'A felhasználónév kötelező.'),
  password: z.string().min(1, 'A jelszó kötelező.'),
});

const registerSchema = z.object({
  username: z.string().min(3, 'A felhasználónévnek legalább 3 karakterből kell állnia.'),
  password: z.string().min(6, 'A jelszónak legalább 6 karakterből kell állnia.'),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
    message: "A jelszavak nem egyeznek.",
    path: ["confirmPassword"],
});


type LoginFormValues = z.infer<typeof loginSchema>;
type RegisterFormValues = z.infer<typeof registerSchema>;


function LoginForm({ onSwitch }: { onSwitch: () => void }) {
    const router = useRouter();
    const { user, login } = useAuth();
    const [isPending, startTransition] = useTransition();
    const [showPassword, setShowPassword] = useState(false);

    const form = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: { username: '', password: '' },
    });

    useEffect(() => {
        if (user) {
            router.push('/');
        }
    }, [user, router]);

    async function onSubmit(values: LoginFormValues) {
       startTransition(async () => {
            const result = await login(values.username, values.password);
            if (result.success) {
              router.push('/');
            }
       });
    }

    return (
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-3xl">Bejelentkezés</CardTitle>
            <CardDescription>Adja meg a hitelesítő adatait a folytatáshoz.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Felhasználónév</FormLabel>
                      <FormControl><Input placeholder="Felhasználónév" {...field} disabled={isPending} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Jelszó</FormLabel>
                      <div className="relative">
                        <FormControl><Input type={showPassword ? 'text' : 'password'} placeholder="Az Ön jelszava" {...field} disabled={isPending} /></FormControl>
                        <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground" onClick={() => setShowPassword(prev => !prev)}>
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </Button>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex flex-col gap-4">
                  <Button type="submit" size="lg" className="w-full" disabled={isPending}>Bejelentkezés</Button>
                  <Button variant="link" className="w-full" onClick={onSwitch} type="button" disabled={isPending}>
                    Nincs még fiókja? Regisztráljon itt.
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
    )
}

function RegisterForm({ onSwitch }: { onSwitch: () => void }) {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isPending, startTransition] = useTransition();
    const { register } = useAuth();

    const form = useForm<RegisterFormValues>({
        resolver: zodResolver(registerSchema),
        defaultValues: { username: '', password: '', confirmPassword: '' },
    });
    
    function onSubmit(values: RegisterFormValues) {
        startTransition(async () => {
            const result = await register(values.username, values.password);
            if (result.success) {
              form.reset();
              onSwitch();
            }
        });
    }

    return (
        <Card className="w-full max-w-md">
            <CardHeader>
                <CardTitle className="text-3xl">Regisztráció</CardTitle>
                <CardDescription>Hozzon létre egy új fiókot a StreamOne eléréséhez.</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                        <FormField
                            control={form.control}
                            name="username"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Felhasználónév</FormLabel>
                                    <FormControl><Input placeholder="Adja meg a felhasználónevét" {...field} disabled={isPending} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="password"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Jelszó</FormLabel>
                                    <div className="relative">
                                        <FormControl><Input type={showPassword ? 'text' : 'password'} placeholder="Válasszon egy jelszót" {...field} disabled={isPending} /></FormControl>
                                        <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground" onClick={() => setShowPassword(prev => !prev)}>
                                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </Button>
                                    </div>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="confirmPassword"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Jelszó megerősítése</FormLabel>
                                    <div className="relative">
                                        <FormControl><Input type={showConfirmPassword ? 'text' : 'password'} placeholder="Jelszó újra" {...field} disabled={isPending} /></FormControl>
                                        <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground" onClick={() => setShowConfirmPassword(prev => !prev)}>
                                            {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </Button>
                                    </div>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="flex flex-col gap-4">
                            <Button type="submit" size="lg" className="w-full" disabled={isPending}>Regisztráció</Button>
                            <Button variant="link" className="w-full" onClick={onSwitch} type="button" disabled={isPending}>
                                Már van fiókja? Jelentkezzen be.
                            </Button>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    )
}


export function AuthCards() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const initialForm = searchParams.get('form') === 'register' ? 'register' : 'login';
    const [formType, setFormType] = useState<'login' | 'register'>(initialForm);

    const handleSwitch = () => {
        const newFormType = formType === 'login' ? 'register' : 'login';
        setFormType(newFormType);
        router.replace(`/auth?form=${newFormType}`, { scroll: false });
    };

    useEffect(() => {
        const newFormType = searchParams.get('form') === 'register' ? 'register' : 'login';
        if (formType !== newFormType) {
            setFormType(newFormType);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchParams]);

    return (
        <div className="grid h-[720px] place-items-center overflow-hidden">
            <div
                className={cn(
                    'col-start-1 row-start-1 w-full max-w-md transition-all duration-500 ease-in-out',
                    formType === 'login'
                        ? 'z-10 scale-100 opacity-100'
                        : 'z-0 scale-75 opacity-50'
                )}
            >
                <LoginForm onSwitch={handleSwitch} />
            </div>
            <div
                className={cn(
                    'col-start-1 row-start-1 w-full max-w-md transition-all duration-500 ease-in-out',
                    formType === 'register'
                        ? 'z-10 scale-100 opacity-100'
                        : 'z-0 scale-75 opacity-50'
                )}
            >
                <RegisterForm onSwitch={handleSwitch} />
            </div>
        </div>
    );
}
