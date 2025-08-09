
'use client';

import React from 'react';
import type { Conversation } from '@/lib/types';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Plus, Users } from 'lucide-react';

interface ConversationListProps {
  conversations: Conversation[];
  currentUserId: string;
  onSelectConversation: (id: string) => void;
  onNewMessage: () => void;
  activeConversationId: string | null;
}

export function ConversationList({
  conversations,
  currentUserId,
  onSelectConversation,
  onNewMessage,
  activeConversationId,
}: ConversationListProps) {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex-row items-center justify-between">
        <h2 className="text-xl font-bold tracking-tight font-headline">Conversations</h2>
        <Button variant="ghost" size="icon" onClick={onNewMessage}>
          <Plus />
          <span className="sr-only">New Message</span>
        </Button>
      </CardHeader>
      <CardContent className="p-0 flex-1">
        <ScrollArea className="h-full">
          {conversations.length > 0 ? (
            conversations.map((convo) => {
              const otherParticipantId = convo.participantIds.find(id => id !== currentUserId);
              if (!otherParticipantId) return null;
              
              const participant = convo.participants[otherParticipantId];
              if (!participant) return null;

              const fallback = `${participant.firstName?.[0] || ''}${participant.lastName?.[0] || ''}`;

              return (
                <button
                  key={convo.id}
                  onClick={() => onSelectConversation(convo.id)}
                  className={cn(
                    "w-full text-left p-3 flex items-center gap-4 hover:bg-muted/50 transition-colors",
                    activeConversationId === convo.id && 'bg-muted'
                  )}
                >
                  <Avatar>
                    <AvatarImage src={participant.avatar} />
                    <AvatarFallback>{fallback}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 truncate">
                    <p className="font-semibold">{`${participant.firstName} ${participant.lastName}`}</p>
                    {convo.lastMessage && (
                      <p className="text-sm text-muted-foreground truncate">
                         {convo.lastMessage.senderId === currentUserId && 'You: '}
                         {convo.lastMessage.text}
                      </p>
                    )}
                  </div>
                </button>
              );
            })
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-4">
                <Users className="h-10 w-10 mb-2"/>
                <p className="font-semibold">No Conversations</p>
                <p className="text-sm">Click the '+' button to start a new chat with a user.</p>
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
