
'use client';

import React, { useState, useCallback, useMemo } from 'react';
import type { CarouselItem, Equipment, Region } from '@/lib/types';
import { getCarouselItems, getEquipment } from '@/app/actions';
import { MediaCarousel } from './media-carousel';
import { EquipmentCarousel } from './equipment-carousel';
import { AnimatedSection } from './animated-section';
import { ParallaxText } from './parallax-text';
import { RegionSelector } from './region-selector';
import { Skeleton } from './ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { CheckCircle, ShieldCheck, FileText, UserCheck, Send, Flag, Goal } from 'lucide-react';
import { Button } from './ui/button';
import Link from 'next/link';

interface HomepageContentProps {
  initialCarouselItems: CarouselItem[];
  initialEquipmentList: Equipment[];
}

const services = [
    {
        title: "Dredging Operations",
        description: "Routine and targeted dredging to maintain river depth, prevent flooding, and ensure navigability.",
        imageHint: "dredging river",
    },
    {
        title: "Clearing Operations",
        description: "Removal of debris, silt, and obstructions from waterways to improve flow and capacity.",
        imageHint: "clearing river",
    },
    {
        title: "Emergency and Operations",
        description: "Rapid response for urgent clearing and dredging needs following natural calamities or incidents.",
        imageHint: "emergency response",
    }
];


export function HomepageContent({ initialCarouselItems, initialEquipmentList }: HomepageContentProps) {
  const [carouselItems, setCarouselItems] = useState(initialCarouselItems);
  const [equipmentList, setEquipmentList] = useState(initialEquipmentList);
  const [carouselLoading, setCarouselLoading] = useState(false);
  const [equipmentLoading, setEquipmentLoading] = useState(false);

  const handleCarouselRegionChange = useCallback(async (region: Region) => {
    setCarouselLoading(true);
    const regionFilter = region === 'National' ? undefined : region;
    const items = await getCarouselItems(regionFilter);
    setCarouselItems(items);
    setCarouselLoading(false);
  }, []);
  
  const handleEquipmentRegionChange = useCallback(async (region: Region) => {
    setEquipmentLoading(true);
    const regionFilter = region === 'National' ? undefined : region;
    const equipment = await getEquipment(regionFilter);
    setEquipmentList(equipment);
    setEquipmentLoading(false);
  }, []);
  
  const equipmentTypes = useMemo(() => {
      if (!equipmentList) return [];
      const types = equipmentList.map(e => e.type);
      return [...new Set(types)]; // Get unique types
  }, [equipmentList]);

  return (
    <main className="relative">
      <section className="w-full min-h-screen flex flex-col justify-center items-center pt-24 pb-12 relative z-10 overflow-hidden bg-primary text-primary-foreground">
        <AnimatedSection className="w-full">
            <div className="text-center px-4">
                <h1 className="text-4xl md:text-6xl font-bold font-headline tracking-tighter">
                    Department of Public Works and Highways
                </h1>
                <p className="max-w-3xl mx-auto mt-4 text-lg md:text-xl text-primary-foreground/80">
                    Mobilizing and Managing Equipment that safeguards communities and infrastructures.
                </p>
                <div className="mt-8 flex justify-center">
                    <RegionSelector onRegionChange={handleCarouselRegionChange} />
                </div>
            </div>
            
            <div className="relative z-10 w-full my-8">
                {carouselLoading ? <Skeleton className="h-[70vh] w-full max-w-7xl mx-auto" /> : <MediaCarousel items={carouselItems} />}
            </div>
        </AnimatedSection>
      </section>

      <section id="purpose" className="w-full py-12 md:py-24 lg:py-32 bg-background">
        <AnimatedSection>
            <div className="container px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                    <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm font-semibold">Our Purpose</div>
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">
                        Vision & Mission
                    </h2>
                    <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                       Our guiding principles in service of the Filipino people.
                    </p>
                </div>
                <div className="grid gap-8 md:grid-cols-2 max-w-5xl mx-auto">
                    <Card className="flex flex-col">
                        <CardHeader className="flex-row gap-4 items-center">
                            <Flag className="h-10 w-10 text-primary" />
                            <CardTitle className="font-headline text-2xl">Our Vision</CardTitle>
                        </CardHeader>
                        <CardContent className="flex-grow">
                            <p className="text-muted-foreground">By 2030, DPWH is an effective and efficient government agency, improving the life of every Filipino through quality infrastructure.</p>
                        </CardContent>
                    </Card>
                     <Card className="flex flex-col">
                        <CardHeader className="flex-row gap-4 items-center">
                             <Goal className="h-10 w-10 text-primary" />
                            <CardTitle className="font-headline text-2xl">Our Mission</CardTitle>
                        </CardHeader>
                        <CardContent className="flex-grow">
                           <p className="text-muted-foreground">To provide and manage quality infrastructure facilities and services responsive to the needs of the Filipino people in the pursuit of national development objectives.</p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AnimatedSection>
      </section>
      
       <ParallaxText baseVelocity={-1}>Our Fleet of</ParallaxText>
      
      <section id="equipment" className="w-full py-12 md:py-24 lg:py-32 relative z-10 bg-orange-custom">
        <AnimatedSection>
            <div className="container px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                    <div className="inline-block rounded-lg bg-white/20 px-3 py-1 text-sm text-primary-foreground font-semibold">Our Fleet</div>
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline text-primary-foreground">
                        Dredging Equipments
                    </h2>
                    <p className="max-w-[900px] text-white/80 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                        We utilize a modern fleet of specialized machinery to ensure efficient and effective dredging operations.
                    </p>
                    <div className="mt-4 flex justify-center">
                       <RegionSelector onRegionChange={handleEquipmentRegionChange} />
                    </div>
                </div>

                 <div className="max-w-6xl mx-auto">
                    {equipmentLoading ? (
                        <Skeleton className="h-[450px] w-full" />
                    ) : (
                        <EquipmentCarousel equipmentList={equipmentList} />
                    )}
                </div>

                <Card className="max-w-4xl mx-auto mt-12 bg-white/10 text-primary-foreground border-white/20">
                    <CardHeader>
                        <CardTitle>Available Equipment Types</CardTitle>
                        <CardDescription className="text-white/80">Types of equipment available in the selected region.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {equipmentLoading ? (
                          <div className="space-y-2">
                              <Skeleton className="h-6 w-full" />
                              <Skeleton className="h-6 w-2/3" />
                              <Skeleton className="h-6 w-full" />
                          </div>
                      ) : equipmentTypes.length > 0 ? (
                        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2">
                            {equipmentTypes.map(type => (
                                <li key={type} className="flex items-center gap-2">
                                    <CheckCircle className="h-4 w-4 text-green-300"/>
                                    <span className="font-medium">{type}</span>
                                </li>
                            ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-white/70">No equipment types available for this region.</p>
                      )}
                    </CardContent>
                </Card>
            </div>
          </AnimatedSection>
      </section>
       <ParallaxText baseVelocity={1}>DPWH Region V</ParallaxText>
       <section id="services" className="w-full py-12 md:py-24 lg:py-32 bg-background">
        <AnimatedSection>
            <div className="container px-4 md:px-6">
                 <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                    <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm font-semibold">Our Services</div>
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">
                        Services Offered
                    </h2>
                    <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                       Our specialized teams and equipment are ready to serve local government units.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {services.map((service) => (
                         <Card key={service.title} className="lg:col-span-1 md:col-span-1 flex flex-col items-center text-center p-6">
                            <CardTitle>{service.title}</CardTitle>
                            <CardContent className="pt-4">{service.description}</CardContent>
                        </Card>
                    ))}
                </div>

                <div className="text-center mt-12">
                    <Button size="lg" asChild>
                        <Link href="/how-to-apply">Click to Apply</Link>
                    </Button>
                </div>
            </div>
        </AnimatedSection>
       </section>
    </main>
  );
}
