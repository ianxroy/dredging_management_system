
'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Save, Upload, FileCheck, Download, Trash2 } from 'lucide-react';
import { saveExcelTemplate, deleteExcelTemplate } from '@/app/actions';
import type { ExcelTemplate } from '@/lib/types';
import { saveAs } from 'file-saver';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"


const formSchema = z.object({
  templateFile: z
    .custom<FileList>()
    .refine((files) => files?.length === 1, 'An Excel template file is required.')
    .refine((files) => files?.[0]?.size <= 5_000_000, `Max file size is 5MB.`)
    .refine(
      (files) => ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-excel'].includes(files?.[0]?.type),
      'Only .xlsx or .xls files are supported.'
    ),
});

type FormValues = z.infer<typeof formSchema>;

interface TemplateEditorProps {
    initialTemplate: ExcelTemplate | null;
}

const base64ToBlob = (base64: string, type: string) => {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type });
};


export function TemplateEditor({ initialTemplate }: TemplateEditorProps) {
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [currentTemplate, setCurrentTemplate] = useState(initialTemplate);

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            templateFile: undefined,
        }
    });
    
    const templateFileRef = form.register('templateFile');

    const fileToDataUrl = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    async function onSubmit(data: FormValues) {
        setIsSubmitting(true);
        const file = data.templateFile[0];
        
        try {
            const fileAsDataUrl = await fileToDataUrl(file);
            const base64Data = fileAsDataUrl.split(',')[1];
            
            const templateData = {
                name: file.name,
                data: base64Data,
            };

            const result = await saveExcelTemplate(templateData);

            if (result.success) {
                toast({
                    title: "Template Saved!",
                    description: `The template "${file.name}" has been uploaded successfully.`,
                });
                setCurrentTemplate(templateData);
                form.reset();
            } else {
                toast({
                    title: "Error",
                    description: result.message,
                    variant: 'destructive',
                })
            }
        } catch (error) {
            toast({
                title: "Error Reading File",
                description: "There was a problem processing your file.",
                variant: 'destructive',
            });
        }
        
        setIsSubmitting(false);
    }

    const handleDownload = () => {
        if (!currentTemplate) return;
        try {
            const blob = base64ToBlob(currentTemplate.data, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            saveAs(blob, currentTemplate.name);
        } catch(e) {
            console.error(e);
            toast({
                title: 'Download Error',
                description: 'Could not download the template file.',
                variant: 'destructive'
            })
        }
    }

    const handleDelete = async () => {
        setIsSubmitting(true);
        const result = await deleteExcelTemplate();
         if (result.success) {
            toast({
                title: "Template Deleted!",
                description: `The template has been removed.`,
            });
            setCurrentTemplate(null);
        } else {
            toast({
                title: "Error",
                description: result.message,
                variant: 'destructive',
            })
        }
        setIsSubmitting(false);
    }


    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <div className="space-y-4">
                    {currentTemplate && (
                        <div className="p-4 border rounded-md bg-muted/50 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                            <div className="flex items-center gap-3 flex-grow">
                                <FileCheck className="h-6 w-6 text-green-600 flex-shrink-0" />
                                <div>
                                    <p className="font-medium">Current Template</p>
                                    <p className="text-sm text-muted-foreground break-all">{currentTemplate.name}</p>
                                </div>
                            </div>
                            <div className="flex gap-2 self-end sm:self-center">
                                <Button type="button" variant="outline" size="sm" onClick={handleDownload}>
                                    <Download className="h-4 w-4 mr-2" />
                                    Download
                                </Button>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button type="button" variant="destructive" size="sm">
                                            <Trash2 className="h-4 w-4 mr-2" />
                                            Delete
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            This action cannot be undone. This will permanently delete the
                                            current Excel template.
                                        </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction onClick={handleDelete} disabled={isSubmitting}>
                                            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                            Continue
                                        </AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                               
                            </div>
                        </div>
                    )}

                    <FormField
                        control={form.control}
                        name="templateFile"
                        render={() => (
                            <FormItem>
                                <FormLabel>{currentTemplate ? 'Upload New Template' : 'Upload Template'}</FormLabel>
                                <FormControl>
                                    <Input type="file" accept=".xlsx,.xls" {...templateFileRef} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
                
                <div className="flex justify-end">
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            <Save className="mr-2 h-4 w-4" />
                        )}
                        {currentTemplate ? 'Save New Template' : 'Save Template'}
                    </Button>
                </div>
            </form>
        </Form>
    )
}
