
'use client'

import React, { useState, useTransition } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { Project, RemarkCategory, RemarkSubCategory } from "@/lib/types";
import { Badge } from "./ui/badge";
import { User, Calendar, Clock, Target, HardHat, FileText, Banknote, Edit, Users2, Building, UserCheck, MapPin, Download, GanttChartSquare, Save, Loader2 } from "lucide-react";
import { UpdateProjectDialog } from './update-project-dialog';
import { Button } from './ui/button';
import { ProjectExporter } from './project-exporter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from './ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { remarkCategoriesMap } from '@/lib/data';
import { updateProjectStatus } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';

interface ProjectDetailsProps {
  project: Project;
  facilitatorName: string;
  userRole: 'Admin' | 'Facilitator' | 'LGU';
  authorId?: string; // Optional: only for facilitator
  children?: React.ReactNode;
}

const DetailItem = ({ Icon, label, value }: { Icon: React.ElementType, label: string, value: React.ReactNode }) => (
  <div className="flex items-start gap-3">
    <Icon className="h-5 w-5 text-muted-foreground mt-1 flex-shrink-0" />
    <div className="flex flex-col">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="font-medium break-words">{value || 'N/A'}</span>
    </div>
  </div>
);

const getStatusVariant = (status?: string): 'destructive' | 'secondary' | 'default' | 'outline' => {
  switch (status) {
    case 'Completed':
      return 'secondary';
    case 'Cancelled':
    case 'Rejected':
    case 'Not feasible':
      return 'destructive';
    case 'Ongoing Operation':
      return 'default';
    default:
      return 'outline';
  }
};

const statusUpdateSchema = z.object({
  remarkCategory: z.enum(['Planning / Prep', 'Operational']),
  remarkSubCategory: z.string().min(1, "Status is required."),
});

type StatusUpdateFormValues = z.infer<typeof statusUpdateSchema>;

export function ProjectDetails({ project, facilitatorName, userRole, authorId, children }: ProjectDetailsProps) {
  const latestUpdate = project.progressUpdates?.[project.progressUpdates.length - 1];
  const canUpdate = userRole === 'Admin' || userRole === 'Facilitator';
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const form = useForm<StatusUpdateFormValues>({
    resolver: zodResolver(statusUpdateSchema),
    defaultValues: {
      remarkCategory: latestUpdate?.remarkCategory || 'Planning / Prep',
      remarkSubCategory: latestUpdate?.remarkSubCategory || '',
    },
  });
  
  const selectedCategory = form.watch('remarkCategory');
  const subCategoryOptions = remarkCategoriesMap[selectedCategory] || [];
  
  React.useEffect(() => {
    if (latestUpdate) {
        form.reset({
            remarkCategory: latestUpdate.remarkCategory,
            remarkSubCategory: latestUpdate.remarkSubCategory,
        });
    }
  }, [latestUpdate, form]);

  React.useEffect(() => {
    form.setValue('remarkSubCategory', '');
  }, [selectedCategory, form]);

  const onStatusSubmit = (data: StatusUpdateFormValues) => {
    if (!authorId) return;

    startTransition(async () => {
      const result = await updateProjectStatus({
        projectId: project.id,
        authorId,
        ...data,
      });

      if (result.success) {
        toast({
          title: "Status Updated!",
          description: "The project status has been successfully updated.",
        });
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
    <Card className="sticky top-24">
      <CardHeader>
        <div className="flex flex-wrap justify-between items-start gap-4">
            <div className="flex-1 min-w-0">
                <CardTitle className="font-headline text-2xl break-words">{project.name}</CardTitle>
                <CardDescription className="break-words">{project.location}</CardDescription>
            </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {canUpdate ? (
           <Form {...form}>
            <form onSubmit={form.handleSubmit(onStatusSubmit)} className="space-y-4 p-4 border rounded-lg bg-muted/50">
               <h3 className="font-semibold text-md flex items-center gap-2 text-muted-foreground"><GanttChartSquare className="h-5 w-5"/> Project Status</h3>
               <div className="space-y-4">
                 <FormField
                  control={form.control}
                  name="remarkCategory"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Object.keys(remarkCategoriesMap).map((cat) => (
                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="remarkSubCategory"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Detailed Status</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Select a detailed status..." /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {subCategoryOptions.map((subCat) => (
                            <SelectItem key={subCat} value={subCat}>{subCat}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
               </div>
               <Button type="submit" size="sm" className="w-full" disabled={isPending || !form.formState.isDirty}>
                {isPending ? <Loader2 className="animate-spin mr-2"/> : <Save className="mr-2"/>}
                {form.formState.isDirty ? "Save Status Change" : "Status is Up-to-Date"}
               </Button>
            </form>
           </Form>
        ) : (
          latestUpdate && (
            <div className="space-y-2">
               <h3 className="font-semibold text-md flex items-center gap-2 text-muted-foreground"><GanttChartSquare className="h-5 w-5"/> Project Status</h3>
               <div className='flex flex-wrap gap-2'>
                  <Badge variant={getStatusVariant(latestUpdate.remarkSubCategory)}>
                    {latestUpdate.remarkCategory}
                  </Badge>
                  <Badge variant={getStatusVariant(latestUpdate.remarkSubCategory)}>
                    {latestUpdate.remarkSubCategory}
                  </Badge>
               </div>
            </div>
          )
        )}
        
        <Separator />

        <div className="flex flex-wrap justify-end items-start gap-2">
            {canUpdate && (
              <UpdateProjectDialog project={project}>
                  <Edit />
                  <span className="hidden md:inline">Update Details</span>
              </UpdateProjectDialog>
            )}
            <ProjectExporter project={project}>
                <Download />
                <span className="hidden md:inline">Export</span>
            </ProjectExporter>
            {children}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-6">
          <DetailItem Icon={User} label="Facilitator" value={facilitatorName} />
          <DetailItem Icon={FileText} label="ECC/CNC No." value={project.eccCncNumber} />
          <DetailItem Icon={Calendar} label="Start Date" value={new Date(project.startDate).toLocaleDateString()} />
          <DetailItem Icon={Clock} label="Duration" value={`${project.durationDays} days`} />
          <DetailItem Icon={Target} label="Target Volume" value={`${project.targetVolume.toLocaleString()} m³`} />
          <DetailItem Icon={Banknote} label="Project Cost" value={`₱${project.projectCost.toLocaleString()}`} />
        </div>
        <Separator />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-6">
           <DetailItem Icon={Building} label="Office" value={project.office} />
           <DetailItem Icon={UserCheck} label="Dredge Master" value={project.dredgeMaster} />
           <DetailItem Icon={UserCheck} label="Project Engineer" value={project.projectEngineer} />
           <DetailItem Icon={MapPin} label="Coordinates" value={project.coordinates} />
        </div>
        <Separator />
        <div className="grid gap-4">
            <h3 className="font-semibold text-md flex items-center gap-2"><HardHat className="h-4 w-4" /> Equipment</h3>
            <div className="flex flex-wrap gap-2">
            {project.equipment.map((item, index) => (
                <Badge key={index} variant="outline">
                    {item}
                </Badge>
            ))}
            </div>
        </div>
         {project.crew && project.crew.length > 0 && (
            <>
                <Separator />
                <div className="grid gap-4">
                    <h3 className="font-semibold text-md flex items-center gap-2"><Users2 className="h-4 w-4" /> Crew Members</h3>
                    <div className="space-y-2">
                        {project.crew.map((member, index) => (
                            <div key={index} className="flex justify-between items-center text-sm p-2 bg-muted/50 rounded-md">
                                <span className="font-medium">{member.name}</span>
                                <span className="text-muted-foreground">{member.position}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </>
        )}
        {project.adminNotes.length > 0 && (
          <>
            <Separator />
            <div className="grid gap-2">
              <h3 className="font-semibold text-md">Admin Notes</h3>
              <div className="text-sm p-3 bg-secondary/50 rounded-md border border-secondary">
                {project.adminNotes[0]}
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
