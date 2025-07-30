
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Code, Heart, Layers, Bot } from "lucide-react";

const technologies = [
    { name: "React", description: "A JavaScript library for building user interfaces.", link: "https://react.dev/" },
    { name: "Next.js", description: "The React Framework for building full-stack web applications.", link: "https://nextjs.org/" },
    { name: "Tailwind CSS", description: "A utility-first CSS framework for rapid UI development.", link: "https://tailwindcss.com/" },
    { name: "Shadcn/UI", description: "A collection of re-usable components built using Radix UI and Tailwind CSS.", link: "https://ui.shadcn.com/" },
    { name: "Firebase", description: "A comprehensive platform for building web and mobile applications, used here for authentication and database.", link: "https://firebase.google.com/" },
    { name: "Genkit", description: "An open source framework from Google to build, deploy, and monitor production-grade AI-powered features.", link: "https://firebase.google.com/docs/genkit"},
    { name: "Lucide", description: "A beautiful and consistent open-source icon set.", link: "https://lucide.dev/" },
    { name: "Framer Motion", description: "A production-ready motion library for React.", link: "https://www.framer.com/motion/" },
    { name: "GSAP", description: "A robust JavaScript library for creating high-performance animations.", link: "https://gsap.com/" },
    { name: "Swiper.js", description: "The most modern mobile touch slider with hardware accelerated transitions.", link: "https://swiperjs.com/" },
];

export default function CreditsPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
              <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl font-headline">
                Credits & Attributions
              </h1>
              <p className="max-w-[700px] text-muted-foreground md:text-xl">
                This project was brought to life by a dedicated developer and the power of open-source technology.
              </p>
            </div>
            
            <div className="max-w-4xl mx-auto space-y-12">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                           <Heart className="text-primary" />
                           <span>Developed By</span>
                        </CardTitle>
                        <CardDescription>
                            This application was designed and developed by a passionate software engineer.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <a 
                            href="https://hanteck.online/" 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="text-lg font-semibold text-primary hover:underline"
                        >
                            hanteck.online
                        </a>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                            <Layers />
                           <span>Powered By</span>
                        </CardTitle>
                         <CardDescription>
                            This application is built on the shoulders of giants. We extend our gratitude to the developers and communities behind these amazing open-source projects.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                       <ul className="space-y-4">
                            {technologies.map((tech, index) => (
                                <li key={tech.name}>
                                    <a href={tech.link} target="_blank" rel="noopener noreferrer" className="font-semibold hover:underline">{tech.name}</a>
                                    <p className="text-sm text-muted-foreground">{tech.description}</p>
                                </li>
                            ))}
                       </ul>
                    </CardContent>
                </Card>
            </div>

          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
