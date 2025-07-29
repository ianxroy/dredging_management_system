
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
  FormDescription,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, PlusCircle, Save } from 'lucide-react';
import { addEquipment } from '@/app/actions';
import { Textarea } from '@/components/ui/textarea';
import Image from 'next/image';
import type { Region } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { regions } from '@/lib/data';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useDashboardRegion } from '../../layout';

const newEquipmentSchema = z.object({
  dpcn: z.string().min(1, 'DPCN / DPWH No. is required.'),
  type: z.string().min(1, 'Equipment type is required.'),
  model: z.string().min(1, 'Model is required.'),
  region: z.string().min(1, 'Region is required.'),
  description: z.string().min(1, 'Description is required.'),
  engineSerialNumber: z.string().optional(),
  unitSerialNumber: z.string().optional(),
  image: z.custom<FileList>().optional(),
});

type NewEquipmentFormValues = z.infer<typeof newEquipmentSchema>;

interface AddEquipmentDialogProps {
  onEquipmentAdded: () => void;
}

export function AddEquipmentDialog({ onEquipmentAdded }: AddEquipmentDialogProps) {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [preview, setPreview] = React.useState<string | null>(null);
  const { user } = useAuth();
  const { selectedRegion } = useDashboardRegion();
  
  const isNationalAdmin = user?.role === 'Admin' && user?.region === 'National';

  const form = useForm<NewEquipmentFormValues>({
    resolver: zodResolver(newEquipmentSchema),
    defaultValues: {
      dpcn: '',
      type: '',
      model: '',
      region: isNationalAdmin ? (selectedRegion === 'National' ? '' : selectedRegion) : user?.region,
      description: '',
      engineSerialNumber: '',
      unitSerialNumber: '',
    },
  });
  
  // Sync form default with selected dashboard region if national admin is viewing
  React.useEffect(() => {
    if (isNationalAdmin) {
      form.setValue('region', selectedRegion === 'National' ? '' : selectedRegion);
    }
  }, [selectedRegion, isNationalAdmin, form]);


  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  async function onSubmit(data: NewEquipmentFormValues) {
    setIsSubmitting(true);
    const formData = new FormData();
    
    const finalData = { ...data };
    if (!isNationalAdmin && user) {
      finalData.region = user.region;
    }
    
    Object.entries(finalData).forEach(([key, value]) => {
      if (key === 'image' && value instanceof FileList) {
        if(value.length > 0) formData.append('image', value[0]);
      } else if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    });

    const result = await addEquipment(formData);

    if (result.success) {
      toast({
        title: 'Equipment Added!',
        description: `Successfully added ${data.dpcn} to the fleet.`,
      });
      onEquipmentAdded();
      setIsOpen(false);
      form.reset();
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
    <Dialog open={isOpen} onOpenChange={(open) => {
      if (!open) {
        form.reset();
        setPreview(null);
      }
      setIsOpen(open);
    }}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2" />
          Add New Equipment
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Add New Equipment</DialogTitle>
          <DialogDescription>
            Enter the details for a new piece of equipment.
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
                              <Select onValueChange={field.onChange} value={field.value} disabled={!isNationalAdmin}>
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
                                      Equipment will be assigned to your region.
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
                <FormLabel>Equipment Photo (Optional)</FormLabel>
                <div className="relative aspect-video w-full rounded-md border overflow-hidden">
                  <Image src={preview || 'https://placehold.co/600x400.png'} alt="Equipment preview" fill className="object-cover" />
                </div>
                <FormField
                  control={form.control}
                  name="image"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            field.onChange(e.target.files);
                            handleFileChange(e);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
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
                Save Equipment
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
