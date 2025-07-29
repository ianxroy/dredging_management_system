
'use client';

import React, { useRef, useEffect } from 'react';
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShieldCheck, UserCheck, FileText, Send, Construction } from "lucide-react";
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


const AnimatedSection = ({ children, bgColor, className }: { children: React.ReactNode, bgColor: string, className?: string }) => (
    <section data-bg-color={bgColor} className={`scrolly-panel text-white ${className}`}>
        {children}
    </section>
);


export default function HowToApplyPage() {
    const mainRef = useRef<HTMLElement>(null);
    const sectionsRef = useRef<HTMLDivElement>(null);
    const backgroundRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const sections = gsap.utils.toArray<HTMLElement>('.scrolly-panel');
        const backgroundColors = sections.map(section => section.dataset.bgColor || '#FFFFFF');
        gsap.set(backgroundRef.current, { backgroundColor: backgroundColors[0] });

        const timeline = gsap.timeline({
            scrollTrigger: {
                trigger: sectionsRef.current,
                pin: true,
                scrub: 1,
                start: 'top top',
                end: () => `+=${(sections.length - 1) * 100}%`,
            },
        });

        sections.forEach((section, i) => {
            if (i > 0) {
                timeline.fromTo(section, 
                    { yPercent: 0, scale: 0.8, opacity: 0 }, 
                    { yPercent: 0, scale: 1, opacity: 1, duration: 1 },
                    `section-${i}`
                );
            }
            
            if (i < sections.length - 1) {
                timeline.to(section, {
                    scale: 0.8,
                    opacity: 0,
                    yPercent: -20, // Move up slightly
                    duration: 1
                }, `section-${i + 1}`);

                timeline.to(backgroundRef.current, {
                    backgroundColor: backgroundColors[i + 1],
                    duration: 1
                }, `section-${i + 1}`);
            }
        });

        return () => {
            ScrollTrigger.getAll().forEach(trigger => trigger.kill());
        };
    }, []);

    return (
        <div className="flex flex-col min-h-screen bg-transparent">
            <Header />
            <main ref={mainRef} className="flex-grow">
                <div ref={backgroundRef} className="scrolly-background"></div>
                <div ref={sectionsRef} className="scrolly-container">
                    {applicationSteps.map((step, index) => (
                         <AnimatedSection key={index} bgColor={step.bgColor} className={step.bgColor === '#FFFFFF' ? 'text-black' : 'text-white'}>
                            <div className="container px-4 md:px-6 text-center max-w-3xl">
                                <step.icon className="h-16 w-16 mx-auto mb-6" />
                                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-headline">{step.title}</h2>
                                <h3 className="text-xl sm:text-2xl font-semibold opacity-80 mt-2">{step.title_fil}</h3>
                                <p className="mt-6 text-md sm:text-lg opacity-90">{step.description}</p>
                                <p className="text-md sm:text-lg mt-2 opacity-70 italic">{step.description_fil}</p>
                                {index === applicationSteps.length - 1 && (
                                    <Button size="lg" asChild className="mt-12 bg-primary hover:bg-primary/90">
                                        <Link href="/register">Register Now to Begin</Link>
                                    </Button>
                                )}
                            </div>
                        </AnimatedSection>
                    ))}
                </div>
            </main>
            <Footer />
        </div>
    );
}
