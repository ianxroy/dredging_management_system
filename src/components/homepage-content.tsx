
'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import type { CarouselItem, Equipment } from '@/lib/types';
import { MediaCarousel } from './media-carousel';
import { EquipmentCarousel } from './equipment-carousel';
import { AnimatedSection } from './animated-section';

interface HomepageContentProps {
  carouselItems: CarouselItem[];
  equipmentList: Equipment[];
}

export function HomepageContent({ carouselItems, equipmentList }: HomepageContentProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const backgroundColor = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    ['hsl(var(--primary))', '#D95B07', 'hsl(var(--background))']
  );

  return (
    <motion.main ref={containerRef} style={{ backgroundColor }} className="relative">
      <section className="w-full min-h-screen flex items-center justify-center pt-24 pb-12 relative z-10">
        <MediaCarousel items={carouselItems} />
      </section>
      
      <section id="equipment" className="w-full py-12 md:py-24 lg:py-32 relative z-10">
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

      <section id="about" className="w-full py-12 md:py-24 lg:py-32 relative z-10">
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
    </motion.main>
  );
}
