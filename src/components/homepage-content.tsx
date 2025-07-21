
'use client';

import React from 'react';
import type { CarouselItem, Equipment } from '@/lib/types';
import { InteractiveCarousel } from './interactive-carousel';
import { EquipmentCarousel } from './equipment-carousel';
import { AnimatedSection } from './animated-section';

interface HomepageContentProps {
  carouselItems: CarouselItem[];
  equipmentList: Equipment[];
}

export function HomepageContent({ carouselItems, equipmentList }: HomepageContentProps) {

  return (
    <main>
      {/* Section 1: Carousel */}
      <section className="relative z-0 w-full bg-primary text-primary-foreground">
        {carouselItems.length > 0 ? (
            <InteractiveCarousel items={carouselItems} />
        ) : (
            <div className="text-center h-screen flex flex-col items-center justify-center">
                <h2 className="text-2xl font-bold">Welcome to Dredging Management System</h2>
                <p className="text-muted-foreground">Carousel content is not configured yet.</p>
            </div>
        )}
      </section>

      {/* Section 2: Equipment */}
      <section id="equipment" className="relative z-10 w-full py-12 md:py-24 lg:py-32 bg-orange-custom">
          <AnimatedSection>
            <div className="container px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                    <div className="inline-block rounded-lg bg-primary/20 px-3 py-1 text-sm text-white font-semibold">Our Fleet</div>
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


      {/* Section 3: About */}
      <section id="about" className="w-full py-12 md:py-16">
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
