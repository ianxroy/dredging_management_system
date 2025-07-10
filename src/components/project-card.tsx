import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Project } from "@/lib/types"
import { Button } from "./ui/button"
import Link from "next/link"
import Image from "next/image"
import { MapPin } from "lucide-react"

interface ProjectCardProps {
  project: Project
}

const getStatusVariant = (status?: string) => {
  switch (status) {
    case "Ongoing Operation":
      return "default";
    case "Completed":
      return "secondary";
    case "Pending Mobilization":
    case "Pending Operation":
    case "For Funding":
      return "outline";
    case "Cancelled":
    case "Rejected":
      return "destructive";
    default:
      return "outline";
  }
};

const getBroadStatus = (status?: string): string => {
  switch (status) {
    case "Ongoing Operation":
      return "Ongoing";
    case "Completed":
      return "Completed";
    case "Cancelled":
    case "Rejected":
      return "Terminated"
    default:
      return "Planning/Preparation";
  }
}

export function ProjectCard({ project }: ProjectCardProps) {
  const latestUpdate = project.progressUpdates[project.progressUpdates.length - 1];
  const broadStatus = getBroadStatus(latestUpdate?.remarkSubCategory);

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="relative aspect-video mb-4">
            <Image 
                src="https://placehold.co/600x400.png"
                alt={`Image for ${project.name}`}
                fill
                className="object-cover rounded-lg"
                data-ai-hint="river construction"
            />
        </div>
        <CardTitle className="font-headline">{project.name}</CardTitle>
        <CardDescription className="flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            {project.location}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Status:</span>
            <Badge variant={getStatusVariant(latestUpdate?.remarkSubCategory)}>{broadStatus}</Badge>
        </div>
      </CardContent>
      <CardFooter>
        <Button variant="secondary" className="w-full" asChild>
          <Link href="#">Learn More</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
