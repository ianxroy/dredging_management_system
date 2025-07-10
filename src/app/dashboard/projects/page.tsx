import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { ProjectsTable } from "@/components/projects-table";
import { projects, users } from "@/lib/data";

export default function ProjectsPage() {
  // For demo purposes, we pass all projects. In a real app, this would be filtered by user role.
  const allProjects = projects; 
  
  return (
    <>
      <div className="flex items-center justify-between space-y-2">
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
      <div className="w-full">
        <ProjectsTable projects={allProjects} users={users} />
      </div>
    </>
  );
}
