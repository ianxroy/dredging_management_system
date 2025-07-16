
'use client';

import React, { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User } from "@/lib/types";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "./ui/button";
import { LogOut, UserCog } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { UpdateProfileDialog } from './update-profile-dialog';

interface UserAvatarProps {
    user: User;
}

export function UserAvatar({ user }: UserAvatarProps) {
    const { signOut } = useAuth();
    const router = useRouter();
    const [isProfileDialogOpen, setProfileDialogOpen] = useState(false);

    const fullName = `${user.firstName} ${user.lastName}`;
    const fallback = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`;
    const avatarUrl = user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=3399CC&color=fff`;
    
    const handleLogout = async () => {
        await signOut();
        router.push('/login');
    };

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center gap-3 h-auto p-0 hover:bg-transparent">
                        <Avatar>
                            <AvatarImage src={avatarUrl} alt={fullName} />
                            <AvatarFallback>{fallback}</AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="font-semibold text-left">{fullName}</p>
                            <p className="text-xs text-muted-foreground text-left">{user.role}</p>
                        </div>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>My Account</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={() => setProfileDialogOpen(true)}>
                        <UserCog className="mr-2 h-4 w-4" />
                        <span>Update Profile</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={handleLogout}>
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>Logout</span>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <UpdateProfileDialog isOpen={isProfileDialogOpen} setIsOpen={setProfileDialogOpen} />
        </>
    )
}
