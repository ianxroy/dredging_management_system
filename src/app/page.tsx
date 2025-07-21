
import { Header } from '@/components/header';
import { getCarouselItems, getEquipment } from '@/app/actions';
import { MediaCarousel } from '@/components/media-carousel';
import { Footer } from '@/components/footer';
import { EquipmentCarousel } from '@/components/equipment-carousel';
import { AnimatedSection } from '@/components/animated-section';


export default async function Home() {
  const carouselItems = await getCarouselItems();
  const equipmentList = await getEquipment();

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-grow">
        <section className="w-full relative text-primary-foreground bg-gradient-to-b from-primary to-orange-custom">
          <div className="absolute inset-0 bg-gradient-radial from-transparent via-transparent to-black/40" />
          
          {/* Carousel Section */}
          <div className="relative z-10 min-h-[calc(100vh-80px)] flex flex-col items-center justify-center p-4 md:p-8 overflow-hidden">
              {carouselItems.length > 0 ? (
                <MediaCarousel items={carouselItems} />
              ) : (
                <div className="text-center">
                    <h2 className="text-2xl font-bold">Welcome to Dredging Management System</h2>
                    <p className="text-muted-foreground">Carousel content is not configured yet.</p>
                </div>
              )}
          </div>
          
          {/* Equipment Section */}
          <div id="equipment" className="relative z-10 w-full py-12 md:py-24 lg:py-32">
            <AnimatedSection>
              <div className="container px-4 md:px-6">
                  <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                      <div className="inline-block rounded-lg bg-orange-custom/20 px-3 py-1 text-sm text-white font-semibold">Our Fleet</div>
                      <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline text-white">
                          State-of-the-Art Equipment
                      </h2>
                      <p className="max-w-[900px] text-white/80 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                          We utilize a modern fleet of specialized machinery to ensure efficient and effective dredging operations.
                      </p>
                  </div>
                   <EquipmentCarousel equipmentList={equipmentList} />
              </div>
            </AnimatedSection>
          </div>
        </section>


        <section id="about" className="w-full py-12 md:py-16">
          <AnimatedSection>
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
          </AnimatedSection>
        </section>
      </main>
      <Footer />
    </div>
  );
}
