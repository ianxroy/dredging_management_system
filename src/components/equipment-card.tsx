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
      <CardContent className="p-4 flex-grow">
        <Badge variant="secondary" className="mb-2">{equipment.type}</Badge>
        <CardTitle className="font-headline text-xl mb-1">{equipment.dpcn}</CardTitle>
        <CardDescription>{equipment.description}</CardDescription>
      </CardContent>
       <CardFooter className="p-4 bg-muted/50 border-t">
         <Badge variant={isAssigned ? "outline" : "default"} className="w-fit">
            {isAssigned ? "In Use" : "Available"}
        </Badge>
      </CardFooter>
    </Card>
  )
}
