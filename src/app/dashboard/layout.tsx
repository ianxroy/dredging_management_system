
'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Logo } from '@/components/logo';
import { NotificationBell } from '@/components/notification-bell';
import { getProjectRequests, getRegistrationRequests, updateUserPresence } from '../actions';
import { AuthWrapper } from '@/components/auth-wrapper';
import { UserAvatar } from '@/components/user-avatar';
import { DashboardNav } from './_components/dashboard-nav';
import { useAuth } from '@/hooks/use-auth';
import type { Region } from '@/lib/types';
import { Footer } from '@/components/footer';
import { regions } from '@/lib/data';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Globe } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

// 1. Create the context
interface DashboardRegionContextType {
  selectedRegion: Region;
  setSelectedRegion: React.Dispatch<React.SetStateAction<Region>>;
}

const DashboardRegionContext = createContext<DashboardRegionContextType | undefined>(undefined);

// 2. Create a custom hook for easy access
export const useDashboardRegion = () => {
  const context = useContext(DashboardRegionContext);
  if (!context) {
    throw new Error('useDashboardRegion must be used within a DashboardRegionProvider');
  }
  return context;
};

function DashboardView({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  
  // 3. Manage state in the highest-level component
  const [selectedRegion, setSelectedRegion] = useState<Region>(user?.region || 'National');
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);
  const [pendingRegistrationsCount, setPendingRegistrationsCount] = useState(0);

  useEffect(() => {
    // When the component mounts or the user changes, set the initial region.
    // A National Admin will default to 'National', a Regional Admin to their own region.
    if (user) {
        setSelectedRegion(user.region);
    }
  }, [user]);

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

  useEffect(() => {
    if (!user) return;

    // Set user as online when component mounts
    updateUserPresence(user.id, true);

    const handleVisibilityChange = () => {
        if (document.visibilityState === 'visible') {
            updateUserPresence(user.id, true);
        } else {
            updateUserPresence(user.id, false);
        }
    };
    
    // Set user as offline when they leave the page
    window.addEventListener('beforeunload', () => updateUserPresence(user.id, false));
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Update presence every minute to keep `lastSeen` fresh
    const interval = setInterval(() => {
        if(document.visibilityState === 'visible') {
            updateUserPresence(user.id, true);
        }
    }, 60000);

    return () => {
        updateUserPresence(user.id, false);
        window.removeEventListener('beforeunload', () => updateUserPresence(user.id, false));
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        clearInterval(interval);
    };
}, [user]);

  if (!user) {
    return (
       <div className="flex items-center justify-center min-h-screen">
        <Skeleton className="h-64 w-full max-w-4xl" />
      </div>
    );
  }
  
  const isNationalAdmin = user.role === 'Admin' && user.region === 'National';

  return (
    // 4. Provide the context value to all children
    <DashboardRegionContext.Provider value={{ selectedRegion, setSelectedRegion }}>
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
                    {isNationalAdmin && (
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
                {/* 5. Pass a key to force re-render when region changes */}
                {React.cloneElement(children as React.ReactElement, { key: selectedRegion })}
              </main>
            </div>
          </div>
          <Footer />
        </div>
    </DashboardRegionContext.Provider>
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
