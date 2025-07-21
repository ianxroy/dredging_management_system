
'use client';

import React, { useState } from 'react';
import type { CarouselItem } from '@/lib/types';
import { Splide, SplideSlide, type Options } from '@splidejs/react-splide';
import type { Splide as SplideCore } from '@splidejs/splide';
import { useMediaDimensions } from '@/hooks/use-media-dimensions';
import { Skeleton } from './ui/skeleton';

const Slide = ({ item }: { item: CarouselItem }) => {
    const { width, height, loading } = useMediaDimensions(item.src);
    const aspectRatio = width && height ? width / height : 16 / 9;
    const slideHeight = 400; // max-height from css

    if (loading) {
        return (
            <div style={{ width: `${slideHeight * (16 / 9)}px` }}>
                <Skeleton className="w-full h-full bg-white/20" />
            </div>
        );
    }

    return (
        <div style={{ width: `${slideHeight * aspectRatio}px` }}>
             {item.mediaType === 'video' ? (
                <video src={item.src} loop autoPlay muted playsInline />
            ) : (
                <img src={item.src} alt={item.alt} />
            )}
        </div>
    )
}


interface MediaCarouselProps {
  items: CarouselItem[];
}

export function MediaCarousel({ items }: MediaCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [contentKey, setContentKey] = useState(0);

  const handleSlideChange = (splide: SplideCore) => {
    setActiveIndex(splide.realIndex);
    setContentKey(prev => prev + 1); 
  };

  if (!items || items.length === 0) {
    return null;
  }
  
  const activeItem = items[activeIndex];

  const splideOptions: Options = {
    type: 'fade',
    rewind: true,
    autoplay: true,
    interval: 5000,
    speed: 1000,
    pauseOnHover: true,
  };


  return (
    <div className="w-full max-w-7xl relative">
      <Splide
        options={splideOptions}
        onMoved={handleSlideChange}
        className="media-carousel"
      >
        {items.map((item, index) => (
          <SplideSlide key={item.id || index}>
            <Slide item={item} />
          </SplideSlide>
        ))}
      </Splide>

      {activeItem && (
        <div
          key={contentKey}
          className="text-center mt-8 px-4 animate-fade-in"
        >
          <h3 className="text-2xl md:text-3xl font-bold font-headline">
            {activeItem.title}
          </h3>
          <p className="text-md md:text-lg text-primary-foreground/80 max-w-3xl mx-auto mt-2">
            {activeItem.description}
          </p>
        </div>
      )}
    </div>
  );
}
