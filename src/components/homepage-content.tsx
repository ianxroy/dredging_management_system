

'use client';

import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import type { CarouselItem, Equipment, Region } from '@/lib/types';
import { getCarouselItems, getEquipment, getAccomplishmentItems } from '@/app/actions';
import { MediaCarousel } from './media-carousel';
import { EquipmentCarousel } from './equipment-carousel';
import { RegionSelector } from './region-selector';
import { Skeleton } from './ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Flag, Goal, CheckCircle, Camera, Phone, Building } from 'lucide-react';
import { Button } from './ui/button';
import Link from 'next/link';
import { TransparencySeal } from './transparency-seal';
import Image from 'next/image';

interface HomepageContentProps {
  initialCarouselItems: CarouselItem[];
  initialEquipmentList: Equipment[];
  initialAccomplishmentItems: CarouselItem[];
}

export function HomepageContent({ initialCarouselItems, initialEquipmentList, initialAccomplishmentItems }: HomepageContentProps) {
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
      return [...new Set(equipmentList.map(e => e.type))];
  }, [equipmentList]);

  return (
    <main className="w-full h-screen overflow-y-scroll snap-y snap-mandatory">
      {/* Head Section */}
      <section
        id="head"
        className="w-full min-h-screen snap-start flex items-center p-4 md:p-8 bg-primary text-primary-foreground"
      >
        <div className="container h-full mx-auto grid lg:grid-cols-3 lg:grid-rows-4 gap-4 md:gap-8 animated-content">
          
          <div className="lg:col-span-3 lg:row-start-1 flex flex-col justify-center text-center py-4">
            <h1 className="text-4xl md:text-5xl font-bold font-headline tracking-tighter">Department of Public Works and Highways</h1>
            <p className="max-w-3xl mx-auto mt-2 text-md md:text-lg text-primary-foreground/80">Mobilizing and Managing Equipment that safeguards communities and infrastructures.</p>
          </div>

          <div className="lg:col-start-2 lg:col-span-2 lg:row-start-2 lg:row-span-2 relative z-10 w-full h-full flex flex-col gap-4">
            <div className="flex justify-center lg:justify-start">
              <RegionSelector onRegionChange={handleCarouselRegionChange} />
            </div>
            {carouselLoading ? <Skeleton className="h-full w-full" /> : <MediaCarousel items={carouselItems} />}
          </div>
          
          <div className="lg:col-start-1 lg:row-start-4 flex flex-col justify-center items-center">
             <Card className="flex flex-col bg-white/10 border-white/20 text-white w-full h-full animated-content">
              <CardHeader className="flex-row gap-4 items-center"><Goal className="h-10 w-10 text-white" /><CardTitle className="font-headline text-xl">Our Vision</CardTitle></CardHeader>
              <CardContent className="flex-grow text-left text-sm"><p>By 2030, DPWH is an effective and efficient government agency, improving the life of every Filipino through quality infrastructure.</p></CardContent>
            </Card>
          </div>

          <div className="lg:col-start-2 lg:row-start-4 flex flex-col justify-center items-center">
            <Card className="flex flex-col bg-white/10 border-white/20 text-white w-full h-full animated-content">
              <CardHeader className="flex-row gap-4 items-center"><Flag className="h-10 w-10 text-white" /><CardTitle className="font-headline text-xl">Our Mission</CardTitle></CardHeader>
              <CardContent className="flex-grow text-left text-sm"><p>To provide and manage quality infrastructure facilities and services responsive to the needs of the Filipino people in the pursuit of national development objectives.</p></CardContent>
            </Card>
          </div>
          
          <div className="lg:col-start-3 lg:row-start-4 grid grid-rows-2 gap-4 animated-content">
              <div className="row-span-1 grid grid-cols-3 gap-4 items-center justify-items-center">
                 <TransparencySeal />
                 <a href="https://www.foi.gov.ph/" target="_blank" rel="noopener noreferrer" className="h-20 w-20 rounded-full shadow-lg p-2 bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                    <Image src="/images/foi-logo.png" alt="Freedom of Information Logo" width={64} height={64} className="drop-shadow-lg" />
                 </a>
                 <a href="https://www.officialgazette.gov.ph/bagong-pilipinas/" target="_blank" rel="noopener noreferrer" className="h-20 w-20 rounded-full shadow-lg p-2 bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                    <Image src="/images/bagong-pilipinas-logo.png" alt="Bagong Pilipinas Logo" width={64} height={64} className="drop-shadow-lg" />
                 </a>
              </div>
              <Card className="row-span-1 flex-grow bg-white/10 border-white/20 text-white">
                <CardHeader className="p-3">
                  <CardTitle className="font-headline text-md">Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="text-xs space-y-1 p-3 pt-0">
                  <p>Regional Office V, Old Airport Road, Brgy. 40-Cruzada, Legazpi City, Philippines</p>
                  <p className="font-semibold">RD VIRGILIO C. EDUARTE, Regional Director</p>
                  <p>(052) 482-0395 | eduarte.virgilio@dpwh.gov.ph</p>
                </CardContent>
              </Card>
          </div>

        </div>
      </section>

      {/* Accomplishments Section */}
      <section 
        id="accomplishments"
        className="w-full h-screen snap-start flex flex-col justify-center items-center p-4 md:p-8 bg-background"
       >
        <div className="container px-4 md:px-6 animated-content">
          <div className="flex flex-col items-center justify-center space-y-4 text-center">
            <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm font-semibold">Our Accomplishments</div>
            <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Gallery of Work</h2>
            <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed">A showcase of successfully completed dredging and public works projects that have made a significant impact on communities.</p>
          </div>
          <div className="max-w-6xl mx-auto w-full mt-8">
             <MediaCarousel items={initialAccomplishmentItems} />
          </div>
        </div>
      </section>
      
      {/* Equipment Section */}
      <section 
        id="equipment"
        className="w-full h-screen snap-start flex flex-col justify-center items-center p-4 md:p-8 bg-orange-custom text-primary-foreground"
      >
        <div className="container px-4 md:px-6 animated-content">
           <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="inline-block rounded-lg bg-white/20 px-3 py-1 text-sm font-semibold">Our Fleet</div>
              <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Dredging Equipments</h2>
              <p className="max-w-[900px] text-white/80 md:text-xl/relaxed">We utilize a modern fleet of specialized machinery to ensure efficient and effective dredging operations.</p>
              <div className="mt-4 flex justify-center"><RegionSelector onRegionChange={handleEquipmentRegionChange} /></div>
            </div>
            <div className="max-w-6xl mx-auto w-full mt-8">{equipmentLoading ? <Skeleton className="h-[450px] w-full" /> : <EquipmentCarousel equipmentList={equipmentList} />}</div>
            <div className="max-w-4xl mx-auto mt-12 text-center">
              <h3 className="text-lg font-semibold text-white mb-4">Available Equipment Types</h3>
                {equipmentLoading ? <Skeleton className="h-10 w-full" /> : equipmentTypes.length > 0 ?
                  <div className="flex flex-wrap gap-3 justify-center">
                    {equipmentTypes.map(type => <Button key={type} variant="secondary" className="pointer-events-none rounded-full bg-white/90 text-orange-custom hover:bg-white"><CheckCircle className="mr-2 h-4 w-4"/>{type}</Button>)}
                  </div> : <p className="text-sm text-white/70">No equipment types available for this region.</p>
                }
            </div>
        </div>
      </section>

      {/* Services Section */}
      <section
        id="services"
        className="w-full h-screen snap-start flex flex-col justify-center items-center p-4 md:p-8 bg-white"
      >
        <div className="container px-4 md:px-6 text-foreground animated-content">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
              <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm font-semibold">Our Services</div>
              <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Services Offered</h2>
              <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed">Our specialized teams and equipment are ready to serve local government units.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <Card className="lg:col-span-1 md:col-span-1 flex flex-col items-center text-center p-6 animated-content"><CardTitle>Dredging Operations</CardTitle><CardContent className="pt-4">Routine and targeted dredging to maintain river depth, prevent flooding, and ensure navigability.</CardContent></Card>
                <Card className="lg:col-span-1 md:col-span-1 flex flex-col items-center text-center p-6 animated-content"><CardTitle>Clearing Operations</CardTitle><CardContent className="pt-4">Removal of debris, silt, and obstructions from waterways to improve flow and capacity.</CardContent></Card>
                <Card className="lg:col-span-1 md:col-span-1 flex flex-col items-center text-center p-6 animated-content"><CardTitle>Emergency and Operations</CardTitle><CardContent className="pt-4">Rapid response for urgent clearing and dredging needs following natural calamities or incidents.</CardContent></Card>
            </div>
            <div className="text-center mt-12"><Button size="lg" asChild><Link href="/how-to-apply">Click to Apply</Link></Button></div>
        </div>
      </section>
    </main>
  );
}
