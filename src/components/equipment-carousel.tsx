
'use client'

import * as React from "react"
import { Splide, SplideSlide } from '@splidejs/react-splide';
import type { Equipment } from "@/lib/types"
import { EquipmentCard } from "./equipment-card"

interface EquipmentCarouselProps {
    equipmentList: Equipment[]
}

export function EquipmentCarousel({ equipmentList }: EquipmentCarouselProps) {
    return (
        <Splide
            options={{
                type: 'loop',
                perPage: 3,
                perMove: 1,
                gap: '1rem',
                autoplay: true,
                interval: 7000,
                pauseOnHover: true,
                breakpoints: {
                    1024: {
                        perPage: 2,
                    },
                    640: {
                        perPage: 1,
                    },
                }
            }}
            className="w-full max-w-5xl mx-auto"
        >
            {equipmentList.map((equipment) => (
                <SplideSlide key={equipment.id}>
                    <div className="p-1 h-full">
                        <EquipmentCard equipment={equipment} />
                    </div>
                </SplideSlide>
            ))}
        </Splide>
    )
}
