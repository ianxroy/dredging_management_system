
'use client';

import React, { useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth.tsx';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import type { User, UserRole } from '@/lib/types';

interface AuthWrapperProps {
  role: UserRole;
  children: (user: User) => React.ReactNode;
}

export function AuthWrapper({ role, children }: AuthWrapperProps) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/login');
      } else if (user.status === 'pending') {
        router.push('/pending-approval');
      } else if (user.role !== role) {
        // Redirect to their correct dashboard if role doesn't match
        switch (user.role) {
          case 'Admin': router.push('/dashboard'); break;
          case 'Facilitator': router.push('/facilitator-dashboard'); break;
          case 'LGU': router.push('/lgu-dashboard'); break;
          default: router.push('/login');
        }
      }
    }
  }, [user, loading, router, role]);

  if (loading || !user || user.role !== role || user.status !== 'approved') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  return <>{children(user)}</>;
}
