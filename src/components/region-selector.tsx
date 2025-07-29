
'use client';

import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { regions } from '@/lib/data';
import type { Region } from '@/lib/types';
import { Globe } from 'lucide-react';

interface RegionSelectorProps {
  onRegionChange: (region: Region) => void;
  defaultRegion?: Region;
}

export function RegionSelector({ onRegionChange, defaultRegion = 'National' }: RegionSelectorProps) {
  return (
    <div className="w-full max-w-xs">
        <Select defaultValue={defaultRegion} onValueChange={(value) => onRegionChange(value as Region)}>
            <SelectTrigger className="bg-white/10 text-white border-white/20 hover:bg-white/20 focus:ring-white/50">
                <Globe className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Select a region..." />
            </SelectTrigger>
            <SelectContent>
                {regions.map((region) => (
                    <SelectItem key={region} value={region}>
                        {region === 'National' ? 'All Regions (National)' : region}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    </div>
  );
}
