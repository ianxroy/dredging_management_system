
'use client'

import * as React from "react"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import Autoplay from "embla-carousel-autoplay"
import type { Equipment } from "@/lib/types"
import { EquipmentCard } from "./equipment-card"

interface EquipmentCarouselProps {
    equipmentList: Equipment[]
}

export function EquipmentCarousel({ equipmentList }: EquipmentCarouselProps) {
    return (
        <Carousel 
            opts={{
                align: "start",
                loop: true,
            }}
            plugins={[
                Autoplay({
                  delay: 3000,
                }),
              ]}
            className="w-full max-w-5xl mx-auto"
         >
            <CarouselContent>
                {equipmentList.map((equipment) => (
                <CarouselItem key={equipment.id} className="md:basis-1/2 lg:basis-1/3">
                     <div className="p-1">
                        <EquipmentCard equipment={equipment} />
                    </div>
                </CarouselItem>
                ))}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
        </Carousel>
    )
}
