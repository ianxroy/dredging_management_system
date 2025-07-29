

'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { getCarouselItems, getEquipment } from '@/app/actions';
import type { CarouselItem, Equipment, Region } from '@/lib/types';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { HomepageContent } from '@/components/homepage-content';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const [carouselItems, setCarouselItems] = useState<CarouselItem[]>([]);
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async (region?: Region) => {
    setLoading(true);
    const [items, equipment] = await Promise.all([
      getCarouselItems(region),
      getEquipment() // Equipment is global for now
    ]);
    setCarouselItems(items);
    setEquipmentList(equipment);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData(); // Initial fetch for all regions
  }, [fetchData]);

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
       {loading ? (
        <main className="flex-grow">
          <section className="w-full min-h-screen flex flex-col justify-center items-center pt-24 pb-12 relative z-10 overflow-hidden bg-primary text-primary-foreground">
            <Skeleton className="h-24 w-1/2" />
            <Skeleton className="h-[70vh] w-full max-w-7xl mt-8" />
          </section>
        </main>
      ) : (
        <HomepageContent 
          initialCarouselItems={carouselItems} 
          initialEquipmentList={equipmentList} 
          onRegionChange={fetchData} 
        />
      )}
      <Footer />
    </div>
  );
}
