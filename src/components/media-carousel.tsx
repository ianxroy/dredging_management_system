'use client';

import React, { useState, useEffect } from 'react';
import type { CarouselItem } from '@/lib/types';
import { Swiper, SwiperSlide } from 'swiper/react';
import type SwiperCore from 'swiper';
import { EffectCoverflow, Navigation, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-coverflow';
import 'swiper/css/navigation';

interface MediaCarouselProps {
  items: CarouselItem[];
}

export function MediaCarousel({ items }: MediaCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [swiperInstance, setSwiperInstance] = useState<SwiperCore | null>(null);
  
  // Key to force re-render of text content for animation
  const [contentKey, setContentKey] = useState(0);

  const handleSlideChange = (swiper: SwiperCore) => {
    setActiveIndex(swiper.realIndex);
    setContentKey(prev => prev + 1); // Update key to re-trigger animation
  };

  if (!items || items.length === 0) {
    return null;
  }
  
  const activeItem = items[activeIndex];

  return (
    <div className="w-full max-w-7xl relative">
      <Swiper
        effect={'coverflow'}
        grabCursor={true}
        centeredSlides={true}
        slidesPerView={'auto'}
        loop={false}
        autoplay={{
          delay: 10000,
          disableOnInteraction: false,
        }}
        speed={1000}
        navigation={true}
        coverflowEffect={{
          rotate: 0,
          stretch: 0,
          depth: 300,
          modifier: 1,
          slideShadows: false,
        }}
        modules={[EffectCoverflow, Navigation, Autoplay]}
        className="media-carousel"
        onSlideChange={handleSlideChange}
        onSwiper={setSwiperInstance}
      >
        {items.map((item, index) => (
          <SwiperSlide key={item.id || index}>
            {item.mediaType === 'video' ? (
              <video src={item.src} loop autoPlay muted playsInline />
            ) : (
              <img src={item.src} alt={item.alt} />
            )}
          </SwiperSlide>
        ))}
      </Swiper>

      {activeItem && (
        <div
          key={contentKey}
          className="text-center mt-8 px-4 animate-fade-in"
        >
          <h3 className="text-2xl md:text-3xl font-bold font-headline text-foreground">
            {activeItem.title}
          </h3>
          <p className="text-md md:text-lg text-muted-foreground max-w-3xl mx-auto mt-2">
            {activeItem.description}
          </p>
        </div>
      )}
    </div>
  );
}
