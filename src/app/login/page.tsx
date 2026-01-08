import Image from 'next/image';
import { LoginForm } from './login-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Suspense } from 'react';

export const metadata = {
  title: 'Login | Cleanova Circle',
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="relative flex w-full max-w-4xl flex-row overflow-hidden rounded-2xl border bg-card shadow-2xl">
        <div className="w-full md:w-1/2">
          <Card className="flex h-full flex-col justify-center rounded-none border-0 bg-transparent">
            <CardHeader className="text-center">
              <CardTitle className="text-3xl font-headline">Welcome Back</CardTitle>
              <CardDescription>Login to access your cleaning courses.</CardDescription>
            </CardHeader>
            <CardContent>
                <Suspense fallback={<div>Loading...</div>}>
                    <LoginForm />
                </Suspense>
            </CardContent>
          </Card>
        </div>
        <div className="relative hidden w-1/2 md:block">
          <Image
            src="https://picsum.photos/seed/cleansupplies/800/1000"
            alt="Cleaning supplies"
            fill
            className="object-cover"
            data-ai-hint="cleaning supplies"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-primary/30 to-transparent" />
          <div className="absolute bottom-0 left-0 p-8 text-white">
            <h2 className="text-4xl font-bold font-headline text-shadow-lg">Cleanova Circle</h2>
            <p className="mt-2 max-w-sm text-lg text-shadow">Your journey to a spotless home starts here.</p>
          </div>
        </div>
      </div>
    </main>
  );
}
