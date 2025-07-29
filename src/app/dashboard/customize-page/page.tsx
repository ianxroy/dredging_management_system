

'use client';

import React, { useState, useEffect, useCallback } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getCarouselItems } from "@/app/actions";
import { MediaManagerForm } from "../_components/media-manager-form";
import type { CarouselItem, Region } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboardRegion } from "../layout";

export default function CustomizePage() {
  const { selectedRegion } = useDashboardRegion();
  const [initialData, setInitialData] = useState<CarouselItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchItems = useCallback(async (region: Region) => {
      setLoading(true);
      const regionFilter = region === 'National' ? undefined : region;
      const items = await getCarouselItems(regionFilter);
      setInitialData(items);
      setLoading(false);
  }, []);

  useEffect(() => {
    fetchItems(selectedRegion);
  }, [selectedRegion, fetchItems]);

  return (
    <div className="space-y-6">
       <div>
        <h2 className="text-2xl font-bold tracking-tight font-headline">Customize Page</h2>
        <p className="text-muted-foreground">
          Manage your public-facing page content for {selectedRegion}.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Homepage Carousel</CardTitle>
          <CardDescription>
            Update the content displayed on the homepage carousel. Add, remove, or edit slides. Changes are saved to the database.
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
                    collectionName="carousel-items"
                />
            )}
        </CardContent>
      </Card>
    </div>
  );
}
