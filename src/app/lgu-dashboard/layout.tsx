
'use client';

import React from 'react';
import Link from 'next/link';
import {
  Home,
  BarChart,
  LogOut,
  FileText,
  Package,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Logo } from '@/components/logo';
import { NotificationBell } from '@/components/notification-bell';
import { AuthWrapper } from '@/components/auth-wrapper';
import { UserAvatar } from '@/components/user-avatar';
import { useAuth } from '@/hooks/use-auth';

function LGULayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  if (!user) {
    return null; // Or a loading state
  }

  return (
    <div className="min-h-screen bg-gray-50/50">
      <header className="bg-card text-card-foreground shadow-md">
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
          <aside className="lg:col-span-3">
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Navigation</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                <Button variant="ghost" className="justify-start gap-3" asChild>
                    <Link href="/lgu-dashboard"><Home />Dashboard</Link>
                </Button>
                <Button variant="ghost" className="justify-start gap-3" asChild>
                    <Link href="/lgu-dashboard/requests"><FileText />My Requests</Link>
                </Button>
                <Button variant="ghost" className="justify-start gap-3" asChild>
                    <Link href="/lgu-dashboard/projects"><Package />Approved Projects</Link>
                </Button>
                <Button variant="ghost" className="justify-between gap-3" asChild>
                    <Link href="#">
                      <span className="flex items-center gap-3"><BarChart />View Reports</span>
                    </Link>
                </Button>
                <Button variant="ghost" className="justify-start gap-3 mt-4" asChild>
                    <Link href="/"><LogOut />Logout</Link>
                </Button>
              </CardContent>
            </Card>
          </aside>
          <main className="lg:col-span-9">
            {children}
          </main>
        </div>
      </div>
      <footer className="bg-primary text-primary-foreground/80 py-4 mt-8">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-sm text-center">
                <p>&copy; {new Date().getFullYear()} Dredging Management System. All rights reserved.</p>
            </div>
        </footer>
    </div>
  );
}


export default function LGUDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthWrapper role="LGU">
      <LGULayout>{children}</LGULayout>
    </AuthWrapper>
  );
}
