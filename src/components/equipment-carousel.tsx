
'use client'

import * as React from "react"
import type { Equipment } from "@/lib/types"
import { EquipmentCard } from "./equipment-card"

interface EquipmentCarouselProps {
    equipmentList: Equipment[]
}

export function EquipmentCarousel({ equipmentList }: EquipmentCarouselProps) {
    if (!equipmentList || equipmentList.length === 0) {
        return <p className="text-center text-white/80">No equipment to display.</p>
    }
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {equipmentList.slice(0, 3).map((equipment) => (
                 <EquipmentCard key={equipment.id} equipment={equipment} />
            ))}
        </div>
    )
}
