import Image from 'next/image';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Button } from '@/components/ui/button';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Card, CardContent } from '@/components/ui/card';
import Link from 'next/link';

export default function Home() {
  const carouselItems = [
    {
      src: 'https://placehold.co/1200x600.png',
      alt: 'Dredging project in action',
      'data-ai-hint': 'dredging ship',
      title: 'Modernizing Waterways',
      description: 'Our commitment to improving river channels and coastal areas.',
    },
    {
      src: 'https://placehold.co/1200x600.png',
      alt: 'DPWH team during a planning session',
      'data-ai-hint': 'engineering planning',
      title: 'Precision in Planning',
      description: 'Meticulous planning for efficient and effective project execution.',
    },
    {
      src: 'https://placehold.co/1200x600.png',
      alt: 'Completed riverway after dredging',
      'data-ai-hint': 'clean river',
      title: 'Sustainable Outcomes',
      description: 'Ensuring long-term benefits for communities and the environment.',
    },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <section className="relative w-full py-12 md:py-24 lg:py-32 xl:py-48">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-2 lg:gap-12">
              <div className="flex flex-col justify-center space-y-4">
                <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl font-headline">
                  DredgeTrack R5
                </h1>
                <p className="max-w-[600px] text-muted-foreground md:text-xl">
                  Efficiently managing and tracking dredging projects across DPWH Region V. Promoting transparency and progress.
                </p>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button asChild size="lg" className="bg-primary hover:bg-primary/90">
                    <Link href="/projects">View Public Projects</Link>
                  </Button>
                   <Button asChild size="lg" variant="secondary">
                    <Link href="/dashboard">Go to Dashboard</Link>
                  </Button>
                </div>
              </div>
              <div className="w-full max-w-2xl mx-auto">
                <Carousel className="rounded-xl shadow-2xl">
                  <CarouselContent>
                    {carouselItems.map((item, index) => (
                      <CarouselItem key={index}>
                        <Card className="border-0">
                          <CardContent className="relative aspect-[2/1] p-0">
                            <Image
                              src={item.src}
                              alt={item.alt}
                              fill
                              className="object-cover rounded-xl"
                              data-ai-hint={item['data-ai-hint']}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent rounded-xl" />
                            <div className="absolute bottom-0 p-6 text-white">
                              <h3 className="text-2xl font-bold font-headline">{item.title}</h3>
                              <p className="text-lg">{item.description}</p>
                            </div>
                          </CardContent>
                        </Card>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  <CarouselPrevious className="left-4" />
                  <CarouselNext className="right-4" />
                </Carousel>
              </div>
            </div>
          </div>
        </section>

        <section id="about" className="w-full py-12 md:py-24 bg-card">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">
                  About DPWH Region V
                </h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  The Department of Public Works and Highways (DPWH) Region V is dedicated to providing quality infrastructure projects that contribute to the nation&apos;s growth. Our mission is to ensure the safety and reliability of public works, including the vital maintenance of our region&apos;s waterways through systematic dredging operations.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
