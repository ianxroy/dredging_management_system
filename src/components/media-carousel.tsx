// src/components/media-carousel.tsx
'use client';

import React, { useEffect, useRef } from 'react';
import type { CarouselItem } from '@/lib/types';

// Import Swiper React components
import { Swiper, SwiperSlide } from 'swiper/react';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/effect-coverflow';
import 'swiper/css/pagination';

// import required modules
import { EffectCoverflow, Pagination } from 'swiper/modules';

interface MediaCarouselProps {
  items: CarouselItem[];
}

export function MediaCarousel({ items }: MediaCarouselProps) {
  if (!items || items.length === 0) {
    return null;
  }

  return (
    <div className="w-full max-w-7xl">
        <Swiper
            effect={'coverflow'}
            grabCursor={true}
            centeredSlides={true}
            slidesPerView={'auto'}
            loop={false}
            coverflowEffect={{
              rotate: 0,
              stretch: 0,
              depth: 300,
              modifier: 1,
              slideShadows: false,
            }}
            pagination={{
                clickable: true,
            }}
            modules={[EffectCoverflow, Pagination]}
            className="media-carousel"
        >
            {items.map((item, index) => (
            <SwiperSlide key={item.id || index}>
                {item.mediaType === 'video' ? (
                    <video
                        src={item.src}
                        loop
                        autoPlay
                        muted
                        playsInline
                    />
                    ) : (
                    <img
                        src={item.src}
                        alt={item.alt}
                    />
                )}
            </SwiperSlide>
            ))}
      </Swiper>
    </div>
  );
}
