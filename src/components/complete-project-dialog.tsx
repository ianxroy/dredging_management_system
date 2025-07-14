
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
import type { Project } from '@/lib/types';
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
  crew: z.array(crewMemberSchema),
});

type CompleteProjectFormValues = z.infer<typeof completeProjectSchema>;

interface CompleteProjectDialogProps {
  project: Project;
  children: React.ReactNode;
}

const ConsolidatedDataRow = ({ label, value }: { label: string, value: string | number }) => (
    <div className="flex justify-between items-center py-2">
        <p className="text-muted-foreground">{label}</p>
        <p className="font-bold text-lg">{value}</p>
    </div>
);

function parseAndSumHours(timeStrings: string[]): string {
    const totalMinutes = timeStrings.reduce((acc, time) => {
        const parts = time.split(':');
        const hours = parseInt(parts[0], 10) || 0;
        const minutes = parseInt(parts[1], 10) || 0;
        return acc + (hours * 60) + minutes;
    }, 0);

    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}


export function CompleteProjectDialog({ project, children }: CompleteProjectDialogProps) {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const totalVolumeDredged = project.progressUpdates.reduce((acc, update) => acc + (update.volumeDredged || 0), 0);
  const operatedDays = new Set(project.progressUpdates.map(u => new Date(u.date).toDateString())).size;
  const finalHourmeterReading = Math.max(0, ...project.progressUpdates.map(u => u.hourMeterReading || 0));
  const totalHoursOperated = parseAndSumHours(project.progressUpdates.map(u => u.dredgingHours || "00:00"));

  const form = useForm<CompleteProjectFormValues>({
    resolver: zodResolver(completeProjectSchema),
    defaultValues: {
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
            finalHourmeterReading: finalHourmeterReading,
            totalHoursOperated: totalHoursOperated,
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

                <div className="p-4 border rounded-lg bg-muted/50 space-y-2">
                    <h4 className="font-semibold text-lg mb-2">Consolidated Data</h4>
                    <ConsolidatedDataRow label="Total Volume Dredged" value={`${totalVolumeDredged.toLocaleString()} m³`} />
                    <ConsolidatedDataRow label="Final Hourmeter Reading" value={finalHourmeterReading.toLocaleString()} />
                    <ConsolidatedDataRow label="Number of Days Operated" value={operatedDays} />
                    <ConsolidatedDataRow label="Total Hours Operated" value={totalHoursOperated} />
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
                                render={({ field }) => <FormItem className="col-span-2"><FormControl><Input {...field} placeholder="Rate" type="number" step="0.01" /></FormControl></FormItem>}
                            />
                            <FormField
                                control={form.control}
                                name={`crew.${index}.days`}
                                render={({ field }) => <FormItem className="col-span-2"><FormControl><Input {...field} placeholder="Days" type="number" step="0.01" /></FormControl></FormItem>}
                            />
                            <FormField
                                control={form.control}
                                name={`crew.${index}.cost`}
                                render={({ field }) => <FormItem className="col-span-4"><FormControl><Input {...field} placeholder="Total Cost" type="number" step="0.01" /></FormControl></FormItem>}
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
