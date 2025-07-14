
'use client';

import React, { useState, useTransition } from 'react';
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
import { Loader2, Save } from 'lucide-react';
import type { Project, CrewMember } from '@/lib/types';
import { completeProject } from '@/app/actions';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';

const crewMemberSchema = z.object({
    name: z.string(),
    position: z.string(),
    rate: z.coerce.number().min(0, "Rate must be positive."),
    days: z.coerce.number().min(0, "Days must be positive."),
    cost: z.coerce.number().min(0, "Cost must be positive."),
});

const completeProjectSchema = z.object({
  hourmeterReading: z.coerce.number().min(0, "Hourmeter reading is required."),
  totalHoursOperated: z.coerce.number().min(0, "Total hours are required."),
  crew: z.array(crewMemberSchema),
});

type CompleteProjectFormValues = z.infer<typeof completeProjectSchema>;

interface CompleteProjectDialogProps {
  project: Project;
  children: React.ReactNode;
}

export function CompleteProjectDialog({ project, children }: CompleteProjectDialogProps) {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const totalVolumeDredged = project.progressUpdates.reduce((acc, update) => acc + update.volume, 0);
  const operatedDays = new Set(project.progressUpdates.map(u => new Date(u.date).toDateString())).size;

  const form = useForm<CompleteProjectFormValues>({
    resolver: zodResolver(completeProjectSchema),
    defaultValues: {
      hourmeterReading: 0,
      totalHoursOperated: 0,
      crew: project.crew.map(c => ({ ...c, rate: 0, days: 0, cost: 0 })),
    },
  });

  const { fields } = useFieldArray({
    control: form.control,
    name: "crew"
  });

  const onSubmit = (data: CompleteProjectFormValues) => {
    startTransition(async () => {
        const result = await completeProject({
            projectId: project.id,
            completionDate: new Date().toISOString(),
            ...data,
        });

      if (result.success) {
        toast({
          title: "Project Completed!",
          description: "The project has been marked as complete.",
        });
        setIsOpen(false);
      } else {
        toast({
          title: "Completion Failed",
          description: result.message,
          variant: "destructive",
        });
      }
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="default" size="sm">{children}</Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Complete Project</DialogTitle>
          <DialogDescription>
            Enter the final details for "{project.name}" to mark it as complete.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <ScrollArea className="h-[60vh] p-4">
              <div className="space-y-6">

                <div className="p-4 border rounded-lg bg-muted/50 space-y-4">
                    <h4 className="font-semibold text-lg">Consolidated Data</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <p className="text-muted-foreground">Total Volume Dredged</p>
                            <p className="font-bold text-lg">{totalVolumeDredged.toLocaleString()} m³</p>
                        </div>
                        <div>
                            <p className="text-muted-foreground">Number of Days Operated</p>
                            <p className="font-bold text-lg">{operatedDays}</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <FormField
                    control={form.control}
                    name="hourmeterReading"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Final Hourmeter Reading</FormLabel>
                        <FormControl>
                            <Input type="number" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={form.control}
                    name="totalHoursOperated"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Total Hours Operated</FormLabel>
                        <FormControl>
                             <Input type="number" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                </div>
                
                <Separator />
                
                <div>
                    <h4 className="font-semibold text-lg mb-2">Crew Costs</h4>
                    <div className="space-y-2">
                    {fields.map((field, index) => (
                        <div key={field.id} className="grid grid-cols-12 gap-x-2 items-center">
                            <div className="col-span-4">
                                <p className="font-medium">{field.name}</p>
                                <p className="text-xs text-muted-foreground">{field.position}</p>
                            </div>
                            <FormField
                                control={form.control}
                                name={`crew.${index}.rate`}
                                render={({ field }) => <FormItem className="col-span-2"><FormControl><Input {...field} placeholder="Rate" type="number" /></FormControl></FormItem>}
                            />
                            <FormField
                                control={form.control}
                                name={`crew.${index}.days`}
                                render={({ field }) => <FormItem className="col-span-2"><FormControl><Input {...field} placeholder="Days" type="number" /></FormControl></FormItem>}
                            />
                            <FormField
                                control={form.control}
                                name={`crew.${index}.cost`}
                                render={({ field }) => <FormItem className="col-span-4"><FormControl><Input {...field} placeholder="Total Cost" type="number" /></FormControl></FormItem>}
                            />
                        </div>
                    ))}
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
                Confirm and Complete Project
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
