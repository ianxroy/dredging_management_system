import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Equipment } from "@/lib/types"
import Image from "next/image"
import { MapPin } from "lucide-react";

interface EquipmentCardProps {
  equipment: Equipment;
  className?: string;
}

export function EquipmentCard({ equipment, className }: EquipmentCardProps) {
    const isAssigned = !!equipment.currentProjectId;
    const dataAiHint = equipment.type.toLowerCase().includes('excavator') ? 'excavator construction' : 'bulldozer construction';

  return (
    <Card className={`flex flex-col ${className}`}>
      <CardHeader className="p-0">
         <div className="relative aspect-video">
            <Image 
                src={equipment.imageUrl}
                alt={equipment.description}
                fill
                className="object-cover rounded-t-lg"
                data-ai-hint={dataAiHint}
            />
        </div>
      </CardHeader>
      <CardContent className="p-5 flex-grow">
        <div className="flex justify-between items-start mb-2">
            <Badge variant="secondary">{equipment.type}</Badge>
             <Badge variant={isAssigned ? "outline" : "default"} className="w-fit">
                {isAssigned ? "In Use" : "Available"}
            </Badge>
        </div>
        <CardTitle className="font-headline text-xl mb-1">{equipment.dpcn}</CardTitle>
        <CardDescription>{equipment.model}</CardDescription>
      </CardContent>
       <CardFooter className="p-4 bg-muted/50 border-t flex items-center gap-2 text-sm">
         <MapPin className="h-4 w-4 text-muted-foreground" />
         <span className="text-muted-foreground truncate">{equipment.location}</span>
      </CardFooter>
    </Card>
  )
}
