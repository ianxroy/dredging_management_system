
'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import type { CarouselItem } from '@/lib/types';

interface InteractiveCarouselProps {
  items: CarouselItem[];
}

export const InteractiveCarousel = ({ items }: InteractiveCarouselProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  return (
    <div ref={containerRef} className="relative h-[800vh] bg-primary text-primary-foreground">
      <div className="sticky top-0 h-screen overflow-hidden">
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 space-y-8">
          {items.map((item, index) => {
            const totalItems = items.length;
            const start = index / totalItems;
            const end = (index + 1) / totalItems;

            return <Card key={item.id} item={item} scrollYProgress={scrollYProgress} range={[start, end]} />;
          })}
        </div>
      </div>
    </div>
  );
};

interface CardProps {
  item: CarouselItem;
  scrollYProgress: any; // MotionValue
  range: [number, number];
}

const Card = ({ item, scrollYProgress, range }: CardProps) => {
  const { scrollY } = useScroll();
  const scale = useTransform(scrollYProgress, range, [0.8, 1]);
  const opacity = useTransform(scrollYProgress, range, [0.3, 1]);

  return (
    <motion.div
      style={{
        scale,
        opacity,
        y: useTransform(scrollY, [0, 100], [0, -50]), // Add a slight parallax
      }}
      className="relative h-[50vh] w-[80vw] max-w-4xl mx-auto rounded-2xl shadow-2xl overflow-hidden bg-background/20 backdrop-blur-lg"
    >
      <div className="absolute inset-0 z-0">
        {item.mediaType === 'video' ? (
          <video
            src={item.src}
            className="w-full h-full object-cover"
            autoPlay
            loop
            muted
            playsInline
          />
        ) : (
          <img src={item.src} alt={item.alt} className="w-full h-full object-cover" />
        )}
      </div>
       <div className="absolute inset-0 z-10 grid place-content-end p-8 bg-gradient-to-t from-black/60 via-black/30 to-transparent">
        <h3 className="text-3xl font-bold text-white font-headline">{item.title}</h3>
        <p className="text-lg text-neutral-200">{item.description}</p>
      </div>
    </motion.div>
  );
};
