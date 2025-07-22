
'use client';

import React, { useRef, useLayoutEffect } from 'react';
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
  const mainRef = useRef<HTMLElement>(null);
  
  return (
    <main ref={mainRef} className="relative">
      
      <section className="w-full min-h-screen flex flex-col justify-center pt-24 pb-12 relative z-10 overflow-hidden bg-primary">
        <div className="opacity-10 py-4">
          <ParallaxText baseVelocity={-1}>DPWH Region V Dredging Management</ParallaxText>
        </div>
        <div className="relative z-10 w-full">
            <MediaCarousel items={carouselItems} />
        </div>
        <div className="opacity-10 py-4">
          <ParallaxText baseVelocity={1}>Innovation & Progress</ParallaxText>
        </div>
      </section>
      
      <section id="equipment" className="w-full py-12 md:py-24 lg:py-32 relative z-10 bg-orange-custom">
          <AnimatedSection>
            <div className="container px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                    <div className="inline-block rounded-lg bg-primary/10 px-3 py-1 text-sm text-primary font-semibold">Our Fleet</div>
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline text-primary-foreground">
                        State-of-the-Art Equipment
                    </h2>
                    <p className="max-w-[900px] text-white/80 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                        We utilize a modern fleet of specialized machinery to ensure efficient and effective dredging operations.
                    </p>
                </div>
                 <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <EquipmentCarousel equipmentList={equipmentList} />
                </div>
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
