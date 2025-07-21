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

        <section id="equipment" className="w-full py-12 md:py-24 lg:py-32 bg-card">
          <AnimatedSection>
            <div className="container px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                    <div className="inline-block rounded-lg bg-primary/10 px-3 py-1 text-sm text-primary font-semibold">Our Fleet</div>
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">
                        State-of-the-Art Equipment
                    </h2>
                    <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                        We utilize a modern fleet of specialized machinery to ensure efficient and effective dredging operations.
                    </p>
                </div>
                 <EquipmentCarousel equipmentList={equipmentList} />
            </div>
          </AnimatedSection>
        </section>

        <section id="map" className="w-full py-12 md:py-24 lg:py-32">
          <AnimatedSection>
            <div className="container px-4 md:px-6">
              <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                <div className="inline-block rounded-lg bg-primary/10 px-3 py-1 text-sm text-primary font-semibold">Interactive Map</div>
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">
                  Nationwide Project Portfolio
                </h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Explore DPWH projects across the country with this interactive map.
                </p>
              </div>
              <div className="aspect-video w-full max-w-6xl mx-auto rounded-lg overflow-hidden border shadow-lg">
                <iframe
                  src="https://dpwh.maps.arcgis.com/apps/instant/portfolio/index.html?appid=4e07d41a7b4b47a4a08e03caa8b3eafa"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  title="DPWH Projects ArcGIS Map"
                  loading="lazy"
                ></iframe>
              </div>
            </div>
          </AnimatedSection>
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
