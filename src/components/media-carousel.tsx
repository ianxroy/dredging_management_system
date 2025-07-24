
'use client';

import React, { useState, useRef } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import SwiperCore from 'swiper';
import {
  Pagination,
  Mousewheel,
  A11y,
  EffectCoverflow,
  Autoplay,
} from 'swiper/modules';
import type { CarouselItem } from '@/lib/types';
import Image from 'next/image';
import { Camera, Volume2, VolumeX } from 'lucide-react';
import { Button } from './ui/button';

import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/effect-coverflow';

interface MediaCarouselProps {
  items: CarouselItem[];
}

export function MediaCarousel({ items }: MediaCarouselProps) {
  const [isMuted, setIsMuted] = useState(true);
  const videoRefs = useRef<Record<number, HTMLVideoElement | null>>({});

  const handleSlideChange = (swiper: SwiperCore) => {
    // Pause all videos
    Object.values(videoRefs.current).forEach(video => {
        if (video) {
            video.pause();
        }
    });

    // Play the video in the active slide if it exists
    const activeVideo = videoRefs.current[swiper.realIndex];
    if (activeVideo) {
        // Muted autoplay is generally allowed by browsers
        activeVideo.play().catch(error => console.error("Video play failed:", error));
    }
  };


  if (!items || items.length === 0) {
    return (
      <div className="w-full max-w-4xl text-center p-8 bg-black/20 rounded-lg">
        <h3 className="text-2xl font-bold font-headline text-white">
          Content Coming Soon
        </h3>
        <p className="text-white/80 mt-2">
          Our projects and activities will be showcased here. Please check back later.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex items-center justify-center px-4">
      <Swiper
        effect="coverflow"
        modules={[
          Pagination,
          Mousewheel,
          A11y,
          EffectCoverflow,
          Autoplay,
        ]}
        grabCursor={true}
        direction="horizontal"
        speed={1000}
        slidesPerView={1}
        centeredSlides={true}
        loop={items.length > 1}
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
        }}
        pagination={{
          el: '.swiper-pagination-equipment',
          type: 'bullets',
          clickable: true,
        }}
        mousewheel={{
          releaseOnEdges: true,
        }}
        coverflowEffect={{
          rotate: 0,
          stretch: 50,
          depth: 150,
          modifier: 1,
          slideShadows: false,
        }}
        onSlideChange={handleSlideChange}
        onSwiper={(swiper) => handleSlideChange(swiper)} // Handle initial load
        watchSlidesProgress={true}
        a11y={{
          enabled: true,
          prevSlideMessage: 'Previous slide',
          nextSlideMessage: 'Next slide',
        }}
        className="w-full h-[70vh] max-w-7xl"
      >
        {items.map((item, index) => (
          <SwiperSlide key={item.id || index} className="w-full self-center">
            <div
              className="relative w-full h-full shadow-2xl rounded-lg overflow-hidden bg-black/10"
            >
              {item.mediaType === 'video' ? (
                <>
                  <video
                    ref={el => videoRefs.current[index] = el}
                    src={item.src}
                    loop
                    autoPlay
                    muted={isMuted}
                    playsInline
                    className="w-full h-full object-contain"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-4 right-4 z-10 text-white/70 bg-white/20 hover:text-white hover:bg-white/20"
                    onClick={(e) => {
                        e.stopPropagation();
                        setIsMuted(!isMuted);
                    }}
                  >
                    {isMuted ? <VolumeX /> : <Volume2 />}
                    <span className="sr-only">{isMuted ? 'Unmute' : 'Mute'}</span>
                  </Button>
                </>
              ) : (
                <Image
                  src={item.src}
                  alt={item.alt}
                  width={1920}
                  height={1080}
                  className="w-full h-full object-contain"
                />
              )}
              <div className="absolute inset-x-0 bottom-0 p-8 bg-gradient-to-t from-black/70 via-black/40 to-transparent">
                <h3
                  className="text-2xl md:text-3xl font-bold font-headline text-white"
                >
                  {item.title}
                </h3>
                <p
                  className="text-md md:text-lg text-white/80 mt-2"
                >
                  {item.description}
                </p>
                {item.mediaBy && (
                    <p
                        className="text-xs text-white/70 mt-2 flex items-center gap-1.5"
                    >
                        <Camera className="h-3 w-3" /> Media by {item.mediaBy}
                    </p>
                )}
              </div>
            </div>
          </SwiperSlide>
        ))}
         <div className="swiper-pagination-equipment !top-auto !bottom-0 !h-1.5" />
      </Swiper>
    </div>
  );
}
