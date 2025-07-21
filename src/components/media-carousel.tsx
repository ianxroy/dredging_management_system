
'use client';

import React from 'react';
import type { CarouselItem } from '@/lib/types';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';

interface MediaCarouselProps {
  items: CarouselItem[];
}

export function MediaCarousel({ items }: MediaCarouselProps) {
  if (!items || items.length === 0) {
    return (
        <Card className="w-full max-w-4xl">
            <CardHeader>
                <CardTitle>Welcome</CardTitle>
            </CardHeader>
            <CardContent>
                <p>Content is being prepared. Please check back later.</p>
            </CardContent>
        </Card>
    );
  }
  
  const activeItem = items[0];

  return (
    <div className="w-full max-w-7xl relative text-center text-primary-foreground">
      <div className="relative w-full h-[450px] max-w-4xl mx-auto">
         {activeItem.mediaType === 'video' ? (
            <video src={activeItem.src} loop autoPlay muted playsInline className="w-full h-full object-contain" />
        ) : (
            <Image src={activeItem.src} alt={activeItem.alt} fill className="object-contain" />
        )}
      </div>

      <div
        className="text-center mt-8 px-4"
      >
        <h3 className="text-2xl md:text-3xl font-bold font-headline">
          {activeItem.title}
        </h3>
        <p className="text-md md:text-lg text-primary-foreground/80 max-w-3xl mx-auto mt-2">
          {activeItem.description}
        </p>
      </div>
    </div>
  );
}
