
'use client';

import React from 'react';
import type { User } from '@/lib/types';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ArrowLeft } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface UserListProps {
  users: User[];
  onSelectUser: (user: User) => void;
  onBack: () => void;
}

export function UserList({ users, onSelectUser, onBack }: UserListProps) {
  const [searchTerm, setSearchTerm] = React.useState('');

  const filteredUsers = users.filter(user =>
    `${user.firstName} ${user.lastName}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex-row items-center gap-2">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft />
        </Button>
        <Input 
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
        />
      </CardHeader>
      <CardContent className="p-0 flex-1">
        <ScrollArea className="h-full">
          {filteredUsers.map((user) => (
            <button
              key={user.id}
              onClick={() => onSelectUser(user)}
              className="w-full text-left p-3 flex items-center gap-4 hover:bg-muted/50 transition-colors"
            >
              <Avatar className="relative">
                <AvatarImage src={user.avatar} />
                <AvatarFallback>{`${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`}</AvatarFallback>
                {user.isOnline && <div className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-green-500 border border-background"></div>}
              </Avatar>
              <div className="flex-1 truncate">
                <p className="font-semibold">{`${user.firstName} ${user.lastName}`}</p>
                <p className="text-sm text-muted-foreground">{user.role}</p>
              </div>
            </button>
          ))}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
