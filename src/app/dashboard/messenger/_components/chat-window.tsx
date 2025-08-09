
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { onSnapshot, collection, query, orderBy, doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Message, Conversation } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Send, Loader2, MessageSquareDashed } from 'lucide-react';
import { sendMessage } from '@/app/actions';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { ScrollArea } from '@/components/ui/scroll-area';

interface ChatWindowProps {
  conversationId: string | null;
  currentUserId: string;
}

export function ChatWindow({ conversationId, currentUserId }: ChatWindowProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [loading, setLoading] = useState(true);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!conversationId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const conversationRef = doc(db, 'conversations', conversationId);
    const messagesQuery = query(collection(conversationRef, 'messages'), orderBy('timestamp', 'asc'));

    const convoUnsub = onSnapshot(conversationRef, (doc) => {
        setConversation({ id: doc.id, ...doc.data() } as Conversation);
    });

    const messagesUnsub = onSnapshot(messagesQuery, (snapshot) => {
      const newMessages = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        timestamp: doc.data().timestamp?.toDate()?.toISOString() || new Date().toISOString()
      })) as Message[];
      setMessages(newMessages);
      setLoading(false);
    });

    return () => {
        convoUnsub();
        messagesUnsub();
    };
  }, [conversationId]);
  
  useEffect(() => {
    if (scrollAreaRef.current) {
        const viewport = scrollAreaRef.current.querySelector('div');
        if (viewport) {
           viewport.scrollTop = viewport.scrollHeight;
        }
    }
  }, [messages]);


  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !conversationId) return;

    setSending(true);
    await sendMessage(conversationId, currentUserId, newMessage);
    setNewMessage('');
    setSending(false);
  };
  
  const otherParticipant = conversation && Object.values(conversation.participants)
    .find((p, i) => conversation.participantIds[i] !== currentUserId);
  const otherParticipantId = conversation?.participantIds.find(id => id !== currentUserId);

  if (!conversationId) {
    return (
      <Card className="h-full flex items-center justify-center">
        <div className="text-center text-muted-foreground">
          <MessageSquareDashed className="mx-auto h-12 w-12" />
          <p className="mt-4">Select a conversation to start messaging</p>
        </div>
      </Card>
    );
  }

  if (loading) {
    return <Card className="h-full flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></Card>;
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="border-b flex-row items-center gap-4">
        {otherParticipant && (
             <Avatar>
                <AvatarImage src={otherParticipant.avatar} alt="Avatar" />
                <AvatarFallback>{`${otherParticipant.firstName?.[0] || ''}${otherParticipant.lastName?.[0] || ''}`}</AvatarFallback>
            </Avatar>
        )}
        <div>
            <h3 className="font-semibold">{otherParticipant?.firstName} {otherParticipant?.lastName}</h3>
            <p className="text-sm text-muted-foreground">
                {conversation?.participantIds.length === 2 ? 'Direct Message' : 'Group Chat'}
            </p>
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-0">
        <ScrollArea className="h-full" ref={scrollAreaRef}>
            <div className="p-4 space-y-4">
            {messages.map((message) => {
                const isCurrentUser = message.senderId === currentUserId;
                const participant = conversation?.participants[message.senderId];
                return (
                <div key={message.id} className={cn('flex items-end gap-2', isCurrentUser && 'justify-end')}>
                    {!isCurrentUser && (
                        <Avatar className="h-8 w-8">
                             <AvatarImage src={participant?.avatar} />
                             <AvatarFallback>{`${participant?.firstName?.[0] || ''}${participant?.lastName?.[0] || ''}`}</AvatarFallback>
                        </Avatar>
                    )}
                    <div className={cn(
                        'max-w-xs md:max-w-md lg:max-w-lg p-3 rounded-lg',
                        isCurrentUser ? 'bg-primary text-primary-foreground' : 'bg-muted'
                    )}>
                        <p className="text-sm">{message.text}</p>
                        <p className={cn('text-xs mt-1', isCurrentUser ? 'text-primary-foreground/70' : 'text-muted-foreground')}>
                            {formatDistanceToNow(new Date(message.timestamp), { addSuffix: true })}
                        </p>
                    </div>
                </div>
                );
            })}
            </div>
        </ScrollArea>
      </CardContent>
      <CardFooter className="pt-4 border-t">
        <form onSubmit={handleSendMessage} className="w-full flex items-center gap-2">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            autoComplete="off"
            disabled={sending}
          />
          <Button type="submit" disabled={sending || !newMessage.trim()}>
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </form>
      </CardFooter>
    </Card>
  );
}
