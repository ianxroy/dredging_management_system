
'use client';

import React, { useState, useEffect } from 'react';
import { getCarouselItems, getEquipment, getAccomplishmentItems } from '@/app/actions';
import type { CarouselItem, Equipment } from '@/lib/types';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { HomepageContent } from '@/components/homepage-content';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const [carouselItems, setCarouselItems] = useState<CarouselItem[]>([]);
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [accomplishmentItems, setAccomplishmentItems] = useState<CarouselItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
        setLoading(true);
        const [items, equipment, accomplishments] = await Promise.all([
          getCarouselItems(),
          getEquipment(),
          getAccomplishmentItems()
        ]);
        setCarouselItems(items);
        setEquipmentList(equipment);
        setAccomplishmentItems(accomplishments);
        setLoading(false);
    }
    fetchData();
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
       {loading ? (
        <main className="flex-grow">
          <section className="w-full h-[calc(100vh_-_4rem)] flex flex-col justify-center items-center pt-24 pb-12 relative z-10 overflow-hidden bg-primary text-primary-foreground">
            <Skeleton className="h-24 w-1/2" />
            <Skeleton className="h-[70vh] w-full max-w-7xl mt-8" />
          </section>
        </main>
      ) : (
        <HomepageContent 
          initialCarouselItems={carouselItems} 
          initialEquipmentList={equipmentList} 
          initialAccomplishmentItems={accomplishmentItems}
        />
      )}
      <Footer />
    </div>
  );
}
