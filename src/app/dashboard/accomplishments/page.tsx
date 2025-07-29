
'use client';

import React, { useState, useEffect, useCallback } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getAccomplishmentItems } from "@/app/actions";
import { MediaManagerForm } from "../_components/media-manager-form";
import type { CarouselItem, Region } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

interface AccomplishmentsSettingsPageProps {
  selectedRegion?: Region;
}

export default function AccomplishmentsSettingsPage({ selectedRegion = 'National' }: AccomplishmentsSettingsPageProps) {
  const [initialData, setInitialData] = useState<CarouselItem[]>([]);
  const [loading, setLoading] = useState(true);
  const regionFilter = selectedRegion === 'National' ? undefined : selectedRegion;

  const fetchItems = useCallback(async () => {
      setLoading(true);
      const items = await getAccomplishmentItems(regionFilter);
      setInitialData(items);
      setLoading(false);
  }, [regionFilter]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);


  return (
    <div className="space-y-6">
       <div>
        <h2 className="text-2xl font-bold tracking-tight font-headline">Accomplishments Gallery</h2>
        <p className="text-muted-foreground">
          Manage the media displayed on the public Accomplishment page for {selectedRegion}.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Gallery Content</CardTitle>
          <CardDescription>
            Add, remove, or edit media. Changes are saved to the database and will reflect on the public page.
          </CardDescription>
        </CardHeader>
        <CardContent>
           {loading ? (
                 <div className="space-y-4">
                    <Skeleton className="h-48 w-full" />
                    <Skeleton className="h-10 w-32" />
                </div>
            ) : (
              <MediaManagerForm 
                  initialData={initialData} 
                  collectionName="accomplishments"
              />
            )}
        </CardContent>
      </Card>
    </div>
  );
}
