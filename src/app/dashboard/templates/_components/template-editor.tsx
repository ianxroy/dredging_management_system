
'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Save, Upload, FileCheck } from 'lucide-react';
import { saveExcelTemplate } from '@/app/actions';
import type { ExcelTemplate } from '@/lib/types';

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

export function TemplateEditor({ initialTemplate }: TemplateEditorProps) {
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [currentTemplateName, setCurrentTemplateName] = useState(initialTemplate?.name || '');

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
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
            
            const result = await saveExcelTemplate({
                name: file.name,
                data: base64Data,
            });

            if (result.success) {
                toast({
                    title: "Template Saved!",
                    description: `The template "${file.name}" has been uploaded successfully.`,
                });
                setCurrentTemplateName(file.name);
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

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <div className="space-y-4">
                    {currentTemplateName && (
                        <div className="p-4 border rounded-md bg-muted/50 flex items-center gap-3">
                            <FileCheck className="h-5 w-5 text-green-600" />
                            <div>
                                <p className="font-medium">Current Template</p>
                                <p className="text-sm text-muted-foreground">{currentTemplateName}</p>
                            </div>
                        </div>
                    )}

                    <FormField
                        control={form.control}
                        name="templateFile"
                        render={() => (
                            <FormItem>
                                <FormLabel>{currentTemplateName ? 'Upload New Template' : 'Upload Template'}</FormLabel>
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
                        Save Template
                    </Button>
                </div>
            </form>
        </Form>
    )
}
