
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CheckCircle } from "lucide-react";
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

export default function TransparencyPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
              <Image 
                src="/images/transparency-seal.png" 
                alt="Transparency Seal"
                width={150}
                height={150}
              />
              <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl font-headline">
                Transparency Seal
              </h1>
              <p className="max-w-[700px] text-muted-foreground md:text-xl">
                DPWH Region V's commitment to transparency and accountability.
              </p>
            </div>

            <div className="grid gap-12 lg:grid-cols-5">
                <div className="lg:col-span-3 space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle className="font-headline">Legal Basis</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">
                                Pursuant to Sec.103 of R.A.11975 (General Appropriations Act FY 2024). To enhance transparency and enforce accountability, all agencies of the government shall maintain a Transparency Seal to be posted on their websites. The Transparency Seal shall contain the following:
                            </p>
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader>
                            <CardTitle className="font-headline">Symbolism</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 text-muted-foreground">
                            <p>
                                A pearl buried inside a tightly-shut shell is practically worthless. Government information is a pearl, meant to be shared with the public in order to maximize its inherent value.
                            </p>
                            <p>
                                The Transparency Seal, depicted by a pearl shining out of an open shell, is a symbol of a policy shift towards openness in access to government information. On the one hand, it hopes to inspire Filipinos in the civil service to be more open to citizen engagement; on the other, to invite the Filipino citizenry to exercise their right to participate in governance.
                            </p>
                             <p>
                                This initiative is envisioned as a step in the right direction towards solidifying the position of the Philippines as the Pearl of the Orient – a shining example for democratic virtue in the region.
                            </p>
                        </CardContent>
                    </Card>
                </div>
                <div className="lg:col-span-2">
                    <Card className="sticky top-24">
                        <CardHeader>
                            <CardTitle>Mandatory Disclosures</CardTitle>
                            <CardDescription>DPWH compliance with Sec. 103 of R.A. No. 11975</CardDescription>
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
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
