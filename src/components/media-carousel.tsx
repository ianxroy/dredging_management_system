'use client';

import React from 'react';
import type { CarouselItem } from '@/lib/types';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectCoverflow, Pagination, Navigation, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-coverflow';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

interface MediaCarouselProps {
  items: CarouselItem[];
}

export function MediaCarousel({ items }: MediaCarouselProps) {
  if (!items || items.length === 0) {
    return null;
  }

  return (
    <div className="w-full max-w-7xl relative pb-10">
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
        pagination={{
          clickable: true,
        }}
        modules={[EffectCoverflow, Pagination, Navigation, Autoplay]}
        className="media-carousel"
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
    </div>
  );
}
