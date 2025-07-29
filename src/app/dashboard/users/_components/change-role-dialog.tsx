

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
  FormDescription,
} from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Save } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { User, UserRole, Region } from '@/lib/types';
import { updateUserRole } from '@/app/actions';
import { regions } from '@/lib/data';
import { useAuth } from '@/hooks/use-auth';

const roleOptions: UserRole[] = ['Admin', 'Facilitator', 'LGU'];

const changeRoleSchema = z.object({
  role: z.enum(roleOptions),
  region: z.string().min(1, 'Region is required.'),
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
  const { user: currentUser } = useAuth();

  const form = useForm<ChangeRoleFormValues>({
    resolver: zodResolver(changeRoleSchema),
    defaultValues: {
        role: 'Facilitator',
        region: 'Region I'
    }
  });
  
  useEffect(() => {
    if (user) {
        form.reset({
            role: user.role,
            region: user.region
        });
    }
  }, [user, form]);

  const isNationalAdmin = currentUser?.role === 'Admin' && currentUser?.region === 'National';

  async function onSubmit(data: ChangeRoleFormValues) {
    if (!user) return;

    startTransition(async () => {
        const payload = {
          userId: user.id,
          role: data.role,
          region: isNationalAdmin ? (data.region as Region) : user.region,
        };
        const result = await updateUserRole(payload);
    
        if (result.success) {
            toast({
              title: 'User Updated!',
              description: `Details for ${user.firstName} ${user.lastName} have been updated.`,
            });
            onUserUpdate({ ...user, role: data.role, region: payload.region });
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
  
  const isTargetNationalAdmin = user.role === 'Admin' && user.region === 'National';
  if (isTargetNationalAdmin) {
    return null; // Should not happen if button is disabled, but a good safeguard.
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Change Role & Region</DialogTitle>
          <DialogDescription>
            Change the role and region for {user.firstName} {user.lastName}.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
            <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Role</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a role" />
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
             <FormField
                control={form.control}
                name="region"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Region</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value} disabled={!isNationalAdmin}>
                            <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a region" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                {regions.map((region) => (
                                    <SelectItem key={region} value={region}>{region}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                         {!isNationalAdmin && (
                            <FormDescription>
                                Only National Admins can change a user's region.
                            </FormDescription>
                        )}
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
