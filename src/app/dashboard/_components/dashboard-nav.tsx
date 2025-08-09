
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
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';

interface DashboardNavProps {
  pendingRegistrationsCount: number;
  pendingRequestsCount: number;
}

const NavLink = ({ href, icon: Icon, label, badge, pathname }: { href: string; icon: React.ElementType; label: string; badge?: number; pathname: string }) => {
    const isActive = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
    return (
        <Button
            variant={isActive ? 'secondary' : 'ghost'}
            className="justify-start gap-3 w-full"
            asChild
        >
            <Link href={href}>
                <div className="flex items-center justify-between w-full">
                    <span className="flex items-center gap-3">
                        <Icon />
                        {label}
                    </span>
                    {badge !== undefined && badge > 0 && <Badge variant="destructive">{badge}</Badge>}
                </div>
            </Link>
        </Button>
    );
};

const CollapsibleNavGroup = ({ title, icon: Icon, children, pathname, subPaths, badge }: { title: string; icon: React.ElementType; children: React.ReactNode; pathname: string; subPaths: string[], badge?: number }) => {
    const isParentActive = subPaths.some(path => pathname.startsWith(path));
    
    return (
        <Collapsible defaultOpen={isParentActive}>
            <CollapsibleTrigger asChild>
                <Button variant={isParentActive ? "secondary" : "ghost"} className="justify-between w-full">
                    <span className="flex items-center gap-3">
                        <Icon />
                        {title}
                    </span>
                     <div className="flex items-center gap-2">
                        {badge !== undefined && badge > 0 && <Badge variant="destructive">{badge}</Badge>}
                        <ChevronDown className="h-4 w-4 transition-transform duration-200 [&[data-state=open]]:-rotate-180" />
                    </div>
                </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="py-2 pl-6 space-y-2">
                {children}
            </CollapsibleContent>
        </Collapsible>
    );
}

export function DashboardNav({ pendingRegistrationsCount, pendingRequestsCount }: DashboardNavProps) {
  const pathname = usePathname();

  return (
    <div className="flex flex-col gap-2">
        <NavLink href="/dashboard" icon={Home} label="Dashboard" pathname={pathname} />
        
        <CollapsibleNavGroup
            title="User Management"
            icon={Users}
            pathname={pathname}
            subPaths={['/dashboard/user-requests', '/dashboard/users']}
            badge={pendingRegistrationsCount}
        >
            <NavLink href="/dashboard/user-requests" icon={UserPlus} label="User Requests" badge={pendingRegistrationsCount} pathname={pathname} />
            <NavLink href="/dashboard/users" icon={Users} label="Manage Users" pathname={pathname} />
        </CollapsibleNavGroup>
        
        <CollapsibleNavGroup
            title="Project Management"
            icon={Package}
            pathname={pathname}
            subPaths={['/dashboard/requests', '/dashboard/projects']}
            badge={pendingRequestsCount}
        >
            <NavLink href="/dashboard/requests" icon={Mail} label="Project Requests" badge={pendingRequestsCount} pathname={pathname} />
            <NavLink href="/dashboard/projects" icon={Package} label="Manage Projects" pathname={pathname} />
        </CollapsibleNavGroup>
        
        <NavLink href="/dashboard/equipment" icon={Wrench} label="Equipment" pathname={pathname} />
        <NavLink href="/dashboard/messenger" icon={MessageSquare} label="Messenger" pathname={pathname} />
        
        <CollapsibleNavGroup
            title="Content Management"
            icon={Settings}
            pathname={pathname}
            subPaths={['/dashboard/accomplishments', '/dashboard/customize-page']}
        >
            <NavLink href="/dashboard/accomplishments" icon={Trophy} label="Accomplishments" pathname={pathname} />
            <NavLink href="/dashboard/customize-page" icon={Settings} label="Customize Page" pathname={pathname} />
        </CollapsibleNavGroup>
        
        <NavLink href="/dashboard/templates" icon={BarChart} label="Reports & Templates" pathname={pathname} />
    </div>
  );
}
