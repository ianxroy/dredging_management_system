
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { ProjectsTable } from "@/components/projects-table";
import { getProjects, getUsers } from "@/app/actions";
import { Card, CardContent } from "@/components/ui/card";
import type { Region } from "@/lib/types";

interface ProjectsPageProps {
  selectedRegion?: Region;
}

export default async function ProjectsPage({ selectedRegion = 'National' }: ProjectsPageProps) {
  const regionFilter = selectedRegion === 'National' ? undefined : selectedRegion;
  const projects = await getProjects(regionFilter);
  const users = await getUsers(regionFilter);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight font-headline">Projects</h2>
          <p className="text-muted-foreground">Manage and track all dredging projects for {selectedRegion}.</p>
        </div>
      </div>
       <Card>
          <CardContent className="p-0">
            <ProjectsTable projects={projects} users={users} userRole="Admin" />
          </CardContent>
        </Card>
    </div>
  );
}
