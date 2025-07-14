import { notFound } from 'next/navigation';
import { getProjects, getUsers } from '@/app/actions';
import { ArrowLeft, Construction } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ProjectDetails } from '@/components/project-details';
import { ProjectProgressForm } from '@/components/project-progress-form';
import { ProgressHistory } from '@/components/progress-history';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Info } from 'lucide-react';

export default async function FacilitatorProjectDetailPage({ params }: { params: { id: string } }) {
  const projects = await getProjects();
  const project = projects.find((p) => p.id === params.id);
  const facilitatorId = 'user-facilitator-01'; // Mock user
  
  if (!project || project.facilitatorId !== facilitatorId) {
    return (
      <div className="flex flex-col gap-8 items-center justify-center text-center py-10">
         <div className="flex flex-col items-center gap-4">
          <Construction className="h-16 w-16 text-muted-foreground" />
          <h2 className="text-2xl font-bold">Project Not Found</h2>
          <p className="text-muted-foreground">
            This project does not exist or you do not have permission to view it.
          </p>
          <Button variant="outline" size="sm" asChild>
            <Link href="/facilitator-dashboard">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Link>
          </Button>
        </div>
      </div>
    )
  }
  
  const users = await getUsers();
  const userMap = new Map(users.map(user => [user.id, user]));
  const facilitator = userMap.get(project.facilitatorId);
  const latestUpdate = project.progressUpdates?.[project.progressUpdates.length - 1];
  const isOperational = latestUpdate?.remarkSubCategory === 'Ongoing Operation';

  return (
    <div className="flex flex-col gap-8">
      <div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/facilitator-dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to My Projects
          </Link>
        </Button>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        <div className="md:col-span-2 flex flex-col gap-8">
            <ProjectProgressForm project={project} authorId={facilitatorId} isOperational={isOperational} />
            <Separator />
            <ProgressHistory project={project} userMap={userMap} />
        </div>
        <div className="md:col-span-1">
            <ProjectDetails project={project} facilitatorName={facilitator?.name || 'N/A'} userRole="Facilitator"/>
        </div>
      </div>
    </div>
  );
}
