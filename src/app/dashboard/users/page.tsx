

'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import { getUsers } from "@/app/actions";
import { UsersTable } from "./_components/users-table";
import type { Region, User, UserRole } from "@/lib/types";
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Users as UsersIcon } from 'lucide-react';

interface ManageUsersPageProps {
  selectedRegion?: Region;
}

const roleOptions: (UserRole | 'All')[] = ['All', 'Admin', 'Facilitator', 'LGU'];

export default function ManageUsersPage({ selectedRegion = 'National' }: ManageUsersPageProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState<UserRole | 'All'>('All');
  const [userCount, setUserCount] = useState(0);
  
  // We fetch all users once and let the table component do the filtering client-side
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    const fetchedUsers = await getUsers(); // Fetch all users
    setUsers(fetchedUsers);
    setLoading(false);
  }, []);
  
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  
  return (
    <div className="space-y-6">
       <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
            <h2 className="text-3xl font-bold tracking-tight font-headline">Manage Users</h2>
            <p className="text-muted-foreground">
            View, edit, and manage user accounts for {selectedRegion}.
            </p>
        </div>
        <Select value={roleFilter} onValueChange={(value) => setRoleFilter(value as UserRole | 'All')}>
            <SelectTrigger className="w-full sm:w-[180px]">
                <UsersIcon className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Filter by role..." />
            </SelectTrigger>
            <SelectContent>
                {roleOptions.map(role => (
                    <SelectItem key={role} value={role}>{role === 'All' ? 'All Roles' : role}</SelectItem>
                ))}
            </SelectContent>
        </Select>
      </div>

      <Card>
         <CardHeader>
            <CardTitle>User List</CardTitle>
            <CardDescription>
                A total of {userCount} user(s) found.
            </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
             <div className="p-4 space-y-2">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
             </div>
          ) : (
             <UsersTable 
                users={users} 
                roleFilter={roleFilter} 
                selectedRegion={selectedRegion} 
                onUserCountChange={setUserCount}
              />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
