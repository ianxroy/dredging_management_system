
'use client';

import React from 'react';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { ClipboardCopy } from 'lucide-react';

const placeholders = [
    'ProjectName', 'ProjectLocation', 'DredgingProjectId', 'Office', 'Region', 
    'PeriodCovered', 'DredgeDpcn', 'EquipmentType', 'FinalHourmeterReading', 
    'TotalHoursOperated', 'ProjectDurationDays', 'NumberOfDaysOperated', 
    'EccCncNumber', 'TargetVolume', 'TotalVolumeDredged', 'DateStarted', 
    'FundingSource', 'ProjectCost', 'SupportEquipment', 'ProjectEngineer', 
    'DredgeMaster'
];

export function PlaceholderList() {
    const { toast } = useToast();

    const handleCopy = (placeholder: string) => {
        const textToCopy = `{{${placeholder}}}`;
        navigator.clipboard.writeText(textToCopy).then(() => {
            toast({
                title: 'Copied!',
                description: `"${textToCopy}" copied to clipboard.`,
            });
        }).catch(err => {
            console.error('Failed to copy: ', err);
            toast({
                title: 'Error',
                description: 'Failed to copy to clipboard.',
                variant: 'destructive',
            });
        });
    };

    return (
        <div className="flex flex-wrap gap-2">
            {placeholders.map(placeholder => (
                <Badge 
                    key={placeholder} 
                    variant="outline" 
                    className="font-mono cursor-pointer hover:bg-muted"
                    onClick={() => handleCopy(placeholder)}
                    title={`Click to copy {{${placeholder}}}`}
                >
                    <ClipboardCopy className="mr-2 h-3 w-3" />
                    {`{{${placeholder}}}`}
                </Badge>
            ))}
        </div>
    );
}
