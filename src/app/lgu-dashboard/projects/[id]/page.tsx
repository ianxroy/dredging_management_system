import { notFound } from 'next/navigation';
import { getProjects, getUsers } from '@/app/actions';
import { ArrowLeft, Construction, MessageSquarePlus } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ProjectDetails } from '@/components/project-details';
import { ProgressHistory } from '@/components/progress-history';
import { InquiryDialog } from '../../_components/inquiry-dialog';

export default async function LguProjectDetailPage({ params }: { params: { id: string } }) {
  const projects = await getProjects();
  const project = projects.find((p) => p.id === params.id);
  const lguUserId = ''; // This will be retrieved client-side by useAuth
  
  // A real app would have a more robust check to ensure the LGU has permission to view this project.
  if (!project) {
    return (
      <div className="flex flex-col gap-8 items-center justify-center text-center py-10">
         <div className="flex flex-col items-center gap-4">
          <Construction className="h-16 w-16 text-muted-foreground" />
          <h2 className="text-2xl font-bold">Project Not Found</h2>
          <p className="text-muted-foreground">
            This project does not exist.
          </p>
          <Button variant="outline" size="sm" asChild>
            <Link href="/lgu-dashboard/projects">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Projects
            </Link>
          </Button>
        </div>
      </div>
    )
  }
  
  const users = await getUsers();
  const userMap = new Map(users.map(user => [user.id, `${user.firstName} ${user.lastName}`]));
  const facilitatorName = project ? userMap.get(project.facilitatorId) : 'N/A';

  return (
    <div className="flex flex-col gap-8">
      <div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/lgu-dashboard/projects">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Projects
          </Link>
        </Button>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        <div className="md:col-span-2 flex flex-col gap-8">
            <ProgressHistory project={project} userMap={userMap} />
        </div>
        <div className="md:col-span-1">
             <ProjectDetails project={project} facilitatorName={facilitatorName || 'N/A'} userRole="LGU">
                <InquiryDialog 
                    projectId={project.id} 
                    projectName={project.name} 
                    lguId={lguUserId}
                >
                    <MessageSquarePlus className="md:mr-2" />
                    <span className="hidden md:inline">Inquire for Updates</span>
                </InquiryDialog>
             </ProjectDetails>
        </div>
      </div>
    </div>
  );
}
