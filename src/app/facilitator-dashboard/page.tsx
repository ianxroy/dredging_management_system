
'use client';

import { ProjectsTable } from '@/components/projects-table';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, FolderSearch } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { Skeleton } from '@/components/ui/skeleton';

function FacilitatorDashboardView() {
  const { user } = useAuth();
  
  if (!user || !user.projects) {
    return <div className="text-center text-muted-foreground py-10">No projects assigned.</div>;
  }
  
  const myProjects = user.projects;
  const unconfiguredProjectsCount = myProjects.filter(p => !p.dredgingProjectId).length;

  return (
    <div className="space-y-6">
       <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight font-headline">My Assigned Projects</h2>
            <p className="text-muted-foreground">An overview of projects you are facilitating.</p>
          </div>
        </div>
      
      {unconfiguredProjectsCount > 0 && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Action Required</AlertTitle>
          <AlertDescription>
            You have {unconfiguredProjectsCount} project(s) that need to be updated with complete information. Please click the "Update" button for each to proceed.
          </AlertDescription>
        </Alert>
      )}
      
      <Card>
        <CardContent className="p-0">
           <ProjectsTable projects={myProjects} userRole="Facilitator" />
        </CardContent>
      </Card>
    </div>
  );
}

export default function FacilitatorDashboardPage() {
  const { loading } = useAuth();

  if (loading) {
    return (
       <div className="space-y-6">
        <div className="flex items-center justify-between">
            <div>
              <Skeleton className="h-8 w-72" />
              <Skeleton className="h-4 w-96 mt-2" />
            </div>
          </div>
         <Card>
          <CardContent className="p-0">
             <div className="p-4">
              <Skeleton className="h-40 w-full" />
            </div>
          </CardContent>
        </Card>
       </div>
    )
  }
  
  return <FacilitatorDashboardView />;
}
