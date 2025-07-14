
"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import type { Project, RemarkCategory } from "@/lib/types";
import { updateProjectStatus } from "@/app/actions";
import { Loader2, Save } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { remarkCategoriesMap } from "@/lib/data";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";

const statusUpdaterSchema = z.object({
  remarkCategory: z.enum(['Planning / Prep', 'Operational']),
  remarkSubCategory: z.string().min(1, "Detailed status is required."),
  notes: z.string().optional(),
  attachment: z.custom<FileList>().optional(),
});

type StatusUpdaterFormValues = z.infer<typeof statusUpdaterSchema>;

interface ProjectStatusUpdaterProps {
  project: Project;
  authorId: string;
}

export function ProjectStatusUpdater({ project, authorId }: ProjectStatusUpdaterProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const latestUpdate = project.progressUpdates?.[project.progressUpdates.length - 1];
  
  const isCompleted = latestUpdate?.remarkSubCategory === 'Completed';

  const form = useForm<StatusUpdaterFormValues>({
    resolver: zodResolver(statusUpdaterSchema),
    defaultValues: {
      remarkCategory: latestUpdate?.remarkCategory || 'Planning / Prep',
      remarkSubCategory: latestUpdate?.remarkSubCategory || '',
      notes: "",
    },
  });

  const attachmentRef = form.register("attachment");
  const selectedCategory = form.watch('remarkCategory');
  const subCategoryOptions = remarkCategoriesMap[selectedCategory] || [];

  function onSubmit(data: StatusUpdaterFormValues) {
    if (selectedCategory === 'Planning / Prep' && (!data.attachment || data.attachment.length === 0)) {
        form.setError('attachment', { type: 'custom', message: 'An attachment is required for Planning / Prep updates.' });
        return;
    }

    startTransition(async () => {
      const formData = new FormData();
      formData.append('projectId', project.id);
      formData.append('authorId', authorId);
      
      Object.entries(data).forEach(([key, value]) => {
        if (key === 'attachment' && value instanceof FileList && value.length > 0) {
            formData.append('attachment', value[0]);
        } else if (value !== undefined && value !== null) {
          formData.append(key, String(value));
        }
      });
      
      const result = await updateProjectStatus(formData);

      if (result.success) {
        toast({
          title: "Status Updated",
          description: `Project status changed to "${data.remarkSubCategory}".`,
        });
        form.reset({
          remarkCategory: data.remarkCategory,
          remarkSubCategory: data.remarkSubCategory,
          notes: "",
        });
      } else {
        toast({
          title: "Update Failed",
          description: result.message,
          variant: "destructive",
        });
      }
    });
  }

  if (isCompleted) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Update Project Status</CardTitle>
        <CardDescription>
          Change the high-level status of this project. This will create a new entry in the progress history.
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="remarkCategory"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status Category</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Select a category..." /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Object.keys(remarkCategoriesMap).map((cat) => (
                            <SelectItem key={cat} value={cat as RemarkCategory}>{cat}</SelectItem>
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

               <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                        <FormLabel>Notes (Optional)</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Add any relevant notes for this status change..." {...field} />
                        </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {selectedCategory === 'Planning / Prep' && (
                  <FormField
                    control={form.control}
                    name="attachment"
                    render={() => (
                      <FormItem>
                        <FormLabel>Required Attachment</FormLabel>
                        <FormControl>
                          <Input type="file" {...attachmentRef} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isPending} className="ml-auto">
                {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4"/>}
                Update Status
              </Button>
            </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
