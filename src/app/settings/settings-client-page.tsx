'use client';

import { useAuth } from '@/providers/auth-provider';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useToast } from '@/hooks/use-toast';
import { EmailAuthProvider, linkWithCredential, signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';

const accountSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters long.'),
});

type AccountFormData = z.infer<typeof accountSchema>;

export function SettingsClientPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<AccountFormData>({
    resolver: zodResolver(accountSchema),
  });

  const onUpgradeAccount = async (data: AccountFormData) => {
    if (!user || !user.isAnonymous) return;
    setLoading(true);
    try {
      const credential = EmailAuthProvider.credential(data.email, data.password);
      await linkWithCredential(user, credential);
      toast({
        title: 'Account Upgraded!',
        description: 'You can now sign in with your email and password.',
      });
      // Force a re-render or state update if needed
    } catch (error: any) {
      console.error('Failed to upgrade account:', error);
      let description = 'Could not upgrade your account. Please try again.';
      if (error.code === 'auth/email-already-in-use') {
        description = 'This email is already associated with another account.';
      }
      toast({ title: 'Upgrade Failed', description, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      // The auth provider will handle creating a new anonymous session
      toast({title: "Signed Out", description: "A new anonymous session has been started."})
    } catch(error) {
       console.error('Sign out failed', error);
       toast({title: "Error", description: "Failed to sign out.", variant: "destructive"})
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>Account Status</CardTitle>
          <CardDescription>
            This is your account information. Upgrading to a permanent account allows you to access your journal from multiple devices.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1">
            <Label>User ID</Label>
            <p className="text-sm text-muted-foreground">{user?.uid || 'Loading...'}</p>
          </div>
          <div className="space-y-1">
            <Label>Account Type</Label>
            <p className="text-sm font-semibold text-primary">{user?.isAnonymous ? 'Anonymous' : 'Email & Password'}</p>
          </div>
        </CardContent>
      </Card>

      {user?.isAnonymous && (
        <Card>
          <CardHeader>
            <CardTitle>Upgrade to a Permanent Account</CardTitle>
            <CardDescription>
              Secure your data by linking your anonymous session to an email and password.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onUpgradeAccount)} className="space-y-4">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" {...register('email')} />
                {errors.email && <p className="text-destructive text-sm mt-1">{errors.email.message}</p>}
              </div>
              <div>
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" {...register('password')} />
                {errors.password && <p className="text-destructive text-sm mt-1">{errors.password.message}</p>}
              </div>
              <Button type="submit" disabled={loading}>
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Upgrade Account
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {!user?.isAnonymous && (
         <Card>
            <CardHeader>
                <CardTitle>Sign Out</CardTitle>
                <CardDescription>
                    Signing out will end your current session. You can sign back in with your email and password.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Button variant="destructive" onClick={handleSignOut}>Sign Out</Button>
            </CardContent>
         </Card>
      )}
    </div>
  );
}
