

'use client'

import React, { useState, useMemo, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import type { User, UserRole, Region } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, UserCog, UserX, UserCheck, Trash2, Replace, FolderSearch, ArrowUpDown } from 'lucide-react';
import { EditUserDialog } from './edit-user-dialog';
import { updateUserStatus, deleteUser } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { ChangeRoleDialog } from './change-role-dialog';
import { useAuth } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';

type SortKey = 'name' | 'email' | 'role' | 'region';

interface UsersTableProps {
  users: User[];
  roleFilter: UserRole | 'All';
  selectedRegion: Region;
  onUserCountChange: (count: number) => void;
}

const getStatusVariant = (status: User['status']): "destructive" | "secondary" | "default" | "outline" | null | undefined => {
  switch (status) {
    case 'pending':
      return 'outline';
    case 'approved':
      return 'default';
    case 'rejected':
      return 'destructive';
    case 'suspended':
      return 'destructive';
    default:
      return 'secondary';
  }
};


export function UsersTable({ users: initialUsers, roleFilter, selectedRegion, onUserCountChange }: UsersTableProps) {
  const [users, setUsers] = useState(initialUsers);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);
  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: 'ascending' | 'descending' } | null>({ key: 'name', direction: 'ascending'});

  const { toast } = useToast();
  const { user: currentUser } = useAuth();
  
  const filteredUsers = useMemo(() => {
    let sortableItems = [...users];

    // Filter by Region first
    if (selectedRegion !== 'National') {
      sortableItems = sortableItems.filter(user => user.region === selectedRegion);
    }

    // Then filter by Role
    if (roleFilter !== 'All') {
      sortableItems = sortableItems.filter(user => user.role === roleFilter);
    }
    
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        let aValue, bValue;
        
        if(sortConfig.key === 'name') {
            aValue = `${a.lastName}, ${a.firstName}`.toLowerCase();
            bValue = `${b.lastName}, ${b.firstName}`.toLowerCase();
        } else {
            aValue = (a[sortConfig.key as keyof User] as string)?.toLowerCase() || '';
            bValue = (b[sortConfig.key as keyof User] as string)?.toLowerCase() || '';
        }

        if (aValue < bValue) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }

    return sortableItems;
  }, [users, roleFilter, sortConfig, selectedRegion]);

  useEffect(() => {
    onUserCountChange(filteredUsers.length);
  }, [filteredUsers, onUserCountChange]);

  const requestSort = (key: SortKey) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };
  
  const getSortIndicator = (key: SortKey) => {
    if (!sortConfig || sortConfig.key !== key) {
      return <ArrowUpDown className="ml-2 h-4 w-4 opacity-50" />;
    }
    return sortConfig.direction === 'ascending' ? '▲' : '▼';
  };


  const handleEdit = (user: User) => {
    setSelectedUser(user);
    setIsEditDialogOpen(true);
  };
  
  const handleRoleChangeClick = (user: User) => {
    setSelectedUser(user);
    setIsRoleDialogOpen(true);
  }
  
  const onUserUpdate = (updatedUser: User) => {
    setUsers(currentUsers => currentUsers.map(u => u.id === updatedUser.id ? updatedUser : u));
    initialUsers.splice(initialUsers.findIndex(u => u.id === updatedUser.id), 1, updatedUser);
  };
  
  const handleStatusChange = async (userId: string, newStatus: User['status']) => {
    const result = await updateUserStatus({ userId, status: newStatus });
    if (result.success) {
      toast({ title: "Status Updated", description: `User status changed to ${newStatus}.` });
      setUsers(currentUsers => currentUsers.map(u => u.id === userId ? { ...u, status: newStatus } : u));
    } else {
      toast({ title: "Error", description: result.message, variant: "destructive" });
    }
  };
  
  const handleDelete = async (userId: string) => {
    const result = await deleteUser(userId);
    if (result.success) {
      toast({ title: "User Deleted", description: `User has been successfully deleted.` });
      setUsers(currentUsers => currentUsers.filter(u => u.id !== userId));
    } else {
      toast({ title: "Error", description: result.message, variant: "destructive" });
    }
  };


  return (
    <>
      <div className="rounded-lg border shadow-sm bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                 <Button variant="ghost" onClick={() => requestSort('name')}>
                    User
                    <span className="ml-2">{getSortIndicator('name')}</span>
                </Button>
              </TableHead>
              <TableHead>
                <Button variant="ghost" onClick={() => requestSort('email')}>
                    Email
                    <span className="ml-2">{getSortIndicator('email')}</span>
                </Button>
              </TableHead>
              <TableHead>
                 <Button variant="ghost" onClick={() => requestSort('role')}>
                    Role
                    <span className="ml-2">{getSortIndicator('role')}</span>
                </Button>
              </TableHead>
              <TableHead>
                 <Button variant="ghost" onClick={() => requestSort('region')}>
                    Region
                    <span className="ml-2">{getSortIndicator('region')}</span>
                </Button>
              </TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => {
                const fullName = `${user.lastName}, ${user.firstName} ${user.middleName || ''} ${user.suffix || ''}`.trim();
                const fallback = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`;
                const avatarUrl = user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=3399CC&color=fff`;
                
                const isNationalAdmin = user.role === 'Admin' && user.region === 'National';
                const displayRole = isNationalAdmin ? 'National Admin' : user.role;
                const isOtherNationalAdmin = isNationalAdmin && user.id !== currentUser?.id;

                return (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={avatarUrl} alt={fullName} />
                          <AvatarFallback>{fallback}</AvatarFallback>
                        </Avatar>
                        <span>{fullName}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{user.email}</TableCell>
                    <TableCell>{displayRole}</TableCell>
                    <TableCell>{user.region}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(user.status)} className="capitalize">{user.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                       <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0" disabled={isOtherNationalAdmin}>
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => handleEdit(user)}>
                            <UserCog className="mr-2 h-4 w-4" />
                            <span>Edit User</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleRoleChangeClick(user)}>
                            <Replace className="mr-2 h-4 w-4" />
                            <span>Change Role/Region</span>
                          </DropdownMenuItem>
                          
                          <DropdownMenuSeparator />
                          {user.status === 'approved' && (
                            <DropdownMenuItem onClick={() => handleStatusChange(user.id, 'suspended')}>
                              <UserX className="mr-2 h-4 w-4" />
                              <span>Suspend</span>
                            </DropdownMenuItem>
                          )}
                          {user.status === 'suspended' && (
                             <DropdownMenuItem onClick={() => handleStatusChange(user.id, 'approved')}>
                              <UserCheck className="mr-2 h-4 w-4" />
                              <span>Reactivate</span>
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive focus:bg-destructive/10 focus:text-destructive">
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  <span>Delete User</span>
                                </DropdownMenuItem>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This action cannot be undone. This will permanently delete the user's account and all associated data.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(user.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                )
              })
            ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                     <div className="flex justify-center items-center gap-2 text-muted-foreground">
                       <FolderSearch className="h-5 w-5" />
                       No users found matching your criteria.
                    </div>
                  </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {selectedUser && (
        <EditUserDialog
          isOpen={isEditDialogOpen}
          setIsOpen={setIsEditDialogOpen}
          user={selectedUser}
          onUserUpdate={onUserUpdate}
        />
      )}
      {selectedUser && (
         <ChangeRoleDialog
          isOpen={isRoleDialogOpen}
          setIsOpen={setIsRoleDialogOpen}
          user={selectedUser}
          onUserUpdate={onUserUpdate}
        />
      )}
    </>
  )
}
