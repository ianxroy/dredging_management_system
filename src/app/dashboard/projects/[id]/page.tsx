import { notFound } from 'next/navigation';
import { projects, users } from '@/lib/data';
import { ArrowLeft, Construction } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ProjectDetails } from '@/components/project-details';
import { ProjectProgressForm } from '@/components/project-progress-form';
import { ProgressHistory } from '@/components/progress-history';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function ProjectDetailPage({ params }: { params: { id: string } }) {
  const project = projects.find((p) => p.id === params.id);
  
  if (!project) {
    // This will be triggered since mock data is empty.
    // We show a placeholder instead of a 404 for demonstration.
    return (
      <div className="flex flex-col gap-8 items-center justify-center text-center py-10">
         <div className="flex flex-col items-center gap-4">
          <Construction className="h-16 w-16 text-muted-foreground" />
          <h2 className="text-2xl font-bold">Project Not Found</h2>
          <p className="text-muted-foreground">
            This project does not exist or has been removed.
          </p>
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/projects">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Projects
            </Link>
          </Button>
        </div>
      </div>
    )
  }
  
  const userMap = new Map(users.map(user => [user.id, user]));
  const facilitator = userMap.get(project.facilitatorId);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/dashboard/projects">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Projects
          </Link>
        </Button>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        <div className="md:col-span-2 flex flex-col gap-8">
            <ProjectProgressForm project={project} />
            <Separator />
            <ProgressHistory project={project} userMap={userMap} />
        </div>
        <div className="md:col-span-1">
            <ProjectDetails project={project} facilitatorName={facilitator?.name || 'N/A'}/>
        </div>
      </div>
    </div>
  );
}
