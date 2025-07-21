
'use client';

import React, { useState } from 'react';
import type { CarouselItem } from '@/lib/types';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectCoverflow, Autoplay, A11y, Navigation, Pagination } from 'swiper/modules';
import type { Swiper as SwiperCore } from 'swiper';
import { useMediaDimensions } from '@/hooks/use-media-dimensions';
import { Skeleton } from './ui/skeleton';
import { cn } from '@/lib/utils';
import Image from 'next/image';

import 'swiper/css';
import 'swiper/css/effect-coverflow';
import 'swiper/css/autoplay';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

const Slide = ({ item, isActive }: { item: CarouselItem; isActive: boolean }) => {
    return (
        <div className={cn("w-full h-full flex items-center justify-center transition-transform duration-500", isActive ? "scale-100" : "scale-90")}>
             {item.mediaType === 'video' ? (
                <video src={item.src} loop autoPlay muted playsInline className="w-full h-full object-contain" />
            ) : (
                <Image src={item.src} alt={item.alt} fill className="object-contain" />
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
        modules={[EffectCoverflow, Autoplay, A11y, Navigation, Pagination]}
        effect="coverflow"
        grabCursor={true}
        centeredSlides={true}
        slidesPerView={'auto'}
        coverflowEffect={{
          rotate: 50,
          stretch: 0,
          depth: 100,
          modifier: 1,
          slideShadows: true,
        }}
        loop={true}
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
        }}
        navigation={true}
        pagination={{ clickable: true }}
        onSlideChange={handleSlideChange}
        className="media-carousel"
      >
        {items.map((item, index) => (
          <SwiperSlide key={item.id || index} style={{width: '70%', height: '450px'}}>
             {({ isActive }) => (
               <Slide item={item} isActive={isActive} />
            )}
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
