

'use client';

import React, { useEffect, useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Save } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { User, UserRole } from '@/lib/types';
import { updateUserRole } from '@/app/actions';

const roleOptions: Exclude<UserRole, 'Admin'>[] = ['Facilitator', 'LGU'];

const changeRoleSchema = z.object({
  role: z.enum(roleOptions),
});

type ChangeRoleFormValues = z.infer<typeof changeRoleSchema>;

interface ChangeRoleDialogProps {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    user: User | null;
    onUserUpdate: (user: User) => void;
}

export function ChangeRoleDialog({ isOpen, setIsOpen, user, onUserUpdate }: ChangeRoleDialogProps) {
  const { toast } = useToast();
  const [isSubmitting, startTransition] = useTransition();

  const form = useForm<ChangeRoleFormValues>({
    resolver: zodResolver(changeRoleSchema),
    defaultValues: {
        role: 'Facilitator'
    }
  });
  
  useEffect(() => {
    if (user) {
        form.reset({
            role: user.role === 'Admin' ? 'Facilitator' : user.role
        });
    }
  }, [user, form]);


  async function onSubmit(data: ChangeRoleFormValues) {
    if (!user) return;

    startTransition(async () => {
        const result = await updateUserRole({ userId: user.id, role: data.role });
    
        if (result.success) {
            toast({
              title: 'Role Updated!',
              description: `The role for ${user.firstName} ${user.lastName} has been changed to ${data.role}.`,
            });
            onUserUpdate({ ...user, role: data.role });
            setIsOpen(false);
        } else {
            toast({
                title: "Error",
                description: result.message,
                variant: "destructive",
            });
        }
    });
  }

  if (!isOpen || !user) {
    return null;
  }
  
  if (user.role === 'Admin') {
      return null; // Should not happen if button is disabled, but a good safeguard.
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Change User Role</DialogTitle>
          <DialogDescription>
            Change the role for {user.firstName} {user.lastName}. Current role: <span className="font-semibold">{user.role}</span>
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
             <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>New Role</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a new role" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                {roleOptions.map((role) => (
                                    <SelectItem key={role} value={role}>{role}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                 {isSubmitting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                 ) : (
                    <Save className="mr-2 h-4 w-4" />
                 )}
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
