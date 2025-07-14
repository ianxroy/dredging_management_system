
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
import { getExcelTemplate, saveExcelTemplate } from '@/app/actions';
import type { ExcelTemplate } from '@/lib/types';

const availableFields = {
  'ProjectName': { label: 'Project Name', default: 'C10' },
  'DredgeDpcn': { label: 'Dredge DPCN', default: 'L10' },
  'EquipmentType': { label: 'Equipment Type', default: 'P10' },
  'ProjectLocation': { label: 'Project Location', default: 'C11' },
  'FinalHourmeterReading': { label: 'Hourmeter Reading (Final)', default: 'L11' },
  'TotalHoursOperated': { label: 'No. of Hours Operated (Total)', default: 'P11' },
  'DredgingProjectId': { label: 'Dredging Project ID', default: 'C12' },
  'DurationDays': { label: 'Project Duration (days)', default: 'G12' },
  'DaysOperated': { label: 'No. of Days Operated', default: 'I12' },
  'EccCncNumber': { label: 'ECC/CNC No.', default: 'M12' },
  'TargetVolume': { label: 'Target Volume (m³)', default: 'C13' },
  'TotalVolumeDredged': { label: 'Total Volume Dredged', default: 'G13' },
  'StartDate': { label: 'Date Started', default: 'L13' },
  'FundingSource': { label: 'Funding Source', default: 'C14' },
  'ProjectCost': { label: 'Project Cost', default: 'G14' },
  'SupportEquipment': { label: 'Support Equipment (DPCN) Used', default: 'K14' },
  'Office': { label: 'Office', default: 'A4' },
  'ProjectEngineer': { label: 'Project Engineer Name', default: 'C39' },
  'DredgeMaster': { label: 'Dredge Master Name', default: 'K39' },
  'ProgressUpdatesTableStartRow': { label: 'Progress Updates Table Start Row', default: '19' },
  'MaterialsTableStartRow': { label: 'Materials Table Start Row', default: '72' },
  'CrewTableStartRow': { label: 'Crew Table Start Row', default: '72' },
};

const formSchema = z.object(
  Object.fromEntries(
    Object.keys(availableFields).map(key => [
      key, 
      z.string().min(1, 'Cell location is required.')
    ])
  )
);

type FormValues = z.infer<typeof formSchema>;

interface TemplateEditorProps {
    initialTemplate: ExcelTemplate;
}

export function TemplateEditor({ initialTemplate }: TemplateEditorProps) {
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const defaultValues = Object.entries(availableFields).reduce((acc, [key, { default: defaultValue }]) => {
        acc[key as keyof FormValues] = (initialTemplate[key as keyof ExcelTemplate] || defaultValue) as string;
        return acc;
    }, {} as FormValues);

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues,
    });

    async function onSubmit(data: FormValues) {
        setIsSubmitting(true);
        const result = await saveExcelTemplate(data);

        if (result.success) {
            toast({
                title: "Template Saved!",
                description: "The Excel export template has been updated.",
            });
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
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
                    {Object.entries(availableFields).map(([key, { label }]) => {
                        const fieldName = key as keyof FormValues;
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

    