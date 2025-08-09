
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/use-auth';
import type { Conversation, Region, User } from '@/lib/types';
import { startOrGetConversation, getUsers } from '@/app/actions';
import { useRouter, useSearchParams } from 'next/navigation';
import { useDashboardRegion } from '../layout';
import { Card, CardContent } from '@/components/ui/card';
import { ConversationList } from './_components/conversation-list';
import { ChatWindow } from './_components/chat-window';
import { UserList } from './_components/user-list';
import { onSnapshot, collection, query, where, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Skeleton } from '@/components/ui/skeleton';
import { AnimatePresence, motion } from 'framer-motion';

export default function MessengerPage() {
  const { user, loading: authLoading } = useAuth();
  const { selectedRegion } = useDashboardRegion();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [users, setUsers] = useState<User[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'conversations' | 'users'>('conversations');

  const activeConversationId = searchParams.get('id');

  useEffect(() => {
    async function fetchInitialData() {
      if (!user) return;
      setLoading(true);
      const regionFilter = selectedRegion === 'National' ? undefined : selectedRegion;
      const fetchedUsers = await getUsers(regionFilter);
      setUsers(fetchedUsers.filter(u => u.id !== user.id && u.status === 'approved'));
      setLoading(false);
    }
    fetchInitialData();
  }, [user, selectedRegion]);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'conversations'),
      where('participantIds', 'array-contains', user.id),
      orderBy('lastUpdatedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const convos = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id,
        lastUpdatedAt: doc.data().lastUpdatedAt?.toDate()?.toISOString() || new Date().toISOString(),
      })) as Conversation[];
      setConversations(convos);
    });

    return () => unsubscribe();
  }, [user]);

  const handleSelectUser = async (otherUser: User) => {
    if (!user) return;
    const conversationId = await startOrGetConversation(user.id, otherUser.id);
    router.push(`/dashboard/messenger?id=${conversationId}`);
    setView('conversations');
  };

  const handleSelectConversation = (conversationId: string) => {
     router.push(`/dashboard/messenger?id=${conversationId}`);
  };

  if (authLoading || loading) {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[80vh]">
            <Card className="lg:col-span-1"><Skeleton className="h-full w-full" /></Card>
            <Card className="lg:col-span-2"><Skeleton className="h-full w-full" /></Card>
        </div>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[calc(100vh_-_12rem)]">
      <AnimatePresence>
        <motion.div
            key={view}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.3 }}
            className="lg:col-span-1 h-full"
        >
            {view === 'conversations' ? (
                <ConversationList
                    conversations={conversations}
                    currentUserId={user?.id || ''}
                    onSelectConversation={handleSelectConversation}
                    onNewMessage={() => setView('users')}
                    activeConversationId={activeConversationId}
                />
            ) : (
                <UserList
                    users={users}
                    onSelectUser={handleSelectUser}
                    onBack={() => setView('conversations')}
                />
            )}
        </motion.div>
      </AnimatePresence>

      <div className="lg:col-span-2 h-full">
         <ChatWindow
            key={activeConversationId}
            conversationId={activeConversationId}
            currentUserId={user?.id || ''}
        />
      </div>
    </div>
  );
}
