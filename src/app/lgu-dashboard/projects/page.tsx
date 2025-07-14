import { getProjects, getUsers } from '@/app/actions';
import { Card, CardContent } from '@/components/ui/card';
import { ProjectsTable } from '@/components/projects-table';

export default async function LguProjectsPage() {
    // In a real app, you'd get the LGU's associated projects.
    // For this mock, we'll just show all projects for demonstration.
    // A real implementation would filter projects based on the LGU user or location.
    const projects = await getProjects();
    const users = await getUsers();
    const lguId = 'user-lgu-01'; // Mock LGU user

    // This is a placeholder filter. In a real app, you'd have a linking field
    // between projects and the requesting LGU.
    const lguProjects = projects.filter(p => p.location.includes("Naga") || p.location.includes("Camarines Sur"));


    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold tracking-tight font-headline">Approved Projects</h2>
                <p className="text-muted-foreground">
                View the status and details of your approved projects.
                </p>
            </div>
            
            <Card>
                <CardContent className="p-0">
                    <ProjectsTable projects={lguProjects} users={users} userRole="LGU" />
                </CardContent>
            </Card>
        </div>
    );
}
