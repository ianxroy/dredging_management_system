
'use client';

import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectCoverflow, Pagination, Navigation, Mousewheel, Parallax, A11y } from 'swiper/modules';
import type { CarouselItem } from '@/lib/types';
import Image from 'next/image';
import { Card, CardContent, CardTitle } from './ui/card';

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
    <div className="w-full h-[500px] text-primary-foreground max-w-7xl mx-auto">
        <Swiper
            modules={[EffectCoverflow, Pagination, Navigation, Mousewheel, Parallax, A11y]}
            direction={'horizontal'}
            speed={1000}
            slidesPerView={1}
            centeredSlides={true}
            loop={false}
            effect={'coverflow'}
            coverflowEffect={{
                rotate: 50,
                stretch: 0,
                depth: 100,
                modifier: 1,
                slideShadows: true,
            }}
            pagination={{
                el: '.swiper-pagination',
                type: 'progressbar',
                clickable: true,
            }}
            navigation={true}
            mousewheel={{
                forceToAxis: true,
                releaseOnEdges: true,
            }}
            parallax={true}
            watchSlidesProgress={true}
            a11y={{
                enabled: true,
                prevSlideMessage: 'Previous slide',
                nextSlideMessage: 'Next slide',
            }}
            className="w-full h-full"
        >
             <div
                slot="container-start"
                className="parallax-bg"
                style={{
                    'backgroundImage':
                    'url(https://placehold.co/1920x1080.png)',
                }}
                data-swiper-parallax="-23%"
             ></div>

            {items.map((item, index) => (
                <SwiperSlide key={item.id || index} className="flex items-center justify-center">
                    <div className="w-full max-w-4xl text-center">
                       <div className="relative w-full h-[350px] max-w-3xl mx-auto">
                         {item.mediaType === 'video' ? (
                            <video 
                                src={item.src} 
                                loop 
                                autoPlay 
                                muted 
                                playsInline 
                                className="w-full h-full object-contain" 
                                data-swiper-parallax="-300"
                            />
                        ) : (
                            <Image 
                                src={item.src} 
                                alt={item.alt} 
                                fill 
                                className="object-contain" 
                                data-swiper-parallax="-300"
                            />
                        )}
                       </div>
                        <div className="mt-8">
                            <div data-swiper-parallax="-200">
                                <h3 className="text-2xl md:text-3xl font-bold font-headline">{item.title}</h3>
                            </div>
                            <div data-swiper-parallax="-100">
                                <p className="text-md md:text-lg text-primary-foreground/80 max-w-3xl mx-auto mt-2">{item.description}</p>
                            </div>
                        </div>
                    </div>
                </SwiperSlide>
            ))}
            <div className="swiper-pagination"></div>
        </Swiper>
    </div>
  );
}
