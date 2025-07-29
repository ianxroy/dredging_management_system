
'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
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
import { Loader2, UserPlus } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth.tsx';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Suffix, Region } from '@/lib/types';
import { lguData, regions } from '@/lib/data';

const suffixOptions: (Suffix | 'N/A')[] = ['N/A', 'Jr.', 'Sr.', 'I', 'II', 'III', 'IV', 'V'];
const provinceOptions = Object.keys(lguData.provinces);
const regionOptions = regions.filter(r => r !== 'National');

const formSchema = z.object({
  lastName: z.string().min(1, 'Last name is required'),
  firstName: z.string().min(1, 'First name is required'),
  middleName: z.string().optional(),
  suffix: z.string().optional(),
  region: z.string().min(1, 'A region must be selected'),
  province: z.string().min(1, 'Province is required'),
  lgu: z.string().min(1, 'Municipality/City is required'),
  headOfOffice: z.string().min(1, 'Head of Office is required'),
  contactNo: z.string().min(1, 'Contact number is required'),
  address: z.string().min(1, 'Address is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type FormValues = z.infer<typeof formSchema>;

export function LguRegisterForm() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = React.useState(false);
  const router = useRouter();
  const { signUp } = useAuth();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      lastName: '',
      firstName: '',
      middleName: '',
      suffix: '',
      region: '',
      province: '',
      lgu: '',
      headOfOffice: '',
      contactNo: '',
      address: '',
      email: '',
      password: '',
    },
  });

  const selectedProvince = form.watch('province');
  const municipalities = selectedProvince ? lguData.provinces[selectedProvince as keyof typeof lguData.provinces] : [];

  React.useEffect(() => {
    form.setValue('lgu', '');
  }, [selectedProvince, form]);


  async function onSubmit(data: FormValues) {
    setIsLoading(true);
    try {
        const { email, password, ...rest } = data;
        const payload = {
            ...rest,
            suffix: rest.suffix === 'N/A' ? undefined : (rest.suffix as Suffix | undefined),
            region: rest.region as Region
        };

        const result = await signUp(email, password, {
            role: 'LGU',
            ...payload
        });

        if (result.success) {
            toast({
                title: 'Registration Successful!',
                description: 'Your account has been created and is pending admin approval.',
            });
            router.push('/pending-approval');
        } else {
            throw new Error(result.error);
        }
    } catch (error: any) {
        toast({
            title: 'Registration Failed',
            description: error.message,
            variant: 'destructive',
        });
    } finally {
        setIsLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
        
        <FormField
            control={form.control}
            name="region"
            render={({ field }) => (
                <FormItem>
                    <FormLabel>Region</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select your region..." /></SelectTrigger></FormControl>
                        <SelectContent>
                            {regionOptions.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                </FormItem>
            )}
        />
        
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
        <FormField control={form.control} name="email" render={({ field }) => (
            <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="password" render={({ field }) => (
            <FormItem><FormLabel>Password</FormLabel><FormControl><Input type="password" {...field} /></FormControl><FormMessage /></FormItem>
        )} />

        <div className="flex flex-col gap-4 pt-4">
          <Button type="submit" disabled={isLoading} className="w-full">
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
            Register as LGU
          </Button>
          <Button variant="link" size="sm" asChild className="font-normal">
              <Link href="/login">Already have an account? Log in</Link>
          </Button>
        </div>
      </form>
    </Form>
  );
}
