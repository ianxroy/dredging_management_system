import React from 'react';
import Link from 'next/link';
import {
  Home,
  Package,
  Settings,
  LogOut,
  BarChart,
  Users,
  Wrench,
  Bell,
  Mail,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Logo } from '@/components/logo';
import { Badge } from '@/components/ui/badge';

// Mock user for layout
const user = {
    name: "Admin User",
    role: "Administrator",
    avatar: "https://ui-avatars.com/api/?name=Admin+User&background=3399CC&color=fff"
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50/50">
      <header className="bg-card text-card-foreground shadow-md">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-4">
                <Logo />
                <div className="flex items-center gap-4">
                     <div className="relative">
                        <Button variant="ghost" size="icon">
                            <Bell />
                            <span className="sr-only">Notifications</span>
                        </Button>
                        <span className="absolute top-1 right-1 h-2.5 w-2.5 rounded-full bg-destructive border-2 border-card"></span>
                    </div>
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
                    <Link href="/dashboard"><Home />Dashboard</Link>
                </Button>
                <Button variant="ghost" className="justify-between gap-3" asChild>
                    <Link href="/dashboard/requests">
                        <span className="flex items-center gap-3"><Mail />Project Requests</span>
                        <Badge variant="destructive">1</Badge>
                    </Link>
                </Button>
                 <Button variant="ghost" className="justify-start gap-3" asChild>
                    <Link href="/dashboard/projects"><Package />Manage Projects</Link>
                </Button>
                 <Button variant="ghost" className="justify-start gap-3" asChild>
                    <Link href="#"><Users />Manage Users</Link>
                </Button>
                 <Button variant="ghost" className="justify-start gap-3" asChild>
                    <Link href="#"><Wrench />Equipment</Link>
                </Button>
                 <Button variant="ghost" className="justify-start gap-3" asChild>
                    <Link href="#"><BarChart />View Reports</Link>
                </Button>
                 <Button variant="ghost" className="justify-start gap-3" asChild>
                    <Link href="/dashboard/settings"><Settings />Settings</Link>
                </Button>
                 <Button variant="ghost" className="justify-start gap-3 mt-4" asChild>
                    <Link href="/"><LogOut />Logout</Link>
                </Button>
              </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>System Status</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <div className="flex justify-between text-sm mb-1">
                            <span>Storage</span>
                            <span>65%</span>
                        </div>
                        <Progress value={65} />
                    </div>
                    <div>
                        <div className="flex justify-between text-sm mb-1">
                            <span>Active Users</span>
                            <span>18</span>
                        </div>
                        <Progress value={45} />
                    </div>
                    <div>
                        <div className="flex justify-between text-sm mb-1">
                            <span>Tasks Completed</span>
                            <span>78%</span>
                        </div>
                        <Progress value={78} />
                    </div>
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
