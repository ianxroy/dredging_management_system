
'use client'

import * as React from "react"
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, A11y } from 'swiper/modules';
import type { Equipment } from "@/lib/types"
import { EquipmentCard } from "./equipment-card"

import 'swiper/css';
import 'swiper/css/autoplay';


interface EquipmentCarouselProps {
    equipmentList: Equipment[]
}

export function EquipmentCarousel({ equipmentList }: EquipmentCarouselProps) {
    return (
        <Swiper
            modules={[Autoplay, A11y]}
            spaceBetween={16}
            slidesPerView={1}
            loop={true}
            autoplay={{
                delay: 7000,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
            }}
            breakpoints={{
                640: {
                    slidesPerView: 1,
                },
                768: {
                    slidesPerView: 2,
                },
                1024: {
                    slidesPerView: 3,
                },
            }}
            className="w-full max-w-6xl mx-auto"
        >
            {equipmentList.map((equipment) => (
                <SwiperSlide key={equipment.id}>
                    <div className="p-1 h-full">
                        <EquipmentCard equipment={equipment} />
                    </div>
                </SwiperSlide>
            ))}
        </Swiper>
    )
}
