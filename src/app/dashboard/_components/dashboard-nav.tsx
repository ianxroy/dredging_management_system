
'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Package,
  Settings,
  BarChart,
  Users,
  Wrench,
  Mail,
  UserPlus,
  Trophy,
  MessageSquare,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { User } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';

interface DashboardNavProps {
  pendingRegistrationsCount: number;
  pendingRequestsCount: number;
}


export function DashboardNav({ pendingRegistrationsCount, pendingRequestsCount }: DashboardNavProps) {
  const pathname = usePathname();

  const navItems = [
    { href: '/dashboard', icon: Home, label: 'Dashboard' },
    {
      href: '/dashboard/user-requests',
      icon: UserPlus,
      label: 'User Requests',
      badge: pendingRegistrationsCount,
    },
    {
      href: '/dashboard/requests',
      icon: Mail,
      label: 'Project Requests',
      badge: pendingRequestsCount,
    },
    { href: '/dashboard/projects', icon: Package, label: 'Manage Projects' },
    { href: '/dashboard/users', icon: Users, label: 'Manage Users' },
    { href: '/dashboard/equipment', icon: Wrench, label: 'Equipment' },
    { href: '/dashboard/messenger', icon: MessageSquare, label: 'Messenger' },
    { href: '/dashboard/accomplishments', icon: Trophy, label: 'Accomplishments' },
    { href: '/dashboard/templates', icon: BarChart, label: 'Reports & Templates' },
    { href: '/dashboard/customize-page', icon: Settings, label: 'Customize Page' },
  ];

  return (
    <>
      {navItems.map((item) => {
        const isActive = pathname.startsWith(item.href) && (item.href !== '/dashboard' || pathname === '/dashboard');
        return (
          <Button
            key={item.href}
            variant={isActive ? 'secondary' : 'ghost'}
            className="justify-start gap-3"
            asChild
          >
            <Link href={item.href}>
              <div className="flex items-center justify-between w-full">
                <span className="flex items-center gap-3">
                  <item.icon />
                  {item.label}
                </span>
                {item.badge !== undefined && item.badge > 0 && <Badge variant="destructive">{item.badge}</Badge>}
              </div>
            </Link>
          </Button>
        );
      })}
    </>
  );
}
