
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";

export default function RoadBridgeInfoPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
              <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl font-headline">
                Road & Bridge Information
              </h1>
              <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                Explore an interactive portfolio of DPWH road and bridge projects across the nation.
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
        </section>
      </main>
      <Footer />
    </div>
  );
}
