
'use client';

import React, { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Logo } from '@/components/logo';
import { NotificationBell } from '@/components/notification-bell';
import { getProjectRequests, getRegistrationRequests } from '../actions';
import { AuthWrapper } from '@/components/auth-wrapper';
import { UserAvatar } from '@/components/user-avatar';
import { DashboardNav } from './_components/dashboard-nav';
import { useAuth } from '@/hooks/use-auth';
import type { ProjectRequest, RegistrationRequest, Region } from '@/lib/types';
import { Footer } from '@/components/footer';
import { regions } from '@/lib/data';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Globe } from 'lucide-react';

function DashboardView({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);
  const [pendingRegistrationsCount, setPendingRegistrationsCount] = useState(0);
  const [selectedRegion, setSelectedRegion] = useState<Region>(user?.region || 'National');

  useEffect(() => {
    async function fetchData(region: Region) {
      const regionFilter = region === 'National' ? undefined : region;
      const requests = await getProjectRequests(regionFilter);
      const registrationRequests = await getRegistrationRequests(regionFilter);
      setPendingRequestsCount(requests.length);
      setPendingRegistrationsCount(registrationRequests.length);
    }
    if (user) {
        fetchData(selectedRegion);
    }
  }, [user, selectedRegion]);

  if (!user) {
    return null; // Or a loading spinner
  }

  const childrenWithProps = React.Children.map(children, child => {
    if (React.isValidElement(child)) {
      // Pass selectedRegion to child pages. The `key` forces a re-render when region changes.
      return React.cloneElement(child, { selectedRegion, key: selectedRegion } as any);
    }
    return child;
  });

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="bg-card text-card-foreground shadow-md sticky top-0 z-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-4">
                <Logo />
                <div className="flex items-center gap-4">
                    <NotificationBell userId={user.id} initialNotifications={user.notifications || []} />
                    <UserAvatar user={user} />
                </div>
            </div>
        </div>
      </header>
      <div className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid lg:grid-cols-12 gap-8">
          <aside className="lg:col-span-3 lg:sticky lg:top-24 self-start">
            <Card>
              <CardHeader>
                <CardTitle>Navigation</CardTitle>
                {user.region === 'National' && (
                    <div className='pt-4'>
                        <Select value={selectedRegion} onValueChange={(value) => setSelectedRegion(value as Region)}>
                            <SelectTrigger>
                                <Globe className="mr-2 h-4 w-4" />
                                <SelectValue placeholder="Select Region" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="National">All Regions (National)</SelectItem>
                                {regions.filter(r => r !== 'National').map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                )}
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                <DashboardNav 
                  pendingRegistrationsCount={pendingRegistrationsCount}
                  pendingRequestsCount={pendingRequestsCount}
                />
              </CardContent>
            </Card>
          </aside>
          <main className="lg:col-span-9">
            {childrenWithProps}
          </main>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthWrapper role="Admin">
      <DashboardView>{children}</DashboardView>
    </AuthWrapper>
  );
}
