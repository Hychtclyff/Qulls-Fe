'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Lock, Loader2, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/common/components/public/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/common/components/public/ui/form';
import { Input } from '@/common/components/public/ui/input';
import { Button } from '@/common/components/public/ui/button';
import { handleApiError } from '@/common/utils/error-handler';
import { getAdminDashboardPath, setAdminToken } from '@/lib/auth/admin-auth';
import { authService } from '../services/auth.service';

const loginSchema = z.object({
  username: z.string().trim().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const router = useRouter();
  const pathname = usePathname();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const result = await authService.login(values);
      setAdminToken(result.token);
      toast.success('Login Successful', {
        description: `Welcome back, ${result.user.username}.`,
      });
      router.replace(getAdminDashboardPath(pathname));
    } catch (error) {
      handleApiError(error, 'Login Failed');
    }
  };

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-stone-50 px-4 py-12 text-stone-900">
      <Card className="w-full max-w-md border-stone-200 bg-white shadow-sm">
        <CardHeader className="space-y-2 border-b border-stone-100 pb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-stone-900 text-stone-50">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-stone-900">
                Admin Console
              </CardTitle>
              <CardDescription className="text-xs text-stone-500">
                Sign in with your administrator credentials.
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-medium text-stone-700">
                      Username
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="admin"
                        autoComplete="username"
                        className="border-stone-200 bg-stone-50/50 focus-visible:ring-stone-400"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-medium text-stone-700">
                      Password
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="••••••••"
                        autoComplete="current-password"
                        className="border-stone-200 bg-stone-50/50 focus-visible:ring-stone-400"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                disabled={form.formState.isSubmitting}
                className="w-full bg-stone-900 text-stone-50 hover:bg-stone-800"
              >
                {form.formState.isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" />
                    Sign In
                  </>
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </main>
  );
}
