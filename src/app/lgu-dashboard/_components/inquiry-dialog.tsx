
'use client';

import React, { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Send } from 'lucide-react';
import { submitInquiry } from '@/app/actions';

const inquirySchema = z.object({
  message: z.string().min(10, 'Please provide a more detailed inquiry.').max(500, 'Message is too long.'),
});

type InquiryFormValues = z.infer<typeof inquirySchema>;

interface InquiryDialogProps {
  projectId: string;
  projectName: string;
  lguId: string;
  children: React.ReactNode;
}

export function InquiryDialog({ projectId, projectName, lguId, children }: InquiryDialogProps) {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const form = useForm<InquiryFormValues>({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      message: '',
    },
  });

  const onSubmit = (data: InquiryFormValues) => {
    startTransition(async () => {
      const result = await submitInquiry({
        projectId,
        projectName,
        lguId,
        message: data.message,
      });

      if (result.success) {
        toast({
          title: "Inquiry Sent!",
          description: "Your message has been sent to the administrator.",
        });
        setIsOpen(false);
        form.reset();
      } else {
        toast({
          title: "Failed to Send",
          description: result.message,
          variant: "destructive",
        });
      }
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">{children}</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Inquire for Updates</DialogTitle>
          <DialogDescription>
            Send a message to the administrator regarding "{projectName}".
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
             <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Your Inquiry</FormLabel>
                        <FormControl>
                            <Textarea
                                placeholder="e.g., 'Good day! We would like to follow up on the status of the equipment mobilization...'"
                                className="min-h-[120px]"
                                {...field}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Send className="mr-2 h-4 w-4" />
                )}
                Send Inquiry
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
