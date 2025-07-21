
'use client';

import React from 'react';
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
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, PlusCircle, Save } from 'lucide-react';
import { addEquipment } from '@/app/actions';
import { Textarea } from '@/components/ui/textarea';

const newEquipmentSchema = z.object({
  dpcn: z.string().min(1, 'DPCN / DPWH No. is required.'),
  type: z.string().min(1, 'Equipment type is required.'),
  model: z.string().min(1, 'Model is required.'),
  description: z.string().min(1, 'Description is required.'),
  engineSerialNumber: z.string().optional(),
  unitSerialNumber: z.string().optional(),
});

type NewEquipmentFormValues = z.infer<typeof newEquipmentSchema>;

export function AddEquipmentDialog() {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const form = useForm<NewEquipmentFormValues>({
    resolver: zodResolver(newEquipmentSchema),
    defaultValues: {
      dpcn: '',
      type: '',
      model: '',
      description: '',
      engineSerialNumber: '',
      unitSerialNumber: '',
    },
  });

  async function onSubmit(data: NewEquipmentFormValues) {
    setIsSubmitting(true);
    const result = await addEquipment(data);

    if (result.success) {
      toast({
        title: 'Equipment Added!',
        description: `Successfully added ${data.dpcn} to the fleet.`,
      });
      setIsOpen(false);
      form.reset();
    } else {
      toast({
        title: "Error",
        description: result.message,
        variant: "destructive",
      });
    }

    setIsSubmitting(false);
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2" />
          Add New Equipment
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Add New Equipment</DialogTitle>
          <DialogDescription>
            Enter the details for a new piece of equipment to add to the fleet.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField control={form.control} name="dpcn" render={({ field }) => (
                  <FormItem><FormLabel>DPCN / DPWH No.</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="type" render={({ field }) => (
                  <FormItem><FormLabel>Equipment Type</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="model" render={({ field }) => (
                  <FormItem><FormLabel>Model / Manufacturer</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="description" render={({ field }) => (
                  <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>
              )} />
               <FormField control={form.control} name="engineSerialNumber" render={({ field }) => (
                  <FormItem><FormLabel>Engine Serial No.</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
               <FormField control={form.control} name="unitSerialNumber" render={({ field }) => (
                  <FormItem><FormLabel>Unit Serial No.</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
            </div>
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
                Save Equipment
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

    