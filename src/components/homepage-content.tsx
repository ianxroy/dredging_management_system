
'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import type { CarouselItem, Equipment } from '@/lib/types';
import { MediaCarousel } from './media-carousel';
import { EquipmentCarousel } from './equipment-carousel';

interface HomepageContentProps {
  carouselItems: CarouselItem[];
  equipmentList: Equipment[];
}

const AnimatedSection = ({ children }: { children: React.ReactNode }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
};

export function HomepageContent({ carouselItems, equipmentList }: HomepageContentProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const backgroundColor = useTransform(
    scrollYProgress,
    [0, 0.4, 0.6, 1],
    ['hsl(var(--primary))', 'hsl(var(--primary))', '#D95B07', 'hsl(var(--background))']
  );
  
  const textColor = useTransform(
    scrollYProgress,
    [0, 0.4, 0.6, 1],
    ['hsl(var(--primary-foreground))', 'hsl(var(--primary-foreground))', '#FFFFFF', 'hsl(var(--foreground))']
  );

  return (
    <div ref={containerRef}>
      <motion.main style={{ backgroundColor, color: textColor }} className="relative">

        {/* Section 1: Carousel */}
        <section className="min-h-screen w-full flex flex-col items-center justify-center p-4 md:p-8 overflow-hidden">
           <AnimatedSection>
            {carouselItems.length > 0 ? (
                <MediaCarousel items={carouselItems} />
            ) : (
                <div className="text-center">
                    <h2 className="text-2xl font-bold">Welcome to Dredging Management System</h2>
                    <p className="text-muted-foreground">Carousel content is not configured yet.</p>
                </div>
            )}
           </AnimatedSection>
        </section>

        {/* Section 2: Equipment */}
        <section id="equipment" className="min-h-screen w-full flex flex-col items-center justify-center p-4 md:p-8 overflow-hidden">
            <AnimatedSection>
              <div className="container px-4 md:px-6">
                  <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                      <div className="inline-block rounded-lg bg-black/20 px-3 py-1 text-sm font-semibold">Our Fleet</div>
                      <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">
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
        <section id="about" className="min-h-screen w-full flex flex-col items-center justify-center p-4 md:p-8 overflow-hidden">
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
    </div>
  );
}
