
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";

export default function AccomplishmentPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
              <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl font-headline">
                Accomplishment Report
              </h1>
              <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                Review the latest accomplishment reports from DPWH Region V.
              </p>
            </div>
            <div className="aspect-[8.5/11] w-full max-w-4xl mx-auto rounded-lg overflow-hidden border shadow-lg">
              <iframe
                src="https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                title="DPWH Accomplishment Report"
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
