
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { onSnapshot, collection, query, orderBy, doc, getDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Message, Conversation, User } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Send, Loader2, MessageSquareDashed, ThumbsUp } from 'lucide-react';
import { sendMessage } from '@/app/actions';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';


interface ChatWindowProps {
  conversationId: string | null;
  currentUserId: string;
}

export function ChatWindow({ conversationId, currentUserId }: ChatWindowProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [otherParticipant, setOtherParticipant] = useState<User | null>(null);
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
    const otherParticipantId = conversation?.participantIds.find(id => id !== currentUserId);
    if (!otherParticipantId) {
        setOtherParticipant(null);
        return;
    }

    const unsub = onSnapshot(doc(db, 'users', otherParticipantId), (doc) => {
        if(doc.exists()){
            const data = doc.data();
            const lastSeen = data.lastSeen instanceof Timestamp ? data.lastSeen.toDate().toISOString() : undefined;
            setOtherParticipant({id: doc.id, ...data, lastSeen} as User);
        }
    });

    return () => unsub();
  }, [conversation, currentUserId]);


  useEffect(() => {
    if (scrollAreaRef.current) {
        const viewport = scrollAreaRef.current.querySelector('div');
        if (viewport) {
           viewport.scrollTop = viewport.scrollHeight;
        }
    }
  }, [messages]);


  const handleSendMessage = async (e: React.FormEvent, messageText?: string) => {
    e.preventDefault();
    const textToSend = messageText || newMessage.trim();

    if (!textToSend || !conversationId) return;

    setSending(true);
    await sendMessage(conversationId, currentUserId, textToSend);
    setNewMessage('');
    setSending(false);
  };
  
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

  if (loading || !otherParticipant) {
    return <Card className="h-full flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></Card>;
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="border-b flex-row items-center gap-4">
         <Avatar className="relative">
            <AvatarImage src={otherParticipant.avatar} alt="Avatar" />
            <AvatarFallback>{`${otherParticipant.firstName?.[0] || ''}${otherParticipant.lastName?.[0] || ''}`}</AvatarFallback>
            {otherParticipant.isOnline && <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-500 border-2 border-background"></div>}
        </Avatar>
        <div>
            <h3 className="font-semibold">{otherParticipant?.firstName} {otherParticipant?.lastName}</h3>
            {otherParticipant.isOnline ? (
                <Badge variant="secondary" className="bg-green-100 text-green-800">Online</Badge>
            ) : otherParticipant.lastSeen ? (
                <p className="text-sm text-muted-foreground">
                    Active {formatDistanceToNow(new Date(otherParticipant.lastSeen), { addSuffix: true })}
                </p>
            ) : (
                 <p className="text-sm text-muted-foreground">Offline</p>
            )}
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-0">
        <ScrollArea className="h-full" ref={scrollAreaRef}>
            <div className="p-4 space-y-4">
            {messages.map((message) => {
                const isCurrentUser = message.senderId === currentUserId;
                const participantData = isCurrentUser ? null : conversation?.participants[message.senderId];
                return (
                <div key={message.id} className={cn('flex items-end gap-2', isCurrentUser && 'justify-end')}>
                    {!isCurrentUser && (
                        <Avatar className="h-8 w-8">
                             <AvatarImage src={participantData?.avatar} />
                             <AvatarFallback>{`${participantData?.firstName?.[0] || ''}${participantData?.lastName?.[0] || ''}`}</AvatarFallback>
                        </Avatar>
                    )}
                    <div className={cn(
                        'max-w-xs md:max-w-md lg:max-w-lg p-3 rounded-lg',
                        message.text === '👍' ? 'text-4xl bg-transparent' : 'bg-muted',
                        isCurrentUser && (message.text !== '👍' && 'bg-primary text-primary-foreground')
                    )}>
                        <p className="text-sm">{message.text}</p>
                        <p className={cn('text-xs mt-1', isCurrentUser ? 'text-primary-foreground/70' : 'text-muted-foreground', message.text === '👍' ? 'hidden': '')}>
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
           <Button type="button" variant="ghost" size="icon" disabled={sending} onClick={(e) => handleSendMessage(e, '👍')}>
              <ThumbsUp className="h-5 w-5"/>
              <span className="sr-only">Send Like</span>
           </Button>
          <Button type="submit" disabled={sending || !newMessage.trim()}>
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </form>
      </CardFooter>
    </Card>
  );
}
