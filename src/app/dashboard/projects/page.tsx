import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { ProjectsTable } from "@/components/projects-table";
import { getProjects, getUsers } from "@/app/actions";
import { Card, CardContent } from "@/components/ui/card";

export default async function ProjectsPage() {
  const projects = await getProjects();
  const users = await getUsers();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight font-headline">Projects</h2>
          <p className="text-muted-foreground">Manage and track all dredging projects.</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Project
          </Button>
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
