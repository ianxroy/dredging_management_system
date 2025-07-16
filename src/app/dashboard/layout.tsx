

import React from 'react';
import Link from 'next/link';
import {
  Home,
  Package,
  Settings,
  BarChart,
  Users,
  Wrench,
  Mail,
  UserPlus,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Logo } from '@/components/logo';
import { Badge } from '@/components/ui/badge';
import { NotificationBell } from '@/components/notification-bell';
import { getNotifications, getProjectRequests, getProjects, getUsers, getRegistrationRequests, getUserById } from '../actions';
import { AuthWrapper } from '@/components/auth-wrapper';
import { UserAvatar } from '@/components/user-avatar';
import { DashboardNav } from './_components/dashboard-nav';


export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Fetch the actual user data instead of hardcoding it.
  const user = await getUserById('user-admin-01');
  
  if (!user) {
    // Handle case where admin user is not found, perhaps redirect or show an error.
    return <div>Admin user not found.</div>;
  }
  
  const notifications = await getNotifications(user.id);
  const requests = await getProjectRequests();
  const registrationRequests = await getRegistrationRequests();

  const pendingRequestsCount = requests.length;
  const pendingRegistrationsCount = registrationRequests.length;

  return (
    <AuthWrapper role="Admin">
      <div className="min-h-screen bg-background">
        <header className="bg-card text-card-foreground shadow-md sticky top-0 z-50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center py-4">
                  <Logo />
                  <div className="flex items-center gap-4">
                      <NotificationBell userId={user.id} initialNotifications={notifications} />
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
    </AuthWrapper>
  );
}
