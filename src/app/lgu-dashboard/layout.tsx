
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Logo } from '@/components/logo';
import { Badge } from '@/components/ui/badge';
import { NotificationBell } from '@/components/notification-bell';
import { getNotifications } from '../actions';

// Mock user for layout
const user = {
    id: 'user-lgu-01',
    name: "LGU Representative",
    role: "LGU",
    avatar: "https://ui-avatars.com/api/?name=LGU+Rep&background=33CC99&color=fff"
}

export default async function LGUDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  const notifications = await getNotifications(user.id);
  
  return (
    <div className="min-h-screen bg-gray-50/50">
      <header className="bg-card text-card-foreground shadow-md">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-4">
                <Logo />
                <div className="flex items-center gap-4">
                    <NotificationBell userId={user.id} initialNotifications={notifications} />
                    <div className="flex items-center gap-3">
                        <Avatar>
                            <AvatarImage src={user.avatar} alt={user.name} />
                            <AvatarFallback>{user.name.split(' ').map(n=>n[0]).join('')}</AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="font-semibold">{user.name}</p>
                            <p className="text-xs text-muted-foreground">{user.role}</p>
                        </div>
                    </div>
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
