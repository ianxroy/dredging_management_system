
import { projects, users as mockUsers } from '@/lib/data';
import { ProjectsTable } from '@/components/projects-table';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';

export default function FacilitatorDashboardPage() {
  const facilitatorId = 'user-facilitator-01'; // Mock facilitator
  const myProjects = projects.filter(p => p.facilitatorId === facilitatorId);

  return (
    <>
      <div className="space-y-6">
         <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight font-headline">My Assigned Projects</h2>
              <p className="text-muted-foreground">An overview of projects you are facilitating.</p>
            </div>
            <Button>
                <PlusCircle className="mr-2 h-4 w-4" /> Add Progress Update
            </Button>
          </div>
        
        <div className="w-full">
          <ProjectsTable projects={myProjects} users={mockUsers} />
        </div>
      </div>
    </>
  );
}
