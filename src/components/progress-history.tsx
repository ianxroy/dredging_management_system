
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Project, User } from "@/lib/types";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { Calendar, Droplets, Fuel, Gauge, Package, Tractor, Wrench, ChevronDown, Paperclip } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./ui/collapsible";
import { cn } from "@/lib/utils";
import React from 'react';
import Link from "next/link";

interface ProgressHistoryProps {
  project: Project;
  userMap: Map<string, User>;
}

const getBadgeVariant = (status?: string): "destructive" | "secondary" | "default" | "outline" => {
  switch (status) {
    case 'Completed':
      return 'secondary';
    case 'Cancelled':
    case 'Rejected':
    case 'Not feasible':
      return 'destructive';
    case 'Ongoing Operation':
      return 'default';
    default:
      return 'outline';
  }
};

const DetailRow = ({ label, value, unit = '' }: { label: string, value: React.ReactNode, unit?: string }) => {
    if (value === null || value === undefined || value === '' || value === '00:00' || value === 0) return null;
    return (
        <div className="flex justify-between items-center text-sm py-1">
            <span className="text-muted-foreground">{label}</span>
            <span className="font-medium text-right">{String(value)}{unit}</span>
        </div>
    );
}

const Section = ({ title, Icon, children }: {title: string, Icon: React.ElementType, children: React.ReactNode}) => {
    const childArray = React.Children.toArray(children).filter(Boolean);
    if (childArray.length === 0) {
        return null;
    }
    return (
        <div className="space-y-2">
            <h4 className="font-semibold flex items-center gap-2 text-muted-foreground"><Icon className="h-4 w-4"/> {title}</h4>
            <div className="pl-6 space-y-1 border-l-2 ml-2">
                {childArray}
            </div>
        </div>
    );
};


export function ProgressHistory({ project, userMap }: ProgressHistoryProps) {
  const sortedUpdates = [...(project.progressUpdates || [])].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Progress History</CardTitle>
        <CardDescription>
          Recent updates for {project.name}. Click an entry to expand or collapse.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {sortedUpdates.map((update, index) => {
            const author = userMap.get(update.authorId);
            const authorInitials = author?.name.split(' ').map(n => n[0]).join('') || 'U';
            const isOperational = update.remarkCategory === 'Operational';

            return (
            <Collapsible key={update.id} defaultOpen={index === 0} className={cn(
                "p-4 border-l-4 rounded-lg bg-card transition-colors",
                 getBadgeVariant(update.remarkSubCategory) === 'default' ? "border-primary" : "border-muted"
            )}>
                <CollapsibleTrigger className="w-full">
                    <div className="flex items-start justify-between group">
                        <div className="flex items-center gap-3 text-left">
                            <Avatar className="h-10 w-10">
                                <AvatarImage src={author?.avatar} />
                                <AvatarFallback>{authorInitials}</AvatarFallback>
                            </Avatar>
                            <div>
                                 <p className="font-semibold">
                                    {update.activitiesPerformed}
                                </p>
                                 <time className="text-sm text-muted-foreground">
                                    {new Date(update.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                </time>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                         <Badge variant={getBadgeVariant(update.remarkSubCategory)}>{update.remarkSubCategory}</Badge>
                         <ChevronDown className="h-5 w-5 transition-transform duration-300 group-data-[state=open]:rotate-180" />
                        </div>
                    </div>
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-4 pt-4">
                  <Separator />
                  
                  {isOperational ? (
                     <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-4">
                        <Section Icon={Tractor} title="Dredging Operations">
                            <DetailRow label="Dredging Hours" value={update.dredgingHours} />
                            <DetailRow label="Hour Meter Reading" value={update.hourMeterReading?.toLocaleString()} />
                            <DetailRow label="Volume Dredged" value={update.volumeDredged?.toLocaleString()} unit=" m³" />
                        </Section>
                        
                        <Section Icon={Wrench} title="Cut Dimensions">
                            <DetailRow label="Depth" value={update.cutDepth?.toLocaleString()} unit=" m"/>
                            <DetailRow label="Advance" value={update.cutAdvance?.toLocaleString()} unit=" m"/>
                            <DetailRow label="Width" value={update.cutWidth?.toLocaleString()} unit=" m"/>
                        </Section>

                        <Section Icon={Fuel} title="Fuel Consumption">
                            <DetailRow label="Dredge" value={update.fuelConsumedDredge?.toLocaleString()} unit=" L" />
                            <DetailRow label="Support" value={update.fuelConsumedSupport?.toLocaleString()} unit=" L" />
                            <DetailRow label="Cost" value={update.fuelCost ? `₱${update.fuelCost?.toLocaleString()}`: null} />
                        </Section>

                        <Section Icon={Droplets} title="Fuel Logistics">
                            <DetailRow label="Issuance No." value={update.fuelIssuanceNo} />
                            <DetailRow label="Litres Issued" value={update.fuelIssuanceLitres?.toLocaleString()} unit=" L" />
                            <DetailRow label="Balance In Stock" value={update.fuelBalanceInStock?.toLocaleString()} unit=" L"/>
                            <DetailRow label="Total Stock" value={update.fuelTotalStock?.toLocaleString()} unit=" L"/>
                        </Section>
                     </div>
                  ) : (
                    update.attachmentUrl && (
                        <div className="flex items-center gap-2">
                           <Paperclip className="h-4 w-4 text-muted-foreground" />
                           <Link href={update.attachmentUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">
                             View Attached Document
                           </Link>
                        </div>
                    )
                  )}


                 {update.materials && update.materials.length > 0 && (
                     <>
                        <Separator />
                        <div className="space-y-3">
                            <h4 className="font-semibold flex items-center gap-2 text-muted-foreground"><Package className="h-4 w-4"/> Materials Supplied</h4>
                            <div className="text-sm space-y-2 pl-6 ml-2 border-l-2">
                            {update.materials.map(mat => (
                                <div key={mat.id} className="grid grid-cols-1 md:grid-cols-4 gap-x-4 gap-y-1 p-2 bg-muted/30 rounded-md">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="h-4 w-4 text-muted-foreground" />
                                        <span className="font-medium">{new Date(mat.dateDelivered).toLocaleDateString()}</span>
                                    </div>
                                    <span className="col-span-2 text-foreground">{mat.description}</span>
                                    <span className="text-muted-foreground">{mat.quantity} {mat.unit}</span>
                                    <span className="text-right font-semibold text-primary">₱{mat.cost?.toLocaleString()}</span>
                                </div>
                            ))}
                            </div>
                        </div>
                     </>
                 )}
              </CollapsibleContent>
            </Collapsible>
            );
          })}
           {sortedUpdates.length === 0 && (
              <div className="text-center text-muted-foreground py-10">
                No progress updates have been logged yet.
              </div>
            )}
        </div>
      </CardContent>
    </Card>
  );
}
