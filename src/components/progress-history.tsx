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

interface ProgressHistoryProps {
  project: Project;
  userMap: Map<string, User>;
}

const DetailRow = ({ label, value, unit = '' }: { label: string, value: React.ReactNode, unit?: string }) => {
    if (value === null || value === undefined || value === '') return null;
    return (
        <div className="flex justify-between">
            <span className="text-muted-foreground">{label}:</span>
            <span className="font-medium text-right">{value}{unit}</span>
        </div>
    );
}

export function ProgressHistory({ project, userMap }: ProgressHistoryProps) {
  const sortedUpdates = [...project.progressUpdates].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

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

            return (
              <div key={update.id} className="flex flex-col gap-4 p-4 border rounded-lg">
                <div className="flex items-center justify-between">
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
                
                <Separator/>
                
                 <p className="text-sm text-foreground p-3 bg-muted/50 rounded-md border">
                    {update.activitiesPerformed || update.notes}
                  </p>
                
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3 text-sm">
                    <DetailRow label="Dredging Hours" value={update.dredgingHours} />
                    <DetailRow label="Hour Meter Reading" value={update.hourMeterReading?.toLocaleString()} />
                    <DetailRow label="Volume Dredged" value={update.volumeDredged?.toLocaleString()} unit=" m³" />
                    
                    <DetailRow label="Cut Depth" value={update.cutDepth?.toLocaleString()} unit=" m"/>
                    <DetailRow label="Cut Advance" value={update.cutAdvance?.toLocaleString()} unit=" m"/>
                    <DetailRow label="Cut Width" value={update.cutWidth?.toLocaleString()} unit=" m"/>

                    <DetailRow label="Fuel - Dredge" value={update.fuelConsumedDredge?.toLocaleString()} unit=" L" />
                    <DetailRow label="Fuel - Support" value={update.fuelConsumedSupport?.toLocaleString()} unit=" L" />
                    <DetailRow label="Fuel Cost" value={update.fuelCost ? `₱${update.fuelCost?.toLocaleString()}`: 'N/A'} />

                    <DetailRow label="Fuel Issuance No." value={update.fuelIssuanceNo} />
                    <DetailRow label="Fuel Issued" value={update.fuelIssuanceLitres?.toLocaleString()} unit=" L" />
                    <DetailRow label="Fuel Balance" value={update.fuelBalanceInStock?.toLocaleString()} unit=" L"/>
                 </div>

                 {update.materials && update.materials.length > 0 && (
                     <>
                        <Separator />
                        <h4 className="font-medium">Materials Supplied</h4>
                        <div className="text-sm space-y-2">
                        {update.materials.map(mat => (
                            <div key={mat.id} className="grid grid-cols-12 gap-4 p-2 bg-muted/30 rounded-md">
                                <span className="col-span-3 text-muted-foreground">{new Date(mat.dateDelivered).toLocaleDateString()}</span>
                                <span className="col-span-2">{mat.quantity} {mat.unit}</span>
                                <span className="col-span-4">{mat.description}</span>
                                <span className="col-span-3 text-right">₱{mat.cost.toLocaleString()}</span>
                            </div>
                        ))}
                        </div>
                     </>
                 )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
