
'use client';

import React, { useEffect, useState } from 'react';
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
import { Send, Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { User, ProjectRequest, Region, Equipment } from '@/lib/types';
import { createProjectFromRequest, getEquipment } from '@/app/actions';

const newProjectSchema = z.object({
  projectName: z.string().min(1, 'Project name is required.'),
  projectLocation: z.string().min(1, 'Project location is required.'),
  dredgeDpcn: z.string().min(1, 'A Dredge DPCN must be selected.'),
  equipmentType: z.string().min(1, 'Equipment type is required.'),
  facilitatorId: z.string().min(1, 'A facilitator must be assigned.'),
  office: z.string().min(1, 'Office is required.'),
  dredgeMaster: z.string().min(1, 'Dredge Master is required.'),
  projectEngineer: z.string().min(1, 'Project Engineer is required.'),
});

type NewProjectFormValues = z.infer<typeof newProjectSchema>;

interface NewProjectFormDialogProps {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    request: ProjectRequest | null;
    facilitators: User[];
}

export function NewProjectFormDialog({ isOpen, setIsOpen, request, facilitators }: NewProjectFormDialogProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [availableEquipment, setAvailableEquipment] = useState<Equipment[]>([]);
  const [loadingEquipment, setLoadingEquipment] = useState(true);

  const form = useForm<NewProjectFormValues>({
    resolver: zodResolver(newProjectSchema),
    defaultValues: {
      projectName: '',
      projectLocation: '',
      dredgeDpcn: '',
      equipmentType: '',
      facilitatorId: '',
      office: '',
      dredgeMaster: '',
      projectEngineer: '',
    },
  });

  useEffect(() => {
    async function fetchEquipment() {
        if (isOpen && request) {
            setLoadingEquipment(true);
            const equipmentList = await getEquipment(request.region);
            // Filter for available equipment that is not currently assigned to a project
            const available = equipmentList.filter(e => !e.currentProjectId);
            setAvailableEquipment(available);
            setLoadingEquipment(false);
        }
    }
    fetchEquipment();
  }, [isOpen, request]);

  const selectedDpcn = form.watch('dredgeDpcn');

  React.useEffect(() => {
    if (request) {
        form.reset({
            projectName: `Dredging of ${request.riverName}`,
            projectLocation: request.location,
            dredgeDpcn: '',
            equipmentType: '',
            facilitatorId: '',
            office: '',
            dredgeMaster: '',
            projectEngineer: '',
        });
    }
  }, [request, form]);

  React.useEffect(() => {
    if (selectedDpcn) {
      const equipment = availableEquipment.find(e => e.dpcn === selectedDpcn);
      form.setValue('equipmentType', equipment?.type || '', { shouldValidate: true });
    } else {
        form.setValue('equipmentType', '', { shouldValidate: true });
    }
  }, [selectedDpcn, form, availableEquipment]);

  async function onSubmit(data: NewProjectFormValues) {
    if (!request) return;

    setIsSubmitting(true);
    
    const result = await createProjectFromRequest({
        requestId: request.id,
        requesterId: request.requesterId,
        region: request.region,
        ...data
    });

    if (result.success) {
        toast({
          title: 'Project Created!',
          description: `The project "${data.projectName}" has been created and assigned.`,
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

  if (!isOpen || !request) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Create New Project</DialogTitle>
          <DialogDescription>
            Create a new project from the request for "{request.riverName}".
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="projectName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Project Name</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="projectLocation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Project Location</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                    control={form.control}
                    name="dredgeDpcn"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Assign Equipment</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value} disabled={loadingEquipment}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={loadingEquipment ? "Loading equipment..." : "Select a DPCN"} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {availableEquipment.length > 0 ? availableEquipment.map((eq) => (
                              <SelectItem key={eq.id} value={eq.dpcn}>
                                {eq.dpcn} - {eq.type}
                              </SelectItem>
                            )) : <SelectItem value="none" disabled>No available equipment</SelectItem>}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                <FormField
                  control={form.control}
                  name="equipmentType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Equipment Type</FormLabel>
                      <FormControl>
                        <Input {...field} readOnly className="bg-muted" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                    control={form.control}
                    name="facilitatorId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Assign Facilitator</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a facilitator" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {facilitators.map((facilitator) => (
                              <SelectItem key={facilitator.id} value={facilitator.id}>
                                {`${facilitator.firstName} ${facilitator.lastName}`}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                <FormField
                  control={form.control}
                  name="office"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Office</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="dredgeMaster"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Dredge Master II</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="projectEngineer"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Project Engineer</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                 {isSubmitting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                 ) : (
                    <Send className="mr-2 h-4 w-4" />
                 )}
                Create Project
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
