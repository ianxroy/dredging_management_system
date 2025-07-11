import Image from 'next/image';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Card, CardContent } from '@/components/ui/card';
import { Header } from '@/components/header';
import { getCarouselItems } from '@/app/actions';

export default async function Home() {
  const carouselItems = await getCarouselItems();

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-grow flex flex-col items-center justify-center p-4 md:p-8">
        {carouselItems.length > 0 ? (
           <Carousel
            opts={{
              align: "center",
              loop: true,
            }}
            className="w-full h-full max-w-6xl flex-grow"
          >
            <CarouselContent className="h-full -ml-4">
              {carouselItems.map((item, index) => (
                <CarouselItem key={item.id || index} className="pl-4 basis-full md:basis-1/2 lg:basis-2/5">
                  <div className="p-1 h-full">
                    <Card className="border-0 h-full overflow-hidden">
                      <CardContent className="relative flex h-full items-end justify-center p-0">
                        {item.mediaType === 'video' ? (
                          <video
                            src={item.src}
                            loop
                            autoPlay
                            muted
                            playsInline
                            className="absolute top-0 left-0 w-full h-full object-cover"
                          />
                        ) : (
                          <Image
                            src={item.src}
                            alt={item.alt}
                            fill
                            className="object-cover"
                            data-ai-hint={item['data-ai-hint']}
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 40vw"
                            priority={index === 0} // Prioritize loading the first image
                          />
                        )}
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
            <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 z-10" />
            <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 z-10" />
          </Carousel>
        ) : (
          <div className="text-center">
            <h2 className="text-2xl font-bold">Welcome to DredgeTrack R5</h2>
            <p className="text-muted-foreground">Carousel content is not configured yet. Please set it up in the admin dashboard.</p>
          </div>
        )}
      </main>
      <div id="about" className="w-full py-12 md:py-16">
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
    </div>
  );
}
