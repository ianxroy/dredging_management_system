
'use client';

import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectCoverflow, Pagination, Mousewheel, Parallax, A11y, Autoplay } from 'swiper/modules';
import type { CarouselItem } from '@/lib/types';
import Image from 'next/image';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/effect-coverflow';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import 'swiper/css/parallax';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';

interface MediaCarouselProps {
  items: CarouselItem[];
}

export function MediaCarousel({ items }: MediaCarouselProps) {
  if (!items || items.length === 0) {
    return (
        <div className="w-full max-w-4xl text-center p-8 bg-black/20 rounded-lg">
          <h3 className="text-2xl font-bold font-headline text-white">Content Coming Soon</h3>
          <p className="text-white/80 mt-2">Our projects and activities will be showcased here. Please check back later.</p>
        </div>
    );
  }

  return (
    <div className="w-full h-full flex items-center justify-center px-4">
      <Swiper
        modules={[EffectCoverflow, Pagination, Mousewheel, Parallax, A11y, Autoplay]}
        direction={'horizontal'}
        speed={1000}
        slidesPerView={'auto'}
        centeredSlides={true}
        loop={true}
        effect={'coverflow'}
        autoHeight={true}
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
        }}
        coverflowEffect={{
          rotate: 30,
          stretch: 0,
          depth: 100,
          modifier: 1,
          slideShadows: true,
          scale: 0.9,
        }}
        pagination={{
          clickable: true,
        }}
        mousewheel={{
          forceToAxis: true,
          releaseOnEdges: true,
          sensitivity: 1,
        }}
        parallax={true}
        watchSlidesProgress={true}
        a11y={{
          enabled: true,
          prevSlideMessage: 'Previous slide',
          nextSlideMessage: 'Next slide',
        }}
        className="w-full h-full max-w-7xl"
      >
        {items.map((item, index) => (
          <SwiperSlide 
            key={item.id || index} 
            className="w-full max-w-4xl !h-auto"
          >
            <div 
              className="relative w-full shadow-2xl rounded-lg overflow-hidden bg-black/20"
              data-swiper-parallax="-300"
            >
              {item.mediaType === 'video' ? (
                <video
                  src={item.src}
                  loop
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-contain aspect-video"
                />
              ) : (
                <Image
                  src={item.src}
                  alt={item.alt}
                  width={1200}
                  height={800}
                  className="object-contain w-full h-auto aspect-video"
                />
              )}
                <div className="absolute inset-x-0 bottom-0 p-8 bg-gradient-to-t from-black/70 via-black/40 to-transparent">
                  <h3 className="text-2xl md:text-3xl font-bold font-headline text-white" data-swiper-parallax-x="-200">
                      {item.title}
                  </h3>
                  <p className="text-md md:text-lg text-white/80 mt-2" data-swiper-parallax-x="-100">
                      {item.description}
                  </p>
              </div>
            </div>
          </SwiperSlide>
        ))}
        <div className="swiper-pagination"></div>
      </Swiper>
    </div>
  );
}

