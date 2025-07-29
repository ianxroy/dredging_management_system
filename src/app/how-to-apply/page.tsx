
'use client';

import React, { useRef, useEffect } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShieldCheck, UserCheck, FileText, Send, Mouse } from "lucide-react";
import Link from "next/link";
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const applicationSteps = [
    {
        icon: UserCheck,
        title: "Register as an LGU Representative",
        title_fil: "Magrehistro Bilang Kinatawan ng LGU",
        description: "Create an account and provide your official details. Your contact information is crucial for verification purposes, so please ensure it is accurate.",
        description_fil: "Gumawa ng account at ibigay ang iyong opisyal na mga detalye. Mahalaga ang iyong impormasyon sa pakikipag-ugnayan para sa beripikasyon, kaya't siguraduhing ito ay tama.",
        bgColor: '#000000',
    },
    {
        icon: ShieldCheck,
        title: "Wait for Admin Approval",
        title_fil: "Maghintay ng Pag-apruba mula sa Admin",
        description: "Our administrators will review your registration to verify your identity as an official LGU representative. You will be notified via email upon approval.",
        description_fil: "Susuriin ng aming mga administrator ang iyong rehistrasyon upang patunayan ang iyong pagkakakilanlan. Makakatanggap ka ng abiso sa email kapag naaprubahan na.",
        bgColor: '#000064',
    },
    {
        icon: FileText,
        title: "Submit a Project Request",
        title_fil: "Magsumite ng Hiling para sa Proyekto",
        description: "Once your account is approved, log in to your dashboard to submit a formal project request. You will need to upload a letter of request and site pictures.",
        description_fil: "Kapag aprubado na ang iyong account, mag-log in sa iyong dashboard upang magsumite ng pormal na hiling, kasama ang liham at mga larawan ng lugar.",
        bgColor: '#F03C00',
    },
    {
        icon: Send,
        title: "Track Your Request",
        title_fil: "Subaybayan ang Iyong Hiling",
        description: "After submission, you can track the status of your request directly from your LGU dashboard as it moves through the evaluation and approval process.",
        description_fil: "Pagkatapos magsumite, maaari mong subaybayan ang estado ng iyong hiling mula sa iyong LGU dashboard habang ito ay dumadaan sa proseso ng ebalwasyon at pag-apruba.",
        bgColor: '#FFFFFF',
    }
];

const AnimatedSection = ({ children, bgColor, className, stepNumber }: { children: React.ReactNode, bgColor: string, className?: string, stepNumber: number }) => (
    <section data-bg-color={bgColor} className={`scrolly-panel ${className}`}>
         <Card className="max-w-3xl w-full mx-auto bg-card/10 backdrop-blur-md border-white/20 text-inherit shadow-2xl">
             <CardContent className="p-8 md:p-12 text-left relative">
                 <div className="absolute top-4 right-4 text-8xl font-bold font-headline opacity-10 select-none z-0">{`0${stepNumber}`}</div>
                <div className="relative z-10">
                    {children}
                </div>
            </CardContent>
         </Card>
    </section>
);


export default function HowToApplyPage() {
    const mainRef = useRef<HTMLElement>(null);
    const sectionsRef = useRef<HTMLDivElement>(null);
    const backgroundRef = useRef<HTMLDivElement>(null);

     const { scrollYProgress } = useScroll({
        target: sectionsRef,
        offset: ['start start', 'end end']
    });
    const scaleX = useSpring(scrollYProgress, {
        stiffness: 100,
        damping: 30,
        restDelta: 0.001
    });

    useEffect(() => {
        const sections = gsap.utils.toArray<HTMLElement>('.scrolly-panel');
        if (sections.length === 0) return;

        const backgroundColors = sections.map(section => section.dataset.bgColor || '#FFFFFF');
        gsap.set(backgroundRef.current, { backgroundColor: backgroundColors[0] });

        const timeline = gsap.timeline({
            scrollTrigger: {
                trigger: sectionsRef.current,
                pin: true,
                scrub: 1,
                start: 'top top',
                end: () => `+=${(sections.length) * 100}%`,
                 onUpdate: (self) => {
                    const scrollIndicator = document.querySelector('.scroll-indicator');
                    if (scrollIndicator) {
                        gsap.to(scrollIndicator, { autoAlpha: self.progress > 0.02 ? 0 : 1, duration: 0.3 });
                    }
                }
            },
        });

        sections.forEach((section, i) => {
            timeline.fromTo(section, 
                { autoAlpha: 0, scale: 0.9 }, 
                { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'power2.inOut' }
            );
            
            if (i < sections.length - 1) {
                timeline.to(section, { duration: 1 });
            }
            
            if (i < sections.length - 1) {
                timeline.to(section, {
                    autoAlpha: 0,
                    scale: 0.9,
                    duration: 0.5,
                    ease: 'power2.inOut'
                });

                timeline.to(backgroundRef.current, {
                    backgroundColor: backgroundColors[i + 1],
                    duration: 1,
                    ease: 'power1.inOut'
                }, "-=0.5");
            }
        });

        return () => {
            ScrollTrigger.getAll().forEach(trigger => trigger.kill());
        };
    }, []);

    return (
        <div className="flex flex-col min-h-screen bg-transparent">
            <Header />
            <motion.div
                className="fixed top-0 left-0 right-0 h-1.5 bg-primary origin-left z-50"
                style={{ scaleX }}
            />
            <main ref={mainRef} className="flex-grow">
                <div ref={backgroundRef} className="scrolly-background"></div>
                <div ref={sectionsRef} className="scrolly-container">
                    {applicationSteps.map((step, index) => (
                         <AnimatedSection 
                            key={index}
                            stepNumber={index + 1}
                            bgColor={step.bgColor} 
                            className={step.bgColor === '#FFFFFF' ? 'text-black' : 'text-white'}
                        >
                            <div className="container px-4 md:px-6">
                                <step.icon className="h-16 w-16 mb-6" />
                                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-headline">{step.title}</h2>
                                <h3 className="text-xl sm:text-2xl font-semibold opacity-80 mt-2">{step.title_fil}</h3>
                                <p className="mt-6 text-md sm:text-lg opacity-90">{step.description}</p>
                                <p className="text-md sm:text-lg mt-2 opacity-70 italic">{step.description_fil}</p>
                                {index === applicationSteps.length - 1 && (
                                    <Button size="lg" asChild className="mt-12 bg-primary hover:bg-primary/90 text-primary-foreground">
                                        <Link href="/register">Register Now to Begin</Link>
                                    </Button>
                                )}
                            </div>
                        </AnimatedSection>
                    ))}
                </div>
                 <div className="scroll-indicator fixed bottom-10 left-1/2 -translate-x-1/2 text-white z-50 flex flex-col items-center gap-2 pointer-events-none">
                    <span className="text-sm font-semibold tracking-widest">SCROLL</span>
                    <Mouse className="h-8 w-8 animate-bounce" />
                </div>
            </main>
            <Footer />
        </div>
    );
}
