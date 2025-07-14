import { Header } from '@/components/header';
import { getCarouselItems } from '@/app/actions';
import { MediaCarousel } from '@/components/media-carousel';

export default async function Home() {
  const carouselItems = await getCarouselItems();

  return (
    <div className="flex flex-col min-h-screen bg-black">
      <Header />
      <main className="flex-grow flex flex-col items-center justify-center p-4 md:p-8 overflow-hidden">
        {carouselItems.length > 0 ? (
          <MediaCarousel items={carouselItems} />
        ) : (
          <div className="text-center">
            <h2 className="text-2xl font-bold text-white">Welcome to DredgeTrack R5</h2>
            <p className="text-muted-foreground">Carousel content is not configured yet. Please set it up in the admin dashboard.</p>
          </div>
        )}
      </main>
      <div id="about" className="w-full py-12 md:py-16 bg-background">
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
