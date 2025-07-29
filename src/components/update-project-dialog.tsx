

'use client';

import React, { useState, useTransition, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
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
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Save, PlusCircle, Trash2 } from 'lucide-react';
import type { Project, CrewMember, Equipment } from '@/lib/types';
import { updateProjectDetails, getEquipment } from '@/app/actions';
import { ScrollArea } from './ui/scroll-area';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Calendar } from './ui/calendar';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from './ui/badge';

const updateProjectSchema = z.object({
  dredgingProjectId: z.string().min(1, "Dredging Project ID is required."),
  targetVolume: z.coerce.number().min(0, "Target volume must be a positive number."),
  fundingSource: z.string().min(1, "Funding source is required."),
  durationDays: z.coerce.number().int().min(0, "Duration must be a positive whole number."),
  projectCost: z.coerce.number().min(0, "Project cost must be a positive number."),
  startDate: z.date({ required_error: "Start date is required." }),
  equipment: z.array(z.string()).min(1, "At least one piece of equipment is required."),
  eccCncNumber: z.string().optional(),
  coordinates: z.string().optional(),
  crew: z.array(z.object({
    name: z.string().min(1, "Crew member name is required."),
    position: z.string().min(1, "Crew member position is required."),
  })).optional(),
});

type UpdateProjectFormValues = z.infer<typeof updateProjectSchema>;

interface UpdateProjectDialogProps {
  project: Project;
  children: React.ReactNode;
}

export function UpdateProjectDialog({ project, children }: UpdateProjectDialogProps) {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [availableEquipment, setAvailableEquipment] = useState<Equipment[]>([]);
  const [loadingEquipment, setLoadingEquipment] = useState(true);

  useEffect(() => {
    async function fetchAllEquipment() {
      if (isOpen) {
        setLoadingEquipment(true);
        const equipmentList = await getEquipment(project.region);
        // Equipment that is either assigned to THIS project, or not assigned to any project
        const available = equipmentList.filter(e => !e.currentProjectId || e.currentProjectId === project.id);
        setAvailableEquipment(available);
        setLoadingEquipment(false);
      }
    }
    fetchAllEquipment();
  }, [isOpen, project.id, project.region]);


  const form = useForm<UpdateProjectFormValues>({
    resolver: zodResolver(updateProjectSchema),
    defaultValues: {
      dredgingProjectId: project.dredgingProjectId,
      targetVolume: project.targetVolume,
      fundingSource: project.fundingSource,
      durationDays: project.durationDays,
      projectCost: project.projectCost,
      startDate: new Date(project.startDate),
      equipment: project.equipment,
      eccCncNumber: project.eccCncNumber,
      coordinates: project.coordinates,
      crew: project.crew,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "crew"
  });

  const onSubmit = (data: UpdateProjectFormValues) => {
    startTransition(async () => {
      const formData = new FormData();
      formData.append('id', project.id);
      formData.append('dredgingProjectId', data.dredgingProjectId);
      formData.append('targetVolume', String(data.targetVolume));
      formData.append('fundingSource', data.fundingSource);
      formData.append('durationDays', String(data.durationDays));
      formData.append('projectCost', String(data.projectCost));
      formData.append('startDate', data.startDate.toISOString());
      data.equipment.forEach(eq => formData.append('equipment', eq));
      formData.append('eccCncNumber', data.eccCncNumber || '');
      formData.append('coordinates', data.coordinates || '');
      formData.append('crew', JSON.stringify(data.crew));
      
      const result = await updateProjectDetails(formData);

      if (result.success) {
        toast({
          title: "Project Updated!",
          description: "The project details have been successfully saved.",
        });
        setIsOpen(false);
      } else {
        toast({
          title: "Update Failed",
          description: result.message,
          variant: "destructive",
        });
      }
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary" size="sm">{children}</Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Update Project Details</DialogTitle>
          <DialogDescription>
            Edit the core information for "{project.name}".
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <ScrollArea className="h-[60vh] p-4">
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <FormField
                    control={form.control}
                    name="dredgingProjectId"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Dredging Project ID</FormLabel>
                        <FormControl>
                            <Input {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={form.control}
                    name="fundingSource"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Funding Source</FormLabel>
                        <FormControl>
                            <Input {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                </div>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField
                    control={form.control}
                    name="targetVolume"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Target Volume (cu. m)</FormLabel>
                        <FormControl>
                            <Input type="number" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={form.control}
                    name="durationDays"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Project Duration (days)</FormLabel>
                        <FormControl>
                            <Input type="number" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={form.control}
                    name="projectCost"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Project Cost (PHP)</FormLabel>
                        <FormControl>
                            <Input type="number" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <FormField
                        control={form.control}
                        name="startDate"
                        render={({ field }) => (
                            <FormItem className="flex flex-col">
                            <FormLabel>Date Started</FormLabel>
                            <Popover>
                                <PopoverTrigger asChild>
                                <FormControl>
                                    <Button
                                    variant={"outline"}
                                    className={cn(
                                        "w-full pl-3 text-left font-normal",
                                        !field.value && "text-muted-foreground"
                                    )}
                                    >
                                    {field.value ? (
                                        format(field.value, "PPP")
                                    ) : (
                                        <span>Pick a date</span>
                                    )}
                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                    </Button>
                                </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                    mode="single"
                                    selected={field.value}
                                    onSelect={field.onChange}
                                    disabled={(date) =>
                                    date > new Date() || date < new Date("1900-01-01")
                                    }
                                    initialFocus
                                />
                                </PopoverContent>
                            </Popover>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                    <FormField
                    control={form.control}
                    name="eccCncNumber"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>ECC/CNC No.</FormLabel>
                        <FormControl>
                            <Input {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                </div>
                 <FormField
                    control={form.control}
                    name="coordinates"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Coordinates</FormLabel>
                        <FormControl>
                            <Input placeholder="e.g., 13.6366, 123.1816" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                 />
                 <FormField
                    control={form.control}
                    name="equipment"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Assigned Equipment (DPCN)</FormLabel>
                        <Select
                          onValueChange={(value) => field.onChange([...field.value, value])}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={loadingEquipment ? "Loading equipment..." : "Add equipment..."} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {availableEquipment.filter(eq => !field.value.includes(eq.dpcn)).map((eq) => (
                              <SelectItem key={eq.id} value={eq.dpcn}>
                                {eq.dpcn} - {eq.type}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {field.value.map((eq, index) => (
                            <Badge key={index} variant="secondary">
                              {eq}
                              <button
                                type="button"
                                className="ml-2"
                                onClick={() => {
                                  const newEquipment = [...field.value];
                                  newEquipment.splice(index, 1);
                                  field.onChange(newEquipment);
                                }}
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </Badge>
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                <div>
                    <FormLabel>Crew Members</FormLabel>
                    <div className="space-y-2 mt-2">
                    {fields.map((field, index) => (
                        <div key={field.id} className="flex items-center gap-2">
                        <FormField
                            control={form.control}
                            name={`crew.${index}.name`}
                            render={({ field }) => (
                                <Input {...field} placeholder="Name" className="flex-1" />
                            )}
                        />
                        <FormField
                            control={form.control}
                            name={`crew.${index}.position`}
                            render={({ field }) => (
                                <Input {...field} placeholder="Position" className="flex-1" />
                            )}
                        />
                        <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)}>
                            <Trash2 className="h-4 w-4" />
                        </Button>
                        </div>
                    ))}
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => append({ name: "", position: "" })}
                    >
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Add Crew Member
                    </Button>
                    </div>
                </div>
              </div>
            </ScrollArea>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? (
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
