
'use client';

import React, { useEffect } from 'react';
import type { CarouselItem, Equipment } from '@/lib/types';
import { MediaCarousel } from './media-carousel';
import { EquipmentCarousel } from './equipment-carousel';
import { AnimatedSection } from './animated-section';
import { ParallaxText } from './parallax-text';

interface HomepageContentProps {
  carouselItems: CarouselItem[];
  equipmentList: Equipment[];
}

export function HomepageContent({ carouselItems, equipmentList }: HomepageContentProps) {

  return (
    <main className="relative bg-primary">
      <section className="w-full min-h-screen flex items-center justify-center pt-24 pb-12 relative z-10 overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-10">
            <ParallaxText baseVelocity={-1}>DPWH Region V Dredging Management</ParallaxText>
            <ParallaxText baseVelocity={1}>Innovation & Progress</ParallaxText>
        </div>
        <div className="relative z-10 w-full">
            <MediaCarousel items={carouselItems} />
        </div>
      </section>
      
      <section id="equipment" className="w-full py-12 md:py-24 lg:py-32 relative z-10 bg-orange-custom">
          <AnimatedSection>
            <div className="container px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                    <div className="inline-block rounded-lg bg-white/10 px-3 py-1 text-sm text-white font-semibold">Our Fleet</div>
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline text-white">
                        State-of-the-Art Equipment
                    </h2>
                    <p className="max-w-[900px] text-white/80 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                        We utilize a modern fleet of specialized machinery to ensure efficient and effective dredging operations.
                    </p>
                </div>
                 <EquipmentCarousel equipmentList={equipmentList} />
            </div>
          </AnimatedSection>
      </section>

      <section id="about" className="w-full py-12 md:py-24 lg:py-32 relative z-10 bg-background">
        <AnimatedSection>
          <div className="container px-4 md:px-6">
          <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">
                  Our Mission
              </h2>
              <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed">
                  Ensuring river channels are maintained and cleared to mitigate flooding and protect lives.
              </p>
          </div>
          </div>
        </AnimatedSection>
      </section>
    </main>
  );
}
