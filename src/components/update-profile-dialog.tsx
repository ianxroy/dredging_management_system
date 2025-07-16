

'use client';

import React, { useState } from 'react';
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
} from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Save, Upload } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { updateUserProfilePicture } from '@/app/actions';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import Image from 'next/image';

const profileSchema = z.object({
  avatarFile: z
    .custom<FileList>()
    .refine((files) => files?.length === 1, 'A profile picture is required.')
    .refine((files) => files?.[0]?.size <= 2_000_000, `Max file size is 2MB.`)
    .refine(
      (files) => ['image/jpeg', 'image/png', 'image/gif'].includes(files?.[0]?.type),
      'Only .jpg, .png, and .gif formats are supported.'
    ),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

interface UpdateProfileDialogProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export function UpdateProfileDialog({ isOpen, setIsOpen }: UpdateProfileDialogProps) {
  const { user, loading, refreshUser } = useAuth();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        form.setValue('avatarFile', e.target.files!);
        const reader = new FileReader();
        reader.onloadend = () => {
            setPreview(reader.result as string);
        };
        reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data: ProfileFormValues) => {
    if (!user || !preview) return;
    
    setIsSubmitting(true);
    try {
        const result = await updateUserProfilePicture(user.id, preview);
        if (result.success) {
            toast({
                title: 'Profile Updated!',
                description: 'Your profile picture has been changed.',
            });
            await refreshUser(); // Refresh user data from auth context
            setIsOpen(false);
            setPreview(null);
            form.reset();
        } else {
            throw new Error(result.message);
        }
    } catch (error: any) {
        toast({
            title: 'Update Failed',
            description: error.message || 'An error occurred.',
            variant: 'destructive',
        });
    } finally {
        setIsSubmitting(false);
    }
  };
  
  const fallback = user ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}` : '';

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Update Profile</DialogTitle>
          <DialogDescription>
            Change your profile picture.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="flex flex-col items-center gap-4">
                <Avatar className="h-32 w-32 border-4 border-muted">
                    <AvatarImage src={preview || user?.avatar} className="object-cover" />
                    <AvatarFallback className="text-4xl">{fallback}</AvatarFallback>
                </Avatar>
                <FormField
                    control={form.control}
                    name="avatarFile"
                    render={() => (
                        <FormItem>
                            <FormControl>
                                <Input 
                                    type="file" 
                                    accept="image/*"
                                    className="hidden" 
                                    ref={fileInputRef}
                                    onChange={handleFileChange}
                                />
                            </FormControl>
                            <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
                               <Upload className="mr-2 h-4 w-4" /> Upload New Picture
                            </Button>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting || !preview}>
                {isSubmitting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                Save
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
