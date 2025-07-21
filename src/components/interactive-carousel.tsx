
'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import type { CarouselItem } from '@/lib/types';
import { cn } from '@/lib/utils';

interface InteractiveCarouselProps {
  items: CarouselItem[];
}

export const InteractiveCarousel = ({ items }: InteractiveCarouselProps) => {
  const targetRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: targetRef,
  });

  const x = useTransform(scrollYProgress, [0, 1], ['1%', `-${(items.length - 1) * 60}%`]);

  return (
    <section ref={targetRef} className="relative h-[300vh] bg-primary">
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        <motion.div style={{ x }} className="flex gap-4">
          {items.map((item, index) => (
            <Card item={item} key={item.id || index} />
          ))}
        </motion.div>
      </div>
    </section>
  );
};

const Card = ({ item }: { item: CarouselItem }) => {
  return (
    <div
      key={item.id}
      className="group relative h-[450px] w-[600px] overflow-hidden bg-neutral-900 rounded-xl"
    >
      <div
        style={{
          backgroundImage: `url(${item.src})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
        className="absolute inset-0 z-0 transition-transform duration-300 group-hover:scale-110"
      ></div>
      <div className="absolute inset-0 z-10 grid place-content-end p-8 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
        <h3 className="text-3xl font-bold text-white font-headline">{item.title}</h3>
        <p className="text-lg text-neutral-300">{item.description}</p>
      </div>
    </div>
  );
};
