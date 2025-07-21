
'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import type { CarouselItem } from '@/lib/types';
import { cn } from '@/lib/utils';

interface InteractiveCarouselProps {
  items: CarouselItem[];
}

export const InteractiveCarousel = ({ items }: InteractiveCarouselProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // This will transform the vertical scroll progress (0 to 1)
  // into a horizontal translation for the card track.
  // The '300' value can be adjusted to control how much the track moves.
  const x = useTransform(scrollYProgress, [0, 1], ['0%', `-${100 - 100 / items.length}%`]);

  return (
    <section ref={containerRef} className="relative h-[300vh] bg-primary">
      <div className="sticky top-0 h-screen flex items-center overflow-hidden">
        <motion.div style={{ x }} className="flex gap-8 px-8">
          {items.map((item, index) => {
            return <Card key={item.id || index} item={item} />;
          })}
        </motion.div>
      </div>
    </section>
  );
};

interface CardProps {
  item: CarouselItem;
}

const Card = ({ item }: CardProps) => {
  return (
    <div
      className={cn(
        'group relative h-[450px] w-[70vw] max-w-lg overflow-hidden rounded-2xl shadow-2xl bg-background/20 backdrop-blur-lg',
        'md:h-[500px] md:w-[40vw] md:max-w-xl'
      )}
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
    </div>
  );
};
