
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, Mail, Phone } from "lucide-react";
import Image from "next/image";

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


export default function TransparencyPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-16 animate-fade-in">
              <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl font-headline">
                Transparency Seal
              </h1>
              <p className="max-w-[800px] text-muted-foreground md:text-xl">
                 A pearl buried inside a tightly-shut shell is practically worthless. Government information is a pearl, meant to be shared with the public in order to maximize its inherent value.
              </p>
            </div>

            <div className="grid gap-12 lg:grid-cols-5">
                <div className="lg:col-span-3 space-y-8">
                    <Card className="animate-fade-in [animation-delay:200ms]">
                        <CardHeader>
                            <CardTitle className="font-headline">Mandatory Disclosures</CardTitle>
                             <CardDescription>
                                Pursuant to Sec.103 of R.A.11975 (General Appropriations Act FY 2024), all agencies of the government shall maintain a Transparency Seal to be posted on their websites.
                            </CardDescription>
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
                </div>
                <div className="lg:col-span-2">
                    <div className="sticky top-24 space-y-8 animate-fade-in [animation-delay:400ms]">
                        <div className="flex justify-center">
                            <Image 
                                src="/images/transparency-seal.png" 
                                alt="Transparency Seal"
                                width={200}
                                height={200}
                                className="drop-shadow-lg"
                            />
                        </div>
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
                                <Separator />
                                <ContactPerson 
                                    name="ARD BRIGILDO M. FABIA"
                                    title="Asst. Regional Director"
                                    contact="(052) 481-2093"
                                    email="fabia.brigildo@dpwh.gov.ph"
                                />
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
