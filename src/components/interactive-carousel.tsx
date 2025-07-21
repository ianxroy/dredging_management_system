
'use client';

import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import type { CarouselItem } from '@/lib/types';
import { cn } from '@/lib/utils';

interface InteractiveCarouselProps {
  items: CarouselItem[];
}

export const InteractiveCarousel = ({ items }: InteractiveCarouselProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [endX, setEndX] = useState('0%');

  useEffect(() => {
    // This code now runs only on the client, after the component has mounted
    if (typeof window !== 'undefined') {
      const cardWidthVW = 70; // From w-[70vw]
      const gapRem = 2; // from gap-8 -> 2rem
      const gapVW = (gapRem * 16 / window.innerWidth * 100);
      
      const totalScrollWidthVW = (items.length - 1) * (cardWidthVW + gapVW);
      
      const calculatedEndX = `calc(-${totalScrollWidthVW}vw + 50% - ${cardWidthVW / 2}vw)`;
      setEndX(calculatedEndX);
    }
  }, [items.length]);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const startX = 'calc(50% - 35vw)'; // half of card width
  const x = useTransform(scrollYProgress, [0, 1], [startX, endX]);

  return (
    <section ref={containerRef} className="relative h-[300vh]">
      <div className="sticky top-0 h-screen flex items-center overflow-hidden">
        <motion.div style={{ x }} className="flex gap-8">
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
        'group relative h-[450px] w-[70vw] max-w-lg shrink-0 overflow-hidden rounded-2xl shadow-2xl bg-black/20 backdrop-blur-lg',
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
