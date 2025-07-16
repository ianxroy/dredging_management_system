
'use client';

import React, { useEffect } from 'react';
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
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Save } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { User, Suffix } from '@/lib/types';
import { lguData } from '@/lib/data';
import { updateUser } from '@/app/actions';

const suffixOptions: (Suffix | 'N/A')[] = ['N/A', 'Jr.', 'Sr.', 'I', 'II', 'III', 'IV', 'V'];
const provinceOptions = Object.keys(lguData.provinces);

const editUserSchema = z.object({
  lastName: z.string().min(1, 'Last name is required'),
  firstName: z.string().min(1, 'First name is required'),
  middleName: z.string().optional(),
  suffix: z.string().optional(),
  // Facilitator specific
  jobRole: z.string().optional(),
  // LGU specific
  province: z.string().optional(),
  lgu: z.string().optional(),
  headOfOffice: z.string().optional(),
  contactNo: z.string().optional(),
  address: z.string().optional(),
});

type EditUserFormValues = z.infer<typeof editUserSchema>;

interface EditUserDialogProps {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    user: User | null;
    onUserUpdate: (user: User) => void;
}

export function EditUserDialog({ isOpen, setIsOpen, user, onUserUpdate }: EditUserDialogProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const form = useForm<EditUserFormValues>({
    resolver: zodResolver(editUserSchema),
  });
  
  useEffect(() => {
    if (user) {
        form.reset({
            lastName: user.lastName,
            firstName: user.firstName,
            middleName: user.middleName,
            suffix: user.suffix,
            jobRole: user.jobRole,
            province: Object.keys(lguData.provinces).find(p => lguData.provinces[p as keyof typeof lguData.provinces].includes(user.lgu || '')) || '',
            lgu: user.lgu,
            headOfOffice: user.headOfOffice,
            contactNo: user.contactNo,
            address: user.address,
        });
    }
  }, [user, form]);

  const selectedProvince = form.watch('province');
  const municipalities = selectedProvince ? lguData.provinces[selectedProvince as keyof typeof lguData.provinces] : [];

  useEffect(() => {
    if (selectedProvince !== form.getValues('province')) {
        form.setValue('lgu', '');
    }
  }, [selectedProvince, form]);


  async function onSubmit(data: EditUserFormValues) {
    if (!user) return;

    setIsSubmitting(true);
    
    const result = await updateUser({ 
        userId: user.id, 
        ...data,
        suffix: data.suffix === 'N/A' ? undefined : (data.suffix as Suffix | undefined)
    });

    if (result.success && result.user) {
        toast({
          title: 'User Updated!',
          description: `The details for ${result.user.firstName} ${result.user.lastName} have been saved.`,
        });
        onUserUpdate(result.user);
        setIsOpen(false);
    } else {
        toast({
            title: "Error",
            description: result.message,
            variant: "destructive",
        });
    }

    setIsSubmitting(false);
  }

  if (!isOpen || !user) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Edit User Details</DialogTitle>
          <DialogDescription>
            Editing details for {user.email}.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
             <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="lastName" render={({ field }) => (
                    <FormItem><FormLabel>Last Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="firstName" render={({ field }) => (
                    <FormItem><FormLabel>First Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="middleName" render={({ field }) => (
                    <FormItem><FormLabel>Middle Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="suffix" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Suffix</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Select suffix..." /></SelectTrigger></FormControl>
                            <SelectContent>
                                {suffixOptions.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                )} />
            </div>

            {user.role === 'Facilitator' && (
                <FormField control={form.control} name="jobRole" render={({ field }) => (
                    <FormItem><FormLabel>Job Role / Position</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
            )}

            {user.role === 'LGU' && (
                <>
                 <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="province" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Province</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Select province..." /></SelectTrigger></FormControl>
                                <SelectContent>
                                    {provinceOptions.map(province => <SelectItem key={province} value={province}>{province}</SelectItem>)}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )} />
                    <FormField control={form.control} name="lgu" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Municipality / City</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value} disabled={!selectedProvince}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Select municipality/city..." /></SelectTrigger></FormControl>
                                <SelectContent>
                                    {municipalities.map(lgu => <SelectItem key={lgu} value={lgu}>{lgu}</SelectItem>)}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="headOfOffice" render={({ field }) => (
                        <FormItem><FormLabel>Head of Office</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="contactNo" render={({ field }) => (
                        <FormItem><FormLabel>Contact No.</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                </div>
                <FormField control={form.control} name="address" render={({ field }) => (
                    <FormItem><FormLabel>Address</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                </>
            )}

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
