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
import { Calendar, Clock, Droplets, Fuel, Gauge, Package, Tractor, Wrench } from "lucide-react";

interface ProgressHistoryProps {
  project: Project;
  userMap: Map<string, User>;
}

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
          Recent updates for {project.name}.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {sortedUpdates.map((update) => {
            const author = userMap.get(update.authorId);
            const authorInitials = author?.name.split(' ').map(n => n[0]).join('') || 'U';
            const isStatusOnlyUpdate = update.activitiesPerformed === `Status changed to: ${update.remarkSubCategory}`;

            return (
              <div key={update.id} className="flex flex-col gap-4 p-4 border rounded-lg bg-card">
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                            <AvatarImage src={author?.avatar} />
                            <AvatarFallback>{authorInitials}</AvatarFallback>
                        </Avatar>
                        <div>
                             <p className="font-semibold">
                                {author?.name || 'Unknown User'}
                            </p>
                             <time className="text-sm text-muted-foreground">
                                {new Date(update.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                            </time>
                        </div>
                    </div>
                     <Badge variant={update.remarkSubCategory === 'Completed' ? "secondary" : "default"}>{update.remarkSubCategory}</Badge>
                </div>
                
                 <div className="text-sm text-foreground p-3 bg-muted/50 rounded-md border text-center">
                    <p className="font-medium">{update.activitiesPerformed || update.notes}</p>
                 </div>

                 {!isStatusOnlyUpdate && (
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
                                    <span className="text-right font-semibold text-primary">₱{mat.cost.toLocaleString()}</span>
                                </div>
                            ))}
                            </div>
                        </div>
                     </>
                 )}
              </div>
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
