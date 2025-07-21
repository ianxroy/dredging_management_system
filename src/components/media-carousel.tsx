
'use client';

import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectCoverflow, Pagination, Navigation, Mousewheel, Parallax, A11y } from 'swiper/modules';
import type { CarouselItem } from '@/lib/types';
import Image from 'next/image';
import { Card, CardContent } from './ui/card';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/effect-coverflow';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import 'swiper/css/parallax';

interface MediaCarouselProps {
  items: CarouselItem[];
}

export function MediaCarousel({ items }: MediaCarouselProps) {
  if (!items || items.length === 0) {
    return (
      <Card className="w-full max-w-4xl">
        <CardContent className="pt-6">
          <p>Content is being prepared. Please check back later.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full h-[600px] flex items-center justify-center px-4">
      <Swiper
        modules={[EffectCoverflow, Pagination, Navigation, Mousewheel, Parallax, A11y]}
        direction={'horizontal'}
        speed={1000}
        slidesPerView={'auto'} // Changed to 'auto' for better centering
        centeredSlides={true}
        loop={false}
        effect={'coverflow'}
        coverflowEffect={{
          rotate: 0, // Reduced from 50 for better centering
          stretch: 0,
          depth: 100,
          modifier: 1.5, // Increased modifier
          slideShadows: true,
          scale: 0.85, // Added scale for better visual
        }}
        pagination={{
          clickable: true,
          type: 'progressbar',
        }}
        navigation={{
          nextEl: '.swiper-button-next',
          prevEl: '.swiper-button-prev',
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
        breakpoints={{
          640: {
            coverflowEffect: {
              scale: 0.9,
            }
          },
          1024: {
            coverflowEffect: {
              scale: 1,
            }
          }
        }}
        className="w-full h-full max-w-7xl"
      >
        {items.map((item, index) => (
          <SwiperSlide 
            key={item.id || index} 
            className="flex items-center justify-center !w-[90vw] md:!w-[70vw] max-w-4xl"
          >
            <div className="relative w-full aspect-video rounded-lg overflow-hidden shadow-2xl">
              {item.mediaType === 'video' ? (
                <video
                  src={item.src}
                  loop
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                  data-swiper-parallax="-300"
                />
              ) : (
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  className="object-cover"
                  data-swiper-parallax="-300"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                 <div data-swiper-parallax="-200">
                    <h3 className="text-2xl md:text-3xl font-bold font-headline">
                        {item.title}
                    </h3>
                </div>
                <div data-swiper-parallax="-100">
                    <p className="text-md md:text-lg text-white/80 mt-2">
                        {item.description}
                    </p>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
        <div className="swiper-pagination"></div>
        <div className="swiper-button-prev"></div>
        <div className="swiper-button-next"></div>
      </Swiper>
    </div>
  );
}
