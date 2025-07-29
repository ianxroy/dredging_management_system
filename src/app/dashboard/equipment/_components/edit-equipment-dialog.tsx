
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
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Save } from 'lucide-react';
import { updateEquipment } from '@/app/actions';
import { Textarea } from '@/components/ui/textarea';
import type { Equipment, Region } from '@/lib/types';
import Image from 'next/image';
import { useAuth } from '@/hooks/use-auth';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { regions } from '@/lib/data';

const editEquipmentSchema = z.object({
  dpcn: z.string().min(1, 'DPCN / DPWH No. is required.'),
  type: z.string().min(1, 'Equipment type is required.'),
  model: z.string().min(1, 'Model is required.'),
  region: z.string().min(1, 'Region is required.'),
  description: z.string().min(1, 'Description is required.'),
  engineSerialNumber: z.string().optional(),
  unitSerialNumber: z.string().optional(),
});

type EditEquipmentFormValues = z.infer<typeof editEquipmentSchema>;

interface EditEquipmentDialogProps {
  equipment: Equipment;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export function EditEquipmentDialog({ equipment, isOpen, setIsOpen }: EditEquipmentDialogProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [preview, setPreview] = React.useState<string | null>(null);

  const form = useForm<EditEquipmentFormValues>({
    resolver: zodResolver(editEquipmentSchema),
    values: {
      dpcn: equipment.dpcn,
      type: equipment.type,
      model: equipment.model,
      region: equipment.region,
      description: equipment.description,
      engineSerialNumber: equipment.engineSerialNumber || '',
      unitSerialNumber: equipment.unitSerialNumber || '',
    },
  });
  
  const isNationalAdmin = user?.role === 'Admin' && user?.region === 'National';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  async function onSubmit(data: EditEquipmentFormValues) {
    setIsSubmitting(true);
    
    const result = await updateEquipment({
        id: equipment.id,
        ...data,
        region: data.region as Region,
        imageDataUrl: preview || undefined,
    });

    if (result.success) {
      toast({
        title: 'Equipment Updated!',
        description: 'The equipment details have been saved.',
      });
      setIsOpen(false);
      setPreview(null);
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
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Edit Equipment</DialogTitle>
          <DialogDescription>
            Update details for {equipment.dpcn} - {equipment.type}.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6 content-start">
                  <FormField control={form.control} name="dpcn" render={({ field }) => (
                      <FormItem><FormLabel>DPCN / DPWH No.</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="type" render={({ field }) => (
                      <FormItem><FormLabel>Equipment Type</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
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
                                      {regions.filter(r => r !== 'National').map((region) => (
                                          <SelectItem key={region} value={region}>{region}</SelectItem>
                                      ))}
                                  </SelectContent>
                              </Select>
                               {!isNationalAdmin && (
                                  <FormDescription>
                                      Only National Admins can change region.
                                  </FormDescription>
                              )}
                              <FormMessage />
                          </FormItem>
                      )}
                  />
                  <FormField control={form.control} name="model" render={({ field }) => (
                      <FormItem><FormLabel>Model / Manufacturer</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="engineSerialNumber" render={({ field }) => (
                      <FormItem><FormLabel>Engine Serial No.</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="unitSerialNumber" render={({ field }) => (
                      <FormItem><FormLabel>Unit Serial No.</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="description" render={({ field }) => (
                      <FormItem className="md:col-span-2"><FormLabel>Description</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
              </div>

              <div className="md:col-span-1 space-y-2">
                <FormLabel>Equipment Photo</FormLabel>
                <div className="relative aspect-video w-full rounded-md border overflow-hidden">
                  <Image src={preview || equipment.imageUrl} alt={equipment.description} fill className="object-cover" />
                </div>
                <FormItem>
                    <FormControl>
                    <Input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                    />
                    </FormControl>
                    <FormMessage />
                </FormItem>
              </div>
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
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
