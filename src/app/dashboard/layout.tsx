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
import type { ProjectRequest, RegistrationRequest } from '@/lib/types';

function DashboardView({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);
  const [pendingRegistrationsCount, setPendingRegistrationsCount] = useState(0);

  useEffect(() => {
    async function fetchData() {
      const requests = await getProjectRequests();
      const registrationRequests = await getRegistrationRequests();
      setPendingRequestsCount(requests.length);
      setPendingRegistrationsCount(registrationRequests.length);
    }
    fetchData();
  }, []);

  if (!user) {
    return null; // Or a loading spinner
  }

  return (
    <div className="min-h-screen bg-background">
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
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid lg:grid-cols-12 gap-8">
          <aside className="lg:col-span-3 lg:sticky lg:top-24 self-start">
            <Card>
              <CardHeader>
                <CardTitle>Navigation</CardTitle>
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
            {children}
          </main>
        </div>
      </div>
      <footer className="bg-card text-muted-foreground py-4 mt-8">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-sm text-center">
                <p>&copy; {new Date().getFullYear()} Dredging Management System. All rights reserved.</p>
            </div>
        </footer>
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
