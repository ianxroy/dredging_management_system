
'use client';

import React, { useState, useEffect } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import type { Notification } from '@/lib/types';
import { getNotifications, markNotificationsAsRead } from '@/app/actions';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';

interface NotificationBellProps {
  userId: string;
  initialNotifications: Notification[];
}

export function NotificationBell({ userId, initialNotifications }: NotificationBellProps) {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [isOpen, setIsOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleOpenChange = async (open: boolean) => {
    setIsOpen(open);
    if (open && unreadCount > 0) {
      const unreadIds = notifications.filter(n => !n.read).map(n => n.id);
      await markNotificationsAsRead(userId, unreadIds);
      
      const updatedNotifications = await getNotifications(userId);
      setNotifications(updatedNotifications);
    }
  };

  useEffect(() => {
      // This could be replaced with a real-time listener (e.g., Firestore onSnapshot)
      // for a more dynamic experience.
      const interval = setInterval(async () => {
          if (!isOpen) {
              const latestNotifications = await getNotifications(userId);
              setNotifications(latestNotifications);
          }
      }, 30000); // Poll for new notifications every 30 seconds

      return () => clearInterval(interval);
  }, [userId, isOpen]);

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute top-1 right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
            >
              {unreadCount}
            </Badge>
          )}
          <span className="sr-only">Notifications</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0">
        <div className="p-4">
            <h4 className="font-medium">Notifications</h4>
        </div>
        <Separator />
        <ScrollArea className="h-96">
            {notifications.length > 0 ? (
                <div className="flex flex-col">
                    {notifications.map((notif) => (
                        <Link
                            key={notif.id}
                            href={notif.link}
                            className="p-4 text-sm hover:bg-muted/50"
                        >
                            <p className={!notif.read ? 'font-semibold' : ''}>{notif.message}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                                {new Date(notif.timestamp).toLocaleString()}
                            </p>
                        </Link>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center text-center p-8 text-muted-foreground gap-2">
                    <CheckCheck className="h-8 w-8"/>
                    <p className="text-sm font-medium">All caught up!</p>
                    <p className="text-xs">You have no new notifications.</p>
                </div>
            )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
