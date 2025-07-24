
'use client';

import React, { useRef } from 'react';
import type { CarouselItem, Equipment } from '@/lib/types';
import { MediaCarousel } from './media-carousel';
import { EquipmentCarousel } from './equipment-carousel';
import { ParallaxText } from './parallax-text';
import { AnimatedSection } from './animated-section';


interface HomepageContentProps {
  carouselItems: CarouselItem[];
  equipmentList: Equipment[];
}

export function HomepageContent({ carouselItems, equipmentList }: HomepageContentProps) {
  const mainRef = useRef<HTMLElement>(null);
  
  return (
    <main ref={mainRef} className="relative">
      
      <section className="w-full min-h-screen flex flex-col justify-center items-center pt-24 pb-12 relative z-10 overflow-hidden bg-primary text-primary-foreground">
        <div className="text-center px-4">
            <h1 className="text-4xl md:text-6xl font-bold font-headline tracking-tighter">
                Department of Public Works and Highways
            </h1>
            <p className="max-w-3xl mx-auto mt-4 text-lg md:text-xl text-primary-foreground/80">
                Mobilizing and Managing Equipment that safeguards communities and infrastructures.
            </p>
        </div>
        
        <div className="relative z-10 w-full my-8">
            <MediaCarousel items={carouselItems} />
        </div>
        
         <div className="absolute bottom-0 left-0 w-full h-auto z-0">
             <ParallaxText baseVelocity={-0.5}>Dredging Operations</ParallaxText>
             <ParallaxText baseVelocity={0.5}>DPWH Region V</ParallaxText>
         </div>
      </section>
      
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
                </div>
                <div className="mx-auto max-w-7xl">
                    <EquipmentCarousel equipmentList={equipmentList} />
                </div>
            </div>
          </AnimatedSection>
      </section>
    </main>
  );
}
