
'use client';

import React from 'react';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Edit, MapPin } from 'lucide-react';
import type { Equipment } from '@/lib/types';

interface EquipmentCardProps {
  equipment: Equipment;
  onEdit: () => void;
}

export function EquipmentCard({ equipment, onEdit }: EquipmentCardProps) {
  const isAssigned = !!equipment.currentProjectId;

  return (
    <Card className="flex flex-col h-full">
      <CardHeader className="p-0">
        <div className="relative aspect-video">
          <Image
            src={equipment.imageUrl || 'https://placehold.co/600x400.png'}
            alt={equipment.description || 'Equipment image'}
            fill
            className="object-cover rounded-t-lg"
          />
        </div>
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <div className="flex justify-between items-start mb-2">
            <Badge variant="secondary">{equipment.type}</Badge>
            <Badge variant={isAssigned ? 'destructive' : 'default'}>
                {isAssigned ? 'In Use' : 'Available'}
            </Badge>
        </div>
        <CardTitle className="font-headline text-xl mb-1">{equipment.dpcn}</CardTitle>
        <p className="text-sm text-muted-foreground font-medium">{equipment.model}</p>
        <CardDescription className="mt-2 text-sm">{equipment.description}</CardDescription>
        <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 flex-shrink-0" />
            <span className="truncate" title={equipment.location}>{equipment.location}</span>
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button variant="outline" size="sm" className="w-full" onClick={onEdit}>
          <Edit className="mr-2 h-4 w-4" />
          Edit
        </Button>
      </CardFooter>
    </Card>
  );
}
