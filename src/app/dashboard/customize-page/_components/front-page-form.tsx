
"use client"

import { MediaManagerForm } from "../../_components/media-manager-form";
import type { CarouselItem } from "@/lib/types";
import { getCarouselItems } from "@/app/actions";
import React, { useState, useEffect, useCallback } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export function FrontPageForm({ initialData }: { initialData: CarouselItem[] }) {
  const [items, setItems] = useState(initialData);
  const [loading, setLoading] = useState(false);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    const newItems = await getCarouselItems();
    setItems(newItems);
    setLoading(false);
  }, []);

  useEffect(() => {
    setItems(initialData);
  }, [initialData]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-10 w-32" />
      </div>
    )
  }
  
  return (
    <MediaManagerForm 
        initialData={items} 
        collectionName="carousel"
        onItemsChange={fetchItems}
    />
  );
}
