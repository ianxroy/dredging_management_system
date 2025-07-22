
'use client'

import * as React from "react"
import type { Equipment } from "@/lib/types"
import { EquipmentCard } from "./equipment-card"
import { Swiper, SwiperSlide } from 'swiper/react';
import { Mousewheel, Pagination } from 'swiper/modules';

import 'swiper/css';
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
            speed={1000}
            centeredSlides={false}
            modules={[Mousewheel, Pagination]}
            loop={false}
            pagination={{
                el: '.swiper-pagination-equipment',
                type: 'progressbar',
                clickable: true,
            }}
            mousewheel={{
                releaseOnEdges: true,
            }}
            spaceBetween={30}
            slidesPerView={1}
            slidesPerGroup={1}
            breakpoints={{
                640: {
                  slidesPerView: 1,
                  slidesPerGroup: 1,
                  spaceBetween: 20,
                },
                768: {
                  slidesPerView: 2,
                  slidesPerGroup: 1,
                  spaceBetween: 30,
                },
                1024: {
                  slidesPerView: 3,
                  slidesPerGroup: 1,
                  spaceBetween: 30,
                },
                1280: {
                  slidesPerView: 3,
                  slidesPerGroup: 1,
                  spaceBetween: 30,
                }
              }}
            className="w-full"
        >
            {equipmentList.map((equipment) => (
                <SwiperSlide key={equipment.id} style={{ height: 'auto' }}>
                    <EquipmentCard equipment={equipment} className="h-full"/>
                </SwiperSlide>
            ))}
             <div className="swiper-pagination-equipment !top-auto !bottom-0 !h-1.5" />
        </Swiper>
    )
}
