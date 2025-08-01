

'use client';

import React from 'react';
import type { CarouselItem, Equipment } from '@/lib/types';
import { MediaCarousel } from './media-carousel';
import { EquipmentCarousel } from './equipment-carousel';
import { RegionSelector } from './region-selector';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Flag, Goal, CheckCircle, Phone, Smartphone } from 'lucide-react';
import { Button } from './ui/button';
import Link from 'next/link';
import { TransparencySeal } from './transparency-seal';
import Image from 'next/image';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import { Footer } from './footer';


interface HomepageContentProps {
  initialCarouselItems: CarouselItem[];
  initialEquipmentList: Equipment[];
  initialAccomplishmentItems: CarouselItem[];
}

const SocialIcon = ({ href, children }: { href: string, children: React.ReactNode }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="h-10 w-10 rounded-full shadow-lg p-2 bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
        {children}
    </a>
)


export function HomepageContent({ initialCarouselItems, initialEquipmentList, initialAccomplishmentItems }: HomepageContentProps) {

  const bottomRowCards = [
    <Card key="vision" className="flex flex-col bg-white/10 border-white/20 text-white w-full h-full">
      <CardHeader className="flex-row gap-4 items-center"><Goal className="h-10 w-10 text-white" /><CardTitle className="font-headline text-xl">Our Vision</CardTitle></CardHeader>
      <CardContent className="flex-grow text-left text-sm"><p>By 2030, DPWH is an effective and efficient government agency, improving the life of every Filipino through quality infrastructure.</p></CardContent>
    </Card>,
    <Card key="mission" className="flex flex-col bg-white/10 border-white/20 text-white w-full h-full">
      <CardHeader className="flex-row gap-4 items-center"><Flag className="h-10 w-10 text-white" /><CardTitle className="font-headline text-xl">Our Mission</CardTitle></CardHeader>
      <CardContent className="flex-grow text-left text-sm"><p>To provide and manage quality infrastructure facilities and services responsive to the needs of the Filipino people in the pursuit of national development objectives.</p></CardContent>
    </Card>,
    <div key="contact" className="grid grid-rows-[auto_1fr] gap-4 h-full">
        <div className="row-span-1 grid grid-cols-3 gap-4 items-center justify-items-center">
            <TransparencySeal />
            <a href="https://www.foi.gov.ph/" target="_blank" rel="noopener noreferrer" className="h-20 w-20 rounded-full shadow-lg p-2 bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                <Image src="/images/foi-logo.png" alt="Freedom of Information Logo" width={64} height={64} className="drop-shadow-lg" data-ai-hint="logo government" />
            </a>
            <a href="https://www.officialgazette.gov.ph/bagong-pilipinas/" target="_blank" rel="noopener noreferrer" className="h-20 w-20 rounded-full shadow-lg p-2 bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                <Image src="/images/bagong-pilipinas-logo.png" alt="Bagong Pilipinas Logo" width={64} height={64} className="drop-shadow-lg" data-ai-hint="logo government" />
            </a>
        </div>
        <Card className="row-span-1 flex-grow bg-white/10 border-white/20 text-white">
            <CardHeader className="p-3">
            <CardTitle className="font-headline text-md">Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="text-xs space-y-2 p-3 pt-0">
                <div className="flex justify-around items-center">
                    <SocialIcon href="https://www.facebook.com/dpwhph">
                        <svg className="h-6 w-6 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M22.675 0h-21.35c-.732 0-1.325.593-1.325 1.325v21.351c0 .731.593 1.324 1.325 1.324h11.495v-9.294h-3.128v-3.622h3.128v-2.671c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12v9.293h6.116c.73 0 1.323-.593 1.323-1.325v-21.35c0-.732-.593-1.325-1.325-1.325z"/></svg>
                    </SocialIcon>
                     <SocialIcon href="https://x.com/dpwhph">
                        <svg className="h-5 w-5 text-white" fill="currentColor" viewBox="0 0 16 16"><path d="M12.6.75h2.454l-5.36 6.142L16 15.25h-4.937l-3.867-5.07-4.425 5.07H.316l5.733-6.57L0 .75h5.063l3.495 4.633L12.601.75Zm-.86 13.028h1.36L4.323 2.145H2.865z"/></svg>
                    </SocialIcon>
                </div>
                 <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-white" />
                    <span>Call: 165-02</span>
                </div>
                <div className="flex items-center gap-2">
                    <Smartphone className="h-4 w-4 text-white" />
                    <span>Cellphone/Viber: 09616847084</span>
                </div>
            </CardContent>
        </Card>
    </div>
  ];


  return (
    <main className="w-full overflow-y-scroll overflow-x-hidden h-screen md:snap-y md:snap-mandatory">
      {/* Head Section */}
      <section
        id="head"
        className="w-full h-[calc(100vh_-_4rem)] md:snap-start flex items-center bg-primary text-primary-foreground"
      >
        <div className="container mx-auto h-full">
           <div className="grid md:grid-rows-2 lg:grid-cols-3 lg:grid-rows-[auto_1fr_1fr_auto] h-full p-4 gap-4">
            <div className="md:row-span-1 lg:col-start-1 lg:col-span-1 lg:row-start-2 lg:row-span-2 text-center lg:text-left p-4 flex flex-col justify-center">
               <h1 className="text-4xl md:text-5xl font-bold font-headline tracking-tighter">Bureau of Equipment</h1>
               <p className="max-w-3xl mx-auto mt-2 text-md md:text-lg text-primary-foreground/80">
                Overview: BOE formulates guidelines, policies, rules and regulations on the nationwide allocation and utilization of equipment. It evaluates the equipment requirements of the different DPWH Field Offices and recommends acquisition and allocation. Takes custody of the DPWH equipment, undertakes maintenance and administers equipment rental.
              </p>
            </div>

            {/* Carousel and Dropdown Area */}
             <div className="md:row-span-1 lg:col-start-2 lg:col-span-2 lg:row-start-2 lg:row-span-2 relative z-10 w-full h-full flex flex-col gap-4">
              <div className="flex justify-center lg:justify-start">
                <RegionSelector onRegionChange={() => {}} />
              </div>
              <div className="flex-grow h-full min-h-0">
                <MediaCarousel items={initialCarouselItems} />
              </div>
            </div>
            
            <div className="hidden lg:grid lg:col-span-3 lg:row-start-4 lg:grid-cols-3 gap-4">
              {bottomRowCards}
            </div>

            {/* Mobile-only slider for bottom row */}
            <div className="lg:hidden col-span-3 row-start-4 w-full self-end pb-4">
                <Swiper
                    modules={[Pagination]}
                    spaceBetween={20}
                    slidesPerView={1}
                    pagination={{
                        el: '.swiper-pagination-hero-mobile',
                        clickable: true,
                    }}
                    className="w-full"
                >
                    {bottomRowCards.map((card, index) => (
                        <SwiperSlide key={index} className="pb-8">
                            {card}
                        </SwiperSlide>
                    ))}
                </Swiper>
                 <div className="swiper-pagination-hero-mobile"></div>
            </div>

          </div>
        </div>
      </section>

      {/* Accomplishments Section */}
      <section 
        id="accomplishments"
        className="w-full h-[calc(100vh_-_4rem)] md:snap-start flex flex-col justify-center items-center p-4 md:p-8 bg-background"
       >
        <div className="container px-4 md:px-6 animated-content">
          <div className="flex flex-col items-center justify-center space-y-4 text-center">
            <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm font-semibold">Our Accomplishments</div>
            <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Gallery of Work</h2>
            <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed">A showcase of successfully completed dredging and public works projects that have made a significant impact on communities.</p>
          </div>
          <div className="max-w-6xl mx-auto w-full mt-8">
             <MediaCarousel items={initialAccomplishmentItems} />
          </div>
        </div>
      </section>
      
      {/* Equipment Section */}
      <section
        id="equipment"
        className="w-full h-[calc(100vh_-_4rem)] md:snap-start flex flex-col justify-center items-center p-4 md:p-8 bg-orange-custom text-primary-foreground"
      >
        <div className="container px-4 md:px-6">
           <div className="animated-content">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="inline-block rounded-lg bg-white/20 px-3 py-1 text-sm font-semibold">Our Fleet</div>
              <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Dredging Equipments</h2>
              <p className="text-white/80 md:text-xl/relaxed">We utilize a modern fleet of specialized machinery to ensure efficient and effective dredging operations.</p>
              <div className="mt-4 flex justify-center"><RegionSelector onRegionChange={() => {}} /></div>
            </div>
          </div>
          <div className="max-w-6xl mx-auto w-full mt-8">
              <EquipmentCarousel equipmentList={initialEquipmentList} />
          </div>
          <div className="max-w-4xl mx-auto mt-12 text-center">
            <h3 className="text-lg font-semibold text-white mb-4">Available Equipment Types</h3>
            <div className="flex items-center gap-3 overflow-x-auto pb-4 horizontal-scrollbar justify-start">
                {[...new Set(initialEquipmentList.map(e => e.type))].map(type => 
                  <Button 
                    key={type} 
                    variant="secondary" 
                    className="pointer-events-none rounded-full bg-white/90 text-orange-custom hover:bg-white flex-shrink-0"
                  >
                      <CheckCircle className="mr-2 h-4 w-4"/>
                      {type}
                  </Button>
                )}
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section
        id="services"
        className="w-full h-[calc(100vh_-_4rem)] md:snap-start flex flex-col bg-white"
      >
        <div className="flex-grow container px-4 md:px-6 text-foreground animated-content flex flex-col justify-center items-center">
            <div className="w-full">
              <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm font-semibold">Our Services</div>
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Services Offered</h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed">Our specialized teams and equipment are ready to serve local government units.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  <Card className="lg:col-span-1 md:col-span-1 flex flex-col items-center text-center p-6 animated-content"><CardTitle>Dredging Operations</CardTitle><CardContent className="pt-4">Routine and targeted dredging to maintain river depth, prevent flooding, and ensure navigability.</CardContent></Card>
                  <Card className="lg:col-span-1 md:col-span-1 flex flex-col items-center text-center p-6 animated-content"><CardTitle>Clearing Operations</CardTitle><CardContent className="pt-4">Removal of debris, silt, and obstructions from waterways to improve flow and capacity.</CardContent></Card>
                  <Card className="lg:col-span-1 md:col-span-1 flex flex-col items-center text-center p-6 animated-content"><CardTitle>Emergency and Operations</CardTitle><CardContent className="pt-4">Rapid response for urgent clearing and dredging needs following natural calamities or incidents.</CardContent></Card>
              </div>
              <div className="text-center mt-12"><Button size="lg" asChild><Link href="/how-to-apply">Click to Apply</Link></Button></div>
            </div>
        </div>
        <Footer />
      </section>
    </main>
  );
}
