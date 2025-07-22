'use client'

import React, { useRef, useEffect } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Mousewheel, EffectCoverflow, Pagination } from 'swiper/modules'
import type { Equipment } from '@/lib/types'
import { EquipmentCard } from './equipment-card'
import SwiperCore from 'swiper'

import 'swiper/css'
import 'swiper/css/pagination'

interface EquipmentCarouselProps {
  equipmentList: Equipment[]
}

export function EquipmentCarousel({ equipmentList }: EquipmentCarouselProps) {
  const swiperRef = useRef<SwiperCore | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let startY = 0
    let isSwiping = false
    const threshold = 30

    const onTouchStart = (e: TouchEvent) => {
      startY = e.touches[0].clientY
      isSwiping = true
    }

    const onTouchMove = (e: TouchEvent) => {
      if (!isSwiping || !swiperRef.current) return

      const currentY = e.touches[0].clientY
      const diffY = startY - currentY

      // If vertical swipe is strong enough
      if (Math.abs(diffY) > threshold) {
        e.preventDefault() // prevent page scroll

        if (diffY > 0) {
          swiperRef.current.slideNext()
        } else {
          swiperRef.current.slidePrev()
        }

        isSwiping = false // avoid multiple triggers
      }
    }

    const onTouchEnd = () => {
      isSwiping = false
    }

    container.addEventListener('touchstart', onTouchStart, { passive: true })
    container.addEventListener('touchmove', onTouchMove, { passive: false })
    container.addEventListener('touchend', onTouchEnd)

    return () => {
      container.removeEventListener('touchstart', onTouchStart)
      container.removeEventListener('touchmove', onTouchMove)
      container.removeEventListener('touchend', onTouchEnd)
    }
  }, [])

  if (!equipmentList || equipmentList.length === 0) {
    return <p className="text-center text-white/80">No equipment to display.</p>
  }

  return (
    <div ref={containerRef} className="equipment-carousel-container touch-none select-none">
      <Swiper
        onSwiper={(swiper) => {
          swiperRef.current = swiper
        }}
        direction="horizontal"
        effect="coverflow"
        speed={1000}
        centeredSlides={true}
        modules={[Mousewheel, EffectCoverflow, Pagination]}
        loop={false}
        pagination={{
          el: '.swiper-pagination-equipment',
          type: 'bullets',
          clickable: true,
        }}
        mousewheel={{
          releaseOnEdges: true,
          forceToAxis: false,
        }}
        touchReleaseOnEdges={true}
        nested={true}
        coverflowEffect={{
          rotate: 50,
          stretch: 10,
          depth: 100,
          modifier: 1,
          slideShadows: true,
          scale: 0.6,
        }}
        spaceBetween={30}
        slidesPerView={1}
        breakpoints={{
          640: {
            slidesPerView: 1,
            spaceBetween: 20,
          },
          768: {
            slidesPerView: 2,
            spaceBetween: 30,
          },
          1024: {
            slidesPerView: 3,
            spaceBetween: 30,
          },
          1280: {
            slidesPerView: 3,
            spaceBetween: 30,
          },
        }}
        className="w-full"
      >
        {equipmentList.map((equipment) => (
          <SwiperSlide key={equipment.id} style={{ height: 'auto' }}>
            <EquipmentCard equipment={equipment} className="h-full" />
          </SwiperSlide>
        ))}
        <div className="swiper-pagination-equipment !top-auto !bottom-0 !h-1.5" />
      </Swiper>
    </div>
  )
}
