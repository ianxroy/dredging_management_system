
'use client';

import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectCoverflow, Pagination, Navigation, Mousewheel, Parallax, A11y } from 'swiper/modules';
import type { CarouselItem } from '@/lib/types';
import Image from 'next/image';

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
        <div className="w-full max-w-4xl text-center p-8 bg-black/20 rounded-lg">
          <h3 className="text-2xl font-bold font-headline text-white">Content Coming Soon</h3>
          <p className="text-white/80 mt-2">Our projects and activities will be showcased here. Please check back later.</p>
        </div>
    );
  }

  return (
    <div className="w-full h-[600px] flex items-center justify-center px-4">
      <Swiper
        modules={[EffectCoverflow, Pagination, Navigation, Mousewheel, Parallax, A11y]}
        direction={'vertical'}
        speed={1000}
        slidesPerView={1}
        centeredSlides={true}
        loop={false}
        effect={'coverflow'}
        autoHeight={true}
        coverflowEffect={{
          rotate: 50,
          stretch: 0,
          depth: 100,
          modifier: 1,
          slideShadows: true,
          scale: 1,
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
        className="w-full h-full max-w-7xl"
      >
        {items.map((item, index) => (
          <SwiperSlide 
            key={item.id || index} 
            className="!h-auto bg-transparent"
          >
            <div className="w-full max-w-4xl mx-auto flex flex-col items-center p-4">
              <div 
                className="relative w-full aspect-video shadow-2xl rounded-lg overflow-hidden bg-black/20"
                data-swiper-parallax="-300"
              >
                {item.mediaType === 'video' ? (
                  <video
                    src={item.src}
                    loop
                    autoPlay
                    muted
                    playsInline
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    className="object-contain"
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
