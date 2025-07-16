import { Header } from '@/components/header';
import { getCarouselItems, getEquipment } from '@/app/actions';
import { MediaCarousel } from '@/components/media-carousel';
import { EquipmentCard } from '@/components/equipment-card';
import { Footer } from '@/components/footer';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import Autoplay from "embla-carousel-autoplay"


export default async function Home() {
  const carouselItems = await getCarouselItems();
  const equipmentList = await getEquipment();

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-grow">
        <section className="w-full min-h-[calc(100vh-80px)] flex flex-col items-center justify-center p-4 md:p-8 overflow-hidden">
            {carouselItems.length > 0 ? (
            <MediaCarousel items={carouselItems} />
            ) : (
            <div className="text-center">
                <h2 className="text-2xl font-bold">Welcome to Dredging Management System</h2>
                <p className="text-muted-foreground">Carousel content is not configured yet.</p>
            </div>
            )}
        </section>

        <section id="equipment" className="w-full py-12 md:py-24 lg:py-32 bg-chart-5/10">
            <div className="container px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                    <div className="inline-block rounded-lg bg-chart-5/20 px-3 py-1 text-sm text-chart-5 font-semibold">Our Fleet</div>
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">
                        State-of-the-Art Equipment
                    </h2>
                    <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                        We utilize a modern fleet of specialized machinery to ensure efficient and effective dredging operations.
                    </p>
                </div>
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
            </div>
        </section>

        <section id="about" className="w-full py-12 md:py-16">
            <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">
                    Our Mission
                </h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed">
                    Ensuring river channels are maintained and cleared to mitigate flooding and protect lives.
                </p>
            </div>
            </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
