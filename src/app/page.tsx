
"use client";
import Image from 'next/image';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi
} from '@/components/ui/carousel';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import React from 'react';

export default function Home() {
  const [api, setApi] = React.useState<CarouselApi>()
  const [current, setCurrent] = React.useState(0)
  
  const carouselItems = [
    {
      src: 'https://placehold.co/1200x800.png',
      alt: 'Dredging project in action',
      'data-ai-hint': 'dredging ship',
      title: 'Modernizing Waterways',
      description: 'Our commitment to improving river channels and coastal areas.',
    },
    {
      src: 'https://placehold.co/1200x800.png',
      alt: 'DPWH team during a planning session',
      'data-ai-hint': 'engineering planning',
      title: 'Precision in Planning',
      description: 'Meticulous planning for efficient and effective project execution.',
    },
    {
      src: 'https://placehold.co/1200x800.png',
      alt: 'Completed riverway after dredging',
      'data-ai-hint': 'clean river',
      title: 'Sustainable Outcomes',
      description: 'Ensuring long-term benefits for communities and the environment.',
    },
     {
      src: 'https://placehold.co/1200x800.png',
      alt: 'DPWH team during a planning session',
      'data-ai-hint': 'government building',
      title: 'Public Transparency',
      description: 'Tracking progress for all stakeholders.',
    },
     {
      src: 'https://placehold.co/1200x800.png',
      alt: 'DPWH team during a planning session',
      'data-ai-hint': 'coastal sunset',
      title: 'Protecting Our Coasts',
      description: 'Proactive measures for a resilient future.',
    },
  ];

  React.useEffect(() => {
    if (!api) {
      return
    }

    setCurrent(api.selectedScrollSnap())

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap())
    })
  }, [api])


  return (
    <div className="flex flex-col h-screen bg-background">
      <Header />
      <main className="flex-1 flex flex-col items-center justify-center p-4 overflow-hidden">
        <div className="w-full h-full flex flex-col items-center justify-center">
            <Carousel 
                setApi={setApi}
                opts={{
                    align: "center",
                    loop: true,
                }}
                className="w-full max-w-6xl h-full"
            >
                <CarouselContent className="-ml-4 h-full">
                    {carouselItems.map((item, index) => (
                    <CarouselItem key={index} className="pl-4 md:basis-1/2 lg:basis-1/3">
                        <div className="p-1 h-full">
                         <Card className="border-0 h-full overflow-hidden transition-transform duration-300 ease-in-out"
                               style={{ transform: current === index ? 'scale(1)' : 'scale(0.8)', opacity: current === index ? 1 : 0.5 }}
                            >
                            <CardContent className="relative flex h-full items-end justify-center p-0">
                                <Image
                                    src={item.src}
                                    alt={item.alt}
                                    fill
                                    className="object-cover"
                                    data-ai-hint={item['data-ai-hint']}
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                                <div className="relative p-6 text-white text-center z-10">
                                <h3 className="text-2xl font-bold font-headline">{item.title}</h3>
                                <p className="text-lg">{item.description}</p>
                                </div>
                            </CardContent>
                            </Card>
                        </div>
                    </CarouselItem>
                    ))}
                </CarouselContent>
                <CarouselPrevious className="absolute left-0 top-1/2 -translate-y-1/2 z-10" />
                <CarouselNext className="absolute right-0 top-1/2 -translate-y-1/2 z-10" />
            </Carousel>
        </div>
        <div id="about" className="w-full py-8 mt-auto">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl font-headline">
                  About DredgeTrack R5
                </h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed">
                  The Department of Public Works and Highways (DPWH) Region V is dedicated to providing quality infrastructure projects. DredgeTrack R5 is our initiative to promote transparency and efficiency in the vital maintenance of our region&apos;s waterways through systematic dredging operations.
                </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
