import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { Project } from "@/lib/types";
import { Badge } from "./ui/badge";
import { User, Calendar, Clock, Target, HardHat, FileText } from "lucide-react";

interface ProjectDetailsProps {
  project: Project;
  facilitatorName: string;
}

const DetailItem = ({ Icon, label, value }: { Icon: React.ElementType, label: string, value: React.ReactNode }) => (
  <div className="flex items-start gap-3">
    <Icon className="h-5 w-5 text-muted-foreground mt-1" />
    <div className="flex flex-col">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  </div>
);

export function ProjectDetails({ project, facilitatorName }: ProjectDetailsProps) {
  const latestUpdate = project.progressUpdates[project.progressUpdates.length - 1];

  return (
    <Card className="sticky top-24">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">{project.name}</CardTitle>
        <CardDescription>{project.location}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div className="grid gap-4">
          <DetailItem Icon={User} label="Facilitator" value={facilitatorName} />
          <DetailItem Icon={Calendar} label="Start Date" value={new Date(project.startDate).toLocaleDateString()} />
          <DetailItem Icon={Clock} label="Duration" value={`${project.durationDays} days`} />
          <DetailItem Icon={Target} label="Target Volume" value={`${project.targetVolume.toLocaleString()} m³`} />
          <DetailItem Icon={FileText} label="Latest Status" value={<Badge variant={latestUpdate?.remarkSubCategory === 'Completed' ? 'default' : 'secondary'}>{latestUpdate?.remarkSubCategory}</Badge>} />
        </div>
        <Separator />
        <div className="grid gap-4">
            <h3 className="font-semibold text-md">Equipment</h3>
            <div className="flex flex-wrap gap-2">
            {project.equipment.map((item, index) => (
                <Badge key={index} variant="outline" className="flex items-center gap-2">
                    <HardHat className="h-3 w-3" />
                    {item}
                </Badge>
            ))}
            </div>
        </div>
        {project.adminNotes.length > 0 && (
          <>
            <Separator />
            <div className="grid gap-2">
              <h3 className="font-semibold text-md">Admin Notes</h3>
              <div className="text-sm p-3 bg-secondary/50 rounded-md border border-secondary">
                {project.adminNotes[0]}
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
