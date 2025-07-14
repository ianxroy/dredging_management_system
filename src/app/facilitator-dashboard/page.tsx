
import { getProjects, getUsers } from '@/app/actions';
import { ProjectsTable } from '@/components/projects-table';
import { Card, CardContent } from '@/components/ui/card';

export default async function FacilitatorDashboardPage() {
  const facilitatorId = 'user-facilitator-01'; // Mock facilitator for now
  
  const allProjects = await getProjects();
  const myProjects = allProjects.filter(p => p.facilitatorId === facilitatorId);
  const users = await getUsers();

  return (
    <>
      <div className="space-y-6">
         <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight font-headline">My Assigned Projects</h2>
              <p className="text-muted-foreground">An overview of projects you are facilitating.</p>
            </div>
          </div>
        
        <Card>
          <CardContent className="p-0">
             <ProjectsTable projects={myProjects} users={users} userRole="Facilitator" />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
