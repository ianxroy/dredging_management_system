'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Send, Image as ImageIcon, Loader2 } from 'lucide-react';
import React from 'react';
import { submitProjectRequest } from '@/app/actions';

const requestFormSchema = z.object({
  riverName: z.string().min(1, 'River name is required.'),
  location: z.string().min(1, 'Location is required.'),
  letterRequest: z
    .custom<FileList>()
    .refine((files) => files?.length === 1, 'Letter of request is required.')
    .refine((files) => files?.[0]?.size <= 5_000_000, `Max file size is 5MB.`)
    .refine(
      (files) => ['application/pdf'].includes(files?.[0]?.type),
      '.pdf files are supported.'
    ),
  pictures: z
    .custom<FileList>()
    .refine((files) => files?.length >= 1, 'At least one picture is required.')
    .refine((files) => files?.length <= 5, 'You can upload a maximum of 5 pictures.')
    .refine((files) => Array.from(files).every((file: any) => file.size <= 5_000_000), `Max file size for each image is 5MB.`)
    .refine(
      (files) => Array.from(files).every((file: any) => ['image/jpeg', 'image/png', 'image/gif'].includes(file.type)),
      'Only .jpg, .png, and .gif formats are supported.'
    ),
});

type RequestFormValues = z.infer<typeof requestFormSchema>;

export function ProjectRequestForm() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const formRef = React.useRef<HTMLFormElement>(null);

  // MOCK: In a real app, this would come from the authenticated user's session
  const requesterId = 'user-lgu-01'; 

  const form = useForm<RequestFormValues>({
    resolver: zodResolver(requestFormSchema),
    defaultValues: {
      riverName: '',
      location: '',
    },
  });
  
  const letterRef = form.register("letterRequest");
  const picturesRef = form.register("pictures");


  async function onSubmit(data: RequestFormValues) {
    setIsSubmitting(true);
    
    if (!formRef.current) return;
    const formData = new FormData(formRef.current);
    formData.append('requesterId', requesterId);
    
    const result = await submitProjectRequest(formData);

    if (result.success) {
      toast({
        title: 'Request Submitted!',
        description: 'Your project request has been sent for review.',
      });
      form.reset();
    } else {
      toast({
        title: 'Submission Failed',
        description: result.message,
        variant: 'destructive',
      });
    }
    
    setIsSubmitting(false);
  }

  const watchedPictures = form.watch('pictures');

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Request a Dredging Project</CardTitle>
        <CardDescription>
          Fill out this form to submit a new project request for evaluation.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form ref={formRef} onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="riverName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name of River</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Bicol River" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Naga City, Camarines Sur" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
                control={form.control}
                name="letterRequest"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Letter of Request (PDF)</FormLabel>
                        <FormControl>
                             <Input type="file" accept=".pdf" {...letterRef} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
             <FormField
                control={form.control}
                name="pictures"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Pictures (Up to 5, Images only)</FormLabel>
                        <FormControl>
                            <Input type="file" accept="image/*" multiple {...picturesRef} />
                        </FormControl>
                         {watchedPictures && watchedPictures.length > 0 && (
                            <div className="mt-2 text-sm text-muted-foreground grid grid-cols-2 gap-2">
                                {Array.from(watchedPictures).map((file: any, index: number) => (
                                    <div key={index} className="flex items-center gap-2 p-2 bg-muted rounded-md text-xs">
                                        <ImageIcon className="h-4 w-4" />
                                        <span className="truncate">{file.name}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                        <FormMessage />
                    </FormItem>
                )}
            />
            <div className="flex justify-end">
              <Button type="submit" disabled={isSubmitting}>
                 {isSubmitting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                 ) : (
                    <Send className="mr-2 h-4 w-4" />
                 )}
                Submit Request
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
