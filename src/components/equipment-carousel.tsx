
'use client'

import * as React from "react"
import type { Equipment } from "@/lib/types"
import { EquipmentCard } from "./equipment-card"
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Mousewheel, Pagination } from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/autoplay';
import 'swiper/css/pagination';


interface EquipmentCarouselProps {
    equipmentList: Equipment[]
}

export function EquipmentCarousel({ equipmentList }: EquipmentCarouselProps) {
    if (!equipmentList || equipmentList.length === 0) {
        return <p className="text-center text-white/80">No equipment to display.</p>
    }
    return (
        <Swiper
            modules={[Autoplay, Mousewheel, Pagination]}
            loop={true}
            autoplay={{
                delay: 2500,
                disableOnInteraction: false,
            }}
            mousewheel={{
                releaseOnEdges: true,
            }}
            pagination={{
                type: 'progressbar',
                el: '.swiper-pagination-equipment',
            }}
            spaceBetween={50}
            slidesPerView={1}
            slidesPerGroup={1}
            breakpoints={{
                640: {
                  slidesPerView: 1,
                  spaceBetween: 20,
                },
                768: {
                  slidesPerView: 2,
                  spaceBetween: 40,
                },
                1024: {
                  slidesPerView: 3,
                  spaceBetween: 50,
                },
              }}
            className="w-full"
        >
            {equipmentList.map((equipment) => (
                <SwiperSlide key={equipment.id}>
                    <EquipmentCard equipment={equipment} />
                </SwiperSlide>
            ))}
             <div className="swiper-pagination-equipment !top-0 !bottom-auto !h-1.5" />
        </Swiper>
    )
}
