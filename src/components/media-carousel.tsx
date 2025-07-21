
'use client';

import React, { useState } from 'react';
import type { CarouselItem } from '@/lib/types';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectFade, Autoplay, A11y } from 'swiper/modules';
import type { Swiper as SwiperCore } from 'swiper';
import { useMediaDimensions } from '@/hooks/use-media-dimensions';
import { Skeleton } from './ui/skeleton';

import 'swiper/css';
import 'swiper/css/effect-fade';
import 'swiper/css/autoplay';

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

  const handleSlideChange = (swiper: SwiperCore) => {
    setActiveIndex(swiper.realIndex);
    setContentKey(prev => prev + 1); 
  };

  if (!items || items.length === 0) {
    return null;
  }
  
  const activeItem = items[activeIndex];

  return (
    <div className="w-full max-w-7xl relative">
      <Swiper
        modules={[EffectFade, Autoplay, A11y]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        loop={true}
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
        }}
        onSlideChange={handleSlideChange}
        className="media-carousel"
      >
        {items.map((item, index) => (
          <SwiperSlide key={item.id || index}>
            <Slide item={item} />
          </SwiperSlide>
        ))}
      </Swiper>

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
