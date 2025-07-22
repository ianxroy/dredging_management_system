
'use client';

import React, { useRef } from 'react';
import type { CarouselItem, Equipment } from '@/lib/types';
import { MediaCarousel } from './media-carousel';
import { EquipmentCarousel } from './equipment-carousel';
import { ParallaxText } from './parallax-text';
import { motion, useScroll, useTransform } from 'framer-motion';
import { AnimatedSection } from './animated-section';


interface HomepageContentProps {
  carouselItems: CarouselItem[];
  equipmentList: Equipment[];
}

export function HomepageContent({ carouselItems, equipmentList }: HomepageContentProps) {
  const mainRef = useRef<HTMLElement>(null);
  const carouselSectionRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: carouselSectionRef,
    offset: ['start start', 'end end'],
  });

  const y = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);


  return (
    <main ref={mainRef} className="relative">
      
      <section ref={carouselSectionRef} className="w-full min-h-screen flex flex-col justify-center pt-24 pb-12 relative z-10 overflow-hidden bg-primary">
        <motion.div 
            className="absolute top-0 left-0 w-full opacity-10 z-0"
            style={{ y }}
        >
          <div className="py-4">
            <ParallaxText baseVelocity={-1} className="text-primary-foreground/50">DPWH Region V Dredging Management</ParallaxText>
          </div>
        </motion.div>
        
        <div className="relative z-10 w-full">
            <MediaCarousel items={carouselItems} />
        </div>
        
         <motion.div 
            className="absolute bottom-0 left-0 w-full opacity-10 z-0"
            style={{ y: useTransform(scrollYProgress, [0, 1], ['-100%', '0%']) }}
        >
            <div className="py-4">
                <ParallaxText baseVelocity={1} className="text-primary-foreground/50">Innovation & Progress</ParallaxText>
            </div>
        </motion.div>
      </section>
      
      <section id="equipment" className="w-full py-12 md:py-24 lg:py-32 relative z-10 bg-orange-custom">
        <AnimatedSection>
            <div className="container px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                    <div className="inline-block rounded-lg bg-white/20 px-3 py-1 text-sm text-primary-foreground font-semibold">Our Fleet</div>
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
