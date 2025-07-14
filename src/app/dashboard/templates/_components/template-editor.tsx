
'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Save } from 'lucide-react';

// Define which project fields can be mapped
const availableFields = {
    'Project Name': 'A1',
    'Dredging Project ID': 'A2',
    'Location': 'A3',
    'Coordinates': 'A4',
    'Office': 'B1',
    'Dredge Master': 'B2',
    'Project Engineer': 'B3',
    'Start Date': 'C1',
    'Duration (days)': 'C2',
    'Target Volume (m³)': 'C3',
    'Project Cost (PHP)': 'D1',
    'Funding Source': 'D2',
    'ECC/CNC No.': 'D3',
    'Progress Updates Table Start Row': '6', // Table data starts at a row
    'Materials Table Start Row': '6',
    'Crew Table Start Row': '6',
};

const formSchema = z.object(
  Object.fromEntries(
    Object.keys(availableFields).map(key => [
      key.replace(/[^a-zA-Z0-9]/g, ''), 
      z.string().min(1, 'Cell location is required.')
    ])
  )
);

type FormValues = z.infer<typeof formSchema>;

export function TemplateEditor() {
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: Object.fromEntries(
            Object.entries(availableFields).map(([key, value]) => [
                key.replace(/[^a-zA-Z0-9]/g, ''),
                value
            ])
        ),
    });

    // Placeholder submit function
    async function onSubmit(data: FormValues) {
        setIsSubmitting(true);
        console.log("Template data:", data);

        // Here you would typically call a server action to save the template
        // For now, we'll just simulate a delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        toast({
            title: "Template Saved!",
            description: "The Excel export template has been updated.",
        });

        setIsSubmitting(false);
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
                    {Object.entries(availableFields).map(([label, _]) => {
                        const fieldName = label.replace(/[^a-zA-Z0-9]/g, '') as keyof FormValues;
                        return (
                             <FormField
                                key={fieldName}
                                control={form.control}
                                name={fieldName}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>{label}</FormLabel>
                                        <FormControl>
                                            <Input placeholder="e.g., A1" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        )
                    })}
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
