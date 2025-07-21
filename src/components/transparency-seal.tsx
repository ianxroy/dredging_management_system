
'use client';

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "./ui/button";
import Image from "next/image";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { CheckCircle, Mail, Phone } from "lucide-react";
import { ScrollArea } from "./ui/scroll-area";

const transparencyItems = [
    "The agency's mandates and functions, names of its officials with their position and designation, and contact information",
    "Approved budgets and corresponding targets, immediately upon approval of this Act",
    "Modifications made pursuant to the general and special provisions in this Act",
    "Annual procurement plan/s and contracts awarded with the winning supplier, contractor or consultant",
    "Major activities or projects and their target beneficiaries",
    "Status of implementation, evaluation or assessment reports of said programs or projects",
    "Budget and Financial Accountability Reports",
    "Updated People's Freedom of Information (FOI) Manual signed by head of agency, Updated One-Page FOI Manual and Agency FOI Reports",
    "Annual reports on the status of income authorized by law to be retained or used and be deposited outside of the National Treasury"
];

const ContactPerson = ({ name, title, contact, email }: { name: string, title: string, contact?: string, email: string }) => (
    <div>
        <h4 className="font-bold">{name}</h4>
        <p className="text-sm text-muted-foreground">{title}</p>
        <div className="mt-2 space-y-1 text-sm">
            {contact && (
                 <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{contact}</span>
                </div>
            )}
            <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <a href={`mailto:${email}`} className="hover:underline">{email}</a>
            </div>
        </div>
    </div>
);


export function TransparencySeal() {
    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="ghost" className="fixed bottom-4 right-4 h-20 w-20 rounded-full shadow-lg z-50 p-0 hover:bg-background/80">
                    <Image 
                        src="/images/transparency-seal.png" 
                        alt="Transparency Seal"
                        width={64}
                        height={64}
                        className="drop-shadow-lg"
                    />
                </Button>
            </SheetTrigger>
            <SheetContent className="w-full sm:max-w-2xl p-0">
                <ScrollArea className="h-full">
                    <div className="p-6 space-y-6">
                        <SheetHeader className="text-left">
                            <SheetTitle className="font-headline text-2xl">Transparency Seal</SheetTitle>
                            <SheetDescription>
                                A pearl buried inside a tightly-shut shell is practically worthless. Government information is a pearl, meant to be shared with the public in order to maximize its inherent value.
                            </SheetDescription>
                        </SheetHeader>
                        
                        <Card>
                            <CardHeader>
                                <CardTitle>Legal Basis</CardTitle>
                                <CardDescription>
                                    Pursuant to Sec.103 of R.A.11975 (General Appropriations Act FY 2024), all agencies of the government shall maintain a Transparency Seal to be posted on their websites.
                                </CardDescription>
                            </CardHeader>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Mandatory Disclosures</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <ul className="space-y-3">
                                    {transparencyItems.map((item, index) => (
                                        <li key={index} className="flex items-start gap-3">
                                            <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                                            <span className="text-sm text-muted-foreground">{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                        
                        <Card>
                            <CardHeader>
                                <CardTitle>Contact Information</CardTitle>
                                <CardDescription>Regional Office V, Old Airport Road, Brgy. 40-Cruzada, Legazpi City, Philippines</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                               <ContactPerson 
                                    name="RD VIRGILIO C. EDUARTE"
                                    title="Regional Director"
                                    contact="(052) 482-0395"
                                    email="eduarte.virgilio@dpwh.gov.ph"
                                />
                                <ContactPerson 
                                    name="ARD BRIGILDO M. FABIA"
                                    title="Asst. Regional Director"
                                    contact="(052) 481-2093"
                                    email="fabia.brigildo@dpwh.gov.ph"
                                />
                            </CardContent>
                        </Card>
                    </div>
                </ScrollArea>
            </SheetContent>
        </Sheet>
    )
}
