
'use client';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Logo } from '@/components/logo';
import { useAuth } from '@/hooks/use-auth.tsx';
import { Mail, Clock } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function PendingApprovalPage() {
  const { signOut } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    signOut();
    router.push('/');
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="flex justify-center mb-4">
              <Logo />
          </div>
          <CardTitle className="font-headline text-2xl flex items-center justify-center gap-2">
            <Clock className="h-7 w-7"/>
            Account Pending Approval
          </CardTitle>
          <CardDescription>
            Thank you for registering! Your account is currently under review by an administrator.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            You will be notified via email once your account has been approved. Please check your inbox, including your spam folder. If you have any questions, please contact support.
          </p>
        </CardContent>
        <CardFooter>
          <Button className="w-full" onClick={handleLogout}>
            Logout
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
