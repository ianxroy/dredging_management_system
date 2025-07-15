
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
  Mail,
  UserPlus,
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
import { NotificationBell } from '@/components/notification-bell';
import { getNotifications, getProjectRequests, getProjects, getUsers, getRegistrationRequests } from '../actions';
import { AuthWrapper } from '@/components/auth-wrapper';


export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = {
      id: 'user-admin-01',
      name: "Admin User",
      role: "Administrator",
      email: "admin@dpwh.gov.ph",
      avatar: "https://ui-avatars.com/api/?name=Admin+User&background=3399CC&color=fff"
  }
  
  const notifications = await getNotifications(user.id);
  const requests = await getProjectRequests();
  const projects = await getProjects();
  const users = await getUsers();
  const registrationRequests = await getRegistrationRequests();

  const pendingRequestsCount = requests.length;
  const pendingRegistrationsCount = registrationRequests.length;
  const completedProjectsCount = projects.filter(p => p.completionData).length;

  return (
    <AuthWrapper role="Admin">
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
                              <p className="text-xs text-muted-foreground">{user.email}</p>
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
                      <Link href="/dashboard/user-requests">
                          <span className="flex items-center gap-3"><UserPlus />User Requests</span>
                          {pendingRegistrationsCount > 0 && <Badge variant="destructive">{pendingRegistrationsCount}</Badge>}
                      </Link>
                  </Button>
                  <Button variant="ghost" className="justify-between gap-3" asChild>
                      <Link href="/dashboard/requests">
                          <span className="flex items-center gap-3"><Mail />Project Requests</span>
                          {pendingRequestsCount > 0 && <Badge variant="destructive">{pendingRequestsCount}</Badge>}
                      </Link>
                  </Button>
                  <Button variant="ghost" className="justify-start gap-3" asChild>
                      <Link href="/dashboard/projects"><Package />Manage Projects</Link>
                  </Button>
                  <Button variant="ghost" className="justify-start gap-3" asChild>
                      <Link href="/dashboard/users"><Users />Manage Users</Link>
                  </Button>
                  <Button variant="ghost" className="justify-start gap-3" asChild>
                      <Link href="/dashboard/equipment"><Wrench />Equipment</Link>
                  </Button>
                  <Button variant="ghost" className="justify-start gap-3" asChild>
                      <Link href="/dashboard/templates"><BarChart />Reports & Templates</Link>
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
                              <span>{users.length}</span>
                          </div>
                          <Progress value={(users.length / 50) * 100} />
                      </div>
                      <div>
                          <div className="flex justify-between text-sm mb-1">
                              <span>Tasks Completed</span>
                              <span>{completedProjectsCount}</span>
                          </div>
                          <Progress value={projects.length > 0 ? (completedProjectsCount / projects.length) * 100 : 0} />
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
    </AuthWrapper>
  );
}
