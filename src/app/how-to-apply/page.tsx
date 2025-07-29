
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShieldCheck, UserCheck, FileText, Send } from "lucide-react";
import Link from "next/link";

const applicationSteps = [
    {
        icon: UserCheck,
        title: "Register as an LGU Representative",
        title_fil: "Magrehistro Bilang Kinatawan ng LGU",
        description: "Create an account and provide your official details. Your contact information is crucial for verification purposes, so please ensure it is accurate.",
        description_fil: "Gumawa ng account at ibigay ang iyong opisyal na mga detalye. Mahalaga ang iyong impormasyon sa pakikipag-ugnayan para sa beripikasyon, kaya't siguraduhing ito ay tama."
    },
    {
        icon: ShieldCheck,
        title: "Wait for Admin Approval",
        title_fil: "Maghintay ng Pag-apruba mula sa Admin",
        description: "Our administrators will review your registration to verify your identity as an official LGU representative. You will be notified via email upon approval.",
        description_fil: "Susuriin ng aming mga administrator ang iyong rehistrasyon upang patunayan ang iyong pagkakakilanlan. Makakatanggap ka ng abiso sa email kapag naaprubahan na."
    },
    {
        icon: FileText,
        title: "Submit a Project Request",
        title_fil: "Magsumite ng Hiling para sa Proyekto",
        description: "Once your account is approved, log in to your dashboard to submit a formal project request. You will need to upload a letter of request and site pictures.",
        description_fil: "Kapag aprubado na ang iyong account, mag-log in sa iyong dashboard upang magsumite ng pormal na hiling, kasama ang liham at mga larawan ng lugar."
    },
    {
        icon: Send,
        title: "Track Your Request",
        title_fil: "Subaybayan ang Iyong Hiling",
        description: "After submission, you can track the status of your request directly from your LGU dashboard as it moves through the evaluation and approval process.",
        description_fil: "Pagkatapos magsumite, maaari mong subaybayan ang estado ng iyong hiling mula sa iyong LGU dashboard habang ito ay dumadaan sa proseso ng ebalwasyon at pag-apruba."
    }
];

export default function HowToApplyPage() {
  return (
    <div className="flex flex-col min-h-screen bg-muted">
      <Header />
      <main className="flex-grow">
        <section id="how-to-apply" className="w-full py-12 md:py-24 lg:py-32">
            <div className="container px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                    <div className="inline-block rounded-lg bg-background px-3 py-1 text-sm font-semibold">Get Started</div>
                    <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">
                        How to Request Our Services
                    </h1>
                    <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                       A simple, transparent process for Local Government Units to request dredging projects.
                    </p>
                </div>
                
                <div className="relative max-w-4xl mx-auto">
                    {/* Vertical line */}
                    <div className="absolute left-8 top-8 bottom-8 w-0.5 bg-border -z-10 hidden md:block"></div>

                    <div className="space-y-12">
                        {applicationSteps.map((step, index) => (
                            <div key={index} className="flex flex-col md:flex-row items-start gap-6 md:gap-8">
                                <div className="flex items-center gap-4">
                                     <div className="flex-shrink-0 bg-primary text-primary-foreground h-16 w-16 rounded-full flex items-center justify-center border-4 border-background shadow-md">
                                        <span className="text-2xl font-bold">{index + 1}</span>
                                    </div>
                                    <div className="md:hidden">
                                        <h2 className="text-xl font-bold font-headline">{step.title}</h2>
                                        <h3 className="text-lg font-semibold text-muted-foreground">{step.title_fil}</h3>
                                    </div>
                                </div>
                                <Card className="w-full">
                                    <CardHeader className="md:hidden">
                                    </CardHeader>
                                    <CardContent className="p-6">
                                        <div className="hidden md:block mb-4">
                                            <h2 className="text-xl font-bold font-headline">{step.title}</h2>
                                            <h3 className="text-lg font-semibold text-muted-foreground">{step.title_fil}</h3>
                                        </div>
                                        <p className="text-sm text-muted-foreground">{step.description}</p>
                                        <p className="text-sm mt-2 text-muted-foreground/80 italic">{step.description_fil}</p>
                                    </CardContent>
                                </Card>
                            </div>
                        ))}
                    </div>
                </div>


                <div className="text-center mt-16">
                     <Button size="lg" asChild>
                        <Link href="/register">Register Now to Begin</Link>
                    </Button>
                </div>

            </div>
         </section>
      </main>
      <Footer />
    </div>
  );
}
